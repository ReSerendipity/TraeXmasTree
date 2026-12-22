/** V17 P1：雪地信箱（树语墙）前端 API 与本地访客标识 */
import { WISH_MOODS, type WishMood } from './wishTag';

export const MAX_WALL_TEXT = 48;
export const MAX_WALL_NAME = 16;
export const WALL_VISITOR_KEY = 'trae-xmas-wall-visitor-v1';

export type WallMood = WishMood;

export interface WallMoodDef {
  id: WallMood;
  label: string;
  color: string;
  glow: string;
  hint: string;
}

/** 与许愿木牌共用心情色，但文案更贴近公开信箱 */
export const WALL_MOODS: WallMoodDef[] = WISH_MOODS.map((m) => ({
  ...m,
  label: m.id === 'hope' ? '盼头' : m.id === 'thanks' ? '谢谢' : m.id === 'cheer' ? '加油' : '平安',
  hint:
    m.id === 'hope'
      ? '给明年的自己留一句盼头'
      : m.id === 'thanks'
        ? '谢谢今年遇到的人和事'
        : m.id === 'cheer'
          ? '给还在创作的人加一句油'
          : '愿来年平安顺遂',
}));

export const wallMoodDef = (mood: string): WallMoodDef =>
  WALL_MOODS.find((m) => m.id === mood) ?? WALL_MOODS[0];

export interface WallMessage {
  id: string;
  text: string;
  nickname: string;
  mood: WallMood;
  createdAt: string;
  mine: boolean;
}

export interface WallMeta {
  mode: 'mock' | 'remote';
  persistent: boolean;
  label: string;
  note: string;
}

export interface WallListResponse {
  messages: WallMessage[];
  total: number;
  meta: WallMeta;
}

export interface WallPostResponse {
  message: WallMessage;
  total: number;
  meta: WallMeta;
}

export interface WallError extends Error {
  code?: string;
  retryAfterSec?: number;
}

let memoryVisitor = '';

function makeVisitorId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `v_${crypto.randomUUID().replace(/-/g, '').slice(0, 24)}`;
    }
  } catch {
    /* ignore */
  }
  return `v_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
}

/** 同一浏览器保持稳定访客标识，用于限频与删除自己的留言 */
export function getWallVisitorId(): string {
  try {
    const saved = localStorage.getItem(WALL_VISITOR_KEY);
    if (saved && /^[A-Za-z0-9_-]{8,64}$/.test(saved)) return saved;
    const next = makeVisitorId();
    localStorage.setItem(WALL_VISITOR_KEY, next);
    return next;
  } catch {
    if (!memoryVisitor) memoryVisitor = makeVisitorId();
    return memoryVisitor;
  }
}

export function normalizeWallText(raw: string): string {
  return raw
    .replace(/[\u200b-\u200f\ufeff]/g, '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeWallName(raw: string): string {
  return raw
    .replace(/[\u200b-\u200f\ufeff]/g, '')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function wallTextLength(raw: string): number {
  return Array.from(normalizeWallText(raw)).length;
}

function makeError(message: string, code?: string, retryAfterSec?: number): WallError {
  const err = new Error(message) as WallError;
  err.code = code;
  err.retryAfterSec = retryAfterSec;
  return err;
}

async function parseResponse<T>(res: Response): Promise<T> {
  let data: Record<string, unknown> = {};
  try {
    data = (await res.json()) as Record<string, unknown>;
  } catch {
    /* ignore */
  }
  if (!res.ok) {
    throw makeError(
      typeof data.message === 'string' ? data.message : `请求失败（${res.status}）`,
      typeof data.error === 'string' ? data.error : `http_${res.status}`,
      typeof data.retryAfterSec === 'number' ? data.retryAfterSec : undefined
    );
  }
  return data as T;
}

export async function fetchWall(visitor: string): Promise<WallListResponse> {
  const res = await fetch('/api/wall', {
    method: 'GET',
    headers: { accept: 'application/json', 'x-wall-visitor': visitor },
    cache: 'no-store',
  });
  return parseResponse<WallListResponse>(res);
}

export async function postWall(
  input: { text: string; nickname: string; mood: WallMood },
  visitor: string
): Promise<WallPostResponse> {
  const res = await fetch('/api/wall', {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      'x-wall-visitor': visitor,
    },
    body: JSON.stringify(input),
  });
  return parseResponse<WallPostResponse>(res);
}

export async function deleteWall(id: string, visitor: string): Promise<{ ok: boolean; total: number; meta: WallMeta }> {
  const res = await fetch(`/api/wall/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { accept: 'application/json', 'x-wall-visitor': visitor },
  });
  return parseResponse<{ ok: boolean; total: number; meta: WallMeta }>(res);
}