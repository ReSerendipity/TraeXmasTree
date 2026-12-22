import type { Overview, TaggedResult, TopicDetail, UserProfile, UserSummary, UserSummaryCohort } from '../types';
import snapshotRaw from '../data/snapshot.json';

interface SnapshotShape {
  overview: Overview;
  tagged: TaggedResult;
}

export const SNAPSHOT = snapshotRaw as unknown as SnapshotShape;

async function getJson<T>(url: string, timeoutMs = 9000): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(url, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return (await r.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

/** 概览数据：优先走本地 /api 代理，失败则使用打包进来的离线快照 */
export async function fetchOverview(): Promise<Overview> {
  try {
    const data = await getJson<Overview>('/api/overview');
    if (!data?.stats || !Number.isFinite(data.stats.users)) throw new Error('bad payload');
    return data;
  } catch {
    return SNAPSHOT.overview;
  }
}

export async function fetchTagged(): Promise<TaggedResult> {
  try {
    const data = await getJson<TaggedResult>('/api/tagged');
    if (!data?.tag || !Array.isArray(data.topics)) throw new Error('bad payload');
    return data;
  } catch {
    return SNAPSHOT.tagged;
  }
}

export async function fetchTopicDetail(id: number): Promise<TopicDetail | null> {
  try {
    const data = await getJson<TopicDetail>(`/api/topic?id=${id}`);
    if (!data?.id) return null;
    return data;
  } catch {
    return null;
  }
}

export interface UserSummaryResult {
  summary: UserSummary | null;
  /** V8：与论坛公开用户目录年度样本比对得到的样本内百分位 / 排名；样本库缺失或隐藏统计时为 null */
  cohort: UserSummaryCohort | null;
  /** 对方在社区隐私设置里隐藏了统计，或端点不可用 */
  restricted: boolean;
  unavailable: boolean;
}

/** 校验后端返回的 cohort 结构，字段不对就丢弃，避免脏数据进入年报 */
function parseCohort(raw: unknown): UserSummaryCohort | null {
  if (!raw || typeof raw !== 'object') return null;
  const c = raw as Partial<UserSummaryCohort>;
  if (typeof c.sampleSize !== 'number' || !(c.sampleSize > 0)) return null;
  if (!c.dims || typeof c.dims !== 'object') return null;
  return {
    sampleSize: c.sampleSize,
    collectedAt: typeof c.collectedAt === 'string' ? c.collectedAt : '',
    periodLabel: typeof c.periodLabel === 'string' ? c.periodLabel : '',
    dims: c.dims,
  };
}

/** 公开社区足迹摘要：仅当年报第 4 幕打开时按需拉取，失败/隐藏都不影响年报其他部分 */
export async function fetchUserSummary(username: string): Promise<UserSummaryResult> {
  const name = username.trim();
  if (!name) return { summary: null, cohort: null, restricted: false, unavailable: true };
  try {
    const data = await getJson<{ restricted?: boolean; summary?: UserSummary | null; cohort?: unknown }>(
      `/api/user-summary?name=${encodeURIComponent(name)}`,
      9000
    );
    if (data?.restricted) return { summary: null, cohort: null, restricted: true, unavailable: false };
    if (!data?.summary) return { summary: null, cohort: null, restricted: false, unavailable: true };
    return { summary: data.summary, cohort: parseCohort(data.cohort), restricted: false, unavailable: false };
  } catch {
    return { summary: null, cohort: null, restricted: false, unavailable: true };
  }
}

export type UserLookup =
  | { ok: true; profile: UserProfile }
  | { ok: false; error: 'not_found' | 'bad_name' | 'network' };

export async function lookupUser(username: string): Promise<UserLookup> {
  const name = username.trim();
  if (!name) return { ok: false, error: 'bad_name' };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 9000);
  try {
    const r = await fetch(`/api/user?name=${encodeURIComponent(name)}`, {
      headers: { Accept: 'application/json' },
      signal: ctrl.signal,
    });
    if (r.status === 404) return { ok: false, error: 'not_found' };
    if (r.status === 400) return { ok: false, error: 'bad_name' };
    if (!r.ok) return { ok: false, error: 'network' };
    const data = (await r.json()) as UserProfile;
    if (!data?.username) return { ok: false, error: 'not_found' };
    return { ok: true, profile: data };
  } catch {
    return { ok: false, error: 'network' };
  } finally {
    clearTimeout(timer);
  }
}