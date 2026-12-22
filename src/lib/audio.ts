// 全部音效都用 Web Audio 实时合成，不加载任何音频文件：
// - playChime()：点亮全树时的铃铛琶音
// - playTwinkle()：挂上星愿时的两颗小星
// - startAmbientMusic()：故事导览时的八音盒小调（返回停止函数）
let ctx: AudioContext | null = null;

function ensureCtx(): AudioContext | null {
  try {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = ctx || new AC();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function bellNote(ac: AudioContext, dest: AudioNode, freq: number, start: number, vol: number, dur: number) {
  const osc = ac.createOscillator();
  const osc2 = ac.createOscillator();
  const gain = ac.createGain();
  const g2 = ac.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  osc2.type = 'sine';
  osc2.frequency.value = freq * 2.01;
  g2.gain.value = 0.22;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(vol, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(gain);
  osc2.connect(g2);
  g2.connect(gain);
  gain.connect(dest);
  osc.start(start);
  osc2.start(start);
  osc.stop(start + dur + 0.08);
  osc2.stop(start + dur + 0.08);
}

export function playChime(): void {
  try {
    const ac = ensureCtx();
    if (!ac) return;
    const now = ac.currentTime + 0.03;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((freq, i) => bellNote(ac, ac.destination, freq, now + i * 0.085, 0.11, 1.15));
  } catch {
    /* 音频不可用时静默失败 */
  }
}

export function playTwinkle(): void {
  try {
    const ac = ensureCtx();
    if (!ac) return;
    const now = ac.currentTime + 0.02;
    bellNote(ac, ac.destination, 1046.5, now, 0.085, 0.9);
    bellNote(ac, ac.destination, 1567.98, now + 0.12, 0.075, 1.1);
  } catch {
    /* 静默失败 */
  }
}

/** 拆开礼盒：短促清亮的上升琶音 */
export function playGiftOpen(): void {
  try {
    const ac = ensureCtx();
    if (!ac) return;
    const now = ac.currentTime + 0.02;
    const notes = [587.33, 783.99, 987.77, 1318.51];
    notes.forEach((freq, i) => bellNote(ac, ac.destination, freq, now + i * 0.06, 0.075, 0.75));
  } catch {
    /* 静默失败 */
  }
}

/* ------------------------------ 八音盒小调 ------------------------------ */

const MUSIC_BEAT = 0.46;
// 原创的温柔八音盒旋律（C 大调，3/4 摇摆感）：[频率 Hz, 拍数]，0 表示休止
const MUSIC_MELODY: Array<[number, number]> = [
  [659.25, 1], [783.99, 1], [1046.5, 1],
  [987.77, 1], [783.99, 1], [659.25, 1],
  [698.46, 1], [880.0, 1], [1046.5, 1],
  [987.77, 1], [880.0, 1], [783.99, 1],
  [659.25, 1], [783.99, 1], [1174.66, 1],
  [1046.5, 1], [880.0, 1], [783.99, 1],
  [698.46, 1], [783.99, 1], [587.33, 1],
  [659.25, 1], [523.25, 1], [0, 1],
];
// 低八度垫音，每小节第一拍
const MUSIC_BASS = [261.63, 293.66, 349.23, 329.63, 293.66, 349.23, 261.63, 293.66];

let musicStop: (() => void) | null = null;

export function stopAmbientMusic(): void {
  if (musicStop) {
    const fn = musicStop;
    musicStop = null;
    fn();
  }
}

/** 开始八音盒背景乐，返回 stop 函数（重复调用会先停掉上一段） */
export function startAmbientMusic(): () => void {
  try {
    const ac = ensureCtx();
    if (!ac) return () => {};
    stopAmbientMusic();

    const master = ac.createGain();
    master.gain.setValueAtTime(0.0001, ac.currentTime);
    master.gain.exponentialRampToValueAtTime(0.55, ac.currentTime + 1.2);
    master.connect(ac.destination);

    let idx = 0;
    let nextTime = ac.currentTime + 0.12;
    let bassEvery = 0;
    let stopped = false;

    const tick = () => {
      if (stopped || !ctx) return;
      // 页面在后台时不排程，回来再继续
      if (document.hidden) {
        nextTime = ctx.currentTime + 0.15;
        return;
      }
      while (nextTime < ctx.currentTime + 0.7) {
        const [freq, beats] = MUSIC_MELODY[idx % MUSIC_MELODY.length];
        if (freq > 0) {
          bellNote(ac, master, freq, nextTime, 0.085, beats * MUSIC_BEAT * 2.1);
          if (idx % 3 === 0) bellNote(ac, master, freq * 2, nextTime + 0.02, 0.016, beats * MUSIC_BEAT * 1.6);
        }
        if (idx % 3 === 0) {
          const bass = MUSIC_BASS[bassEvery % MUSIC_BASS.length];
          bassEvery += 1;
          bellNote(ac, master, bass, nextTime, 0.05, MUSIC_BEAT * 3.2);
        }
        nextTime += beats * MUSIC_BEAT;
        idx += 1;
      }
    };

    tick();
    const timer = window.setInterval(tick, 180);

    const stop = () => {
      if (stopped) return;
      stopped = true;
      window.clearInterval(timer);
      try {
        master.gain.cancelScheduledValues(ac.currentTime);
        master.gain.setTargetAtTime(0.0001, ac.currentTime, 0.12);
        window.setTimeout(() => {
          try {
            master.disconnect();
          } catch {
            /* ignore */
          }
        }, 700);
      } catch {
        /* ignore */
      }
    };
    musicStop = stop;
    return stop;
  } catch {
    return () => {};
  }
}