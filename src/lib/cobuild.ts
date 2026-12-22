/** V14 社区共建：访客签名 + 本机已完成的共建足迹（localStorage 持久化） */

export interface CoBuildDeed {
  id: string;
  label: string;
  at: string;
}

export interface CoBuildState {
  version: 1;
  name: string;
  joinedAt: string;
  seeds: number;
  deeds: CoBuildDeed[];
}

export const COBUILD_KEY = 'trae-xmas-cobuild-v1';
export const GUEST_NAME = '路过的共建者';
export const MAX_NAME_LEN = 16;

function normalizeName(raw: string): string {
  const clean = raw.replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME_LEN);
  return clean || GUEST_NAME;
}

function syncSeeds(state: CoBuildState): CoBuildState {
  return { ...state, seeds: state.deeds.length };
}

export function readCoBuild(): CoBuildState | null {
  try {
    const raw = localStorage.getItem(COBUILD_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CoBuildState> | null;
    if (!parsed || parsed.version !== 1) return null;
    const deeds = Array.isArray(parsed.deeds)
      ? parsed.deeds
          .filter((d): d is CoBuildDeed => !!d && typeof d.id === 'string' && typeof d.label === 'string')
          .map((d) => ({ id: d.id, label: d.label, at: typeof d.at === 'string' ? d.at : new Date().toISOString() }))
      : [];
    const name = typeof parsed.name === 'string' ? normalizeName(parsed.name) : GUEST_NAME;
    const joinedAt = typeof parsed.joinedAt === 'string' ? parsed.joinedAt : new Date().toISOString();
    return syncSeeds({ version: 1, name, joinedAt, seeds: deeds.length, deeds });
  } catch {
    return null;
  }
}

export function writeCoBuild(state: CoBuildState): void {
  try {
    localStorage.setItem(COBUILD_KEY, JSON.stringify(state));
  } catch {
    /* 隐私模式或存储已满时静默降级，只保留内存态 */
  }
}

export function guestNameOf(raw: string): string {
  return normalizeName(raw);
}

/** 终端回车：记录/刷新共建者签名，并计入第 1 束光 */
export function joinCoBuild(rawName: string): CoBuildState {
  const name = normalizeName(rawName);
  const prev = readCoBuild();
  const now = new Date().toISOString();
  const base: CoBuildState = prev ?? { version: 1, name, joinedAt: now, seeds: 0, deeds: [] };
  const joinLabel = `共建者「${name}」按下回车，种下自己的第一束光`;
  const hasJoin = base.deeds.some((d) => d.id === 'join');
  const deeds = hasJoin
    ? base.deeds.map((d) => (d.id === 'join' ? { ...d, label: joinLabel, at: d.at || now } : d))
    : [{ id: 'join', label: joinLabel, at: now }, ...base.deeds];
  const next: CoBuildState = syncSeeds({
    ...base,
    version: 1,
    name,
    joinedAt: base.joinedAt || now,
    deeds,
  });
  writeCoBuild(next);
  return next;
}

/** 为当前访客追加一条共建足迹；同 id 里程碑只保留一次（可更新文案） */
export function addCoBuildDeed(prev: CoBuildState | null, id: string, label: string): CoBuildState {
  const now = new Date().toISOString();
  const base: CoBuildState =
    prev ?? { version: 1, name: GUEST_NAME, joinedAt: now, seeds: 0, deeds: [] };
  const exists = base.deeds.some((d) => d.id === id);
  const deeds = exists
    ? base.deeds.map((d) => (d.id === id ? { ...d, label } : d))
    : [...base.deeds, { id, label, at: now }];
  const next = syncSeeds({ ...base, deeds });
  writeCoBuild(next);
  return next;
}