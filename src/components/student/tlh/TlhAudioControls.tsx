import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Loader2,
  Music,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';

export type VoiceGender = 'female' | 'male';
export type ExplanationLang = 'kn' | 'hi';
export type VoiceLangCode = 'en' | 'kn' | 'hi';

export type VoiceSourceMode = 'auto' | 'server' | 'device';

export interface TlhVoicePreferences {
  englishGender: VoiceGender;
  kannadaGender: VoiceGender;
  hindiGender: VoiceGender;
  explanationLang: ExplanationLang;
  voiceSource: VoiceSourceMode;
}

interface ServerVoiceMeta {
  id: string;
  label: string;
  lang: string;
  gender: VoiceGender;
  prebuiltVoiceName: string;
}

export interface TlhTtsStatus {
  checked: boolean;
  serverConfigured: boolean;
  providerName: string;
  serverVoices: ServerVoiceMeta[];
  browserVoices: SpeechSynthesisVoice[];
}

export type TlhPlaybackState = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export interface TlhAudioRuntimeState {
  state: TlhPlaybackState;
  error: string;
  activeLabel: string;
}

const VOICE_PREFS_KEY = 'tlh_voice_prefs_v2';
const DEFAULT_PREFS: TlhVoicePreferences = {
  englishGender: 'female',
  kannadaGender: 'female',
  hindiGender: 'female',
  explanationLang: 'kn',
  voiceSource: 'auto',
};

type PrefListener = (prefs: TlhVoicePreferences) => void;
const prefListeners = new Set<PrefListener>();

type RuntimeListener = (rt: TlhAudioRuntimeState) => void;
const runtimeListeners = new Set<RuntimeListener>();
let currentRuntime: TlhAudioRuntimeState = { state: 'idle', error: '', activeLabel: '' };

function emitRuntime(patch: Partial<TlhAudioRuntimeState>): void {
  currentRuntime = { ...currentRuntime, ...patch };
  runtimeListeners.forEach((fn) => fn(currentRuntime));
}

export function useTlhAudioRuntime(): TlhAudioRuntimeState {
  const [rt, setRt] = useState<TlhAudioRuntimeState>(currentRuntime);
  useEffect(() => {
    const l: RuntimeListener = (next) => setRt(next);
    runtimeListeners.add(l);
    return () => {
      runtimeListeners.delete(l);
    };
  }, []);
  return rt;
}

export function loadVoicePrefs(): TlhVoicePreferences {
  try {
    const raw = localStorage.getItem(VOICE_PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<TlhVoicePreferences>;
    return {
      englishGender: parsed.englishGender === 'male' ? 'male' : 'female',
      kannadaGender: parsed.kannadaGender === 'male' ? 'male' : 'female',
      hindiGender: parsed.hindiGender === 'male' ? 'male' : 'female',
      explanationLang: parsed.explanationLang === 'hi' ? 'hi' : 'kn',
      voiceSource:
        parsed.voiceSource === 'server' || parsed.voiceSource === 'device'
          ? parsed.voiceSource
          : 'auto',
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function saveVoicePrefs(next: TlhVoicePreferences): void {
  try {
    localStorage.setItem(VOICE_PREFS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  resetVoiceSessionLocks();
  prefListeners.forEach((fn) => fn(next));
}

export function useTlhVoicePrefs(): [TlhVoicePreferences, (next: TlhVoicePreferences) => void] {
  const [prefs, setPrefs] = useState<TlhVoicePreferences>(() => loadVoicePrefs());
  useEffect(() => {
    const listener: PrefListener = (p) => setPrefs(p);
    prefListeners.add(listener);
    return () => {
      prefListeners.delete(listener);
    };
  }, []);
  return [prefs, saveVoicePrefs];
}

export function isSpeechAvailable(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

/* ── Server Neural TTS Status Discovery ─────────────────────────────────── */
let cachedTtsStatus: TlhTtsStatus | null = null;
let statusPromise: Promise<TlhTtsStatus> | null = null;

export async function fetchTlhTtsStatus(force = false): Promise<TlhTtsStatus> {
  if (cachedTtsStatus && cachedTtsStatus.serverConfigured && !force) return cachedTtsStatus;
  if (statusPromise && !force) return statusPromise;

  statusPromise = (async () => {
    let serverConfigured = false;
    let providerName = 'Indian Device Voice Only';
    let serverVoices: ServerVoiceMeta[] = [];

    try {
      const resp = await fetch('/api/tts/status');
      if (resp.ok) {
        const data = (await resp.json()) as {
          configured?: boolean;
          provider?: string;
          voices?: ServerVoiceMeta[];
        };
        serverConfigured = Boolean(data.configured);
        providerName = data.provider || providerName;
        if (serverConfigured && Array.isArray(data.voices)) {
          serverVoices = data.voices;
        }
      }
    } catch {
      // Fall back honestly to strict Indian browser speech only
    }

    let browserVoices: SpeechSynthesisVoice[] = [];
    if (isSpeechAvailable()) {
      browserVoices = window.speechSynthesis.getVoices() || [];
      if (browserVoices.length === 0) {
        await new Promise<void>((resolve) => {
          const timer = window.setTimeout(resolve, 450);
          window.speechSynthesis.onvoiceschanged = () => {
            window.clearTimeout(timer);
            resolve();
          };
        });
        browserVoices = window.speechSynthesis.getVoices() || [];
      }
    }

    const result: TlhTtsStatus = {
      checked: true,
      serverConfigured,
      providerName,
      serverVoices,
      browserVoices,
    };
    cachedTtsStatus = result;
    if (!serverConfigured) {
      // Allow retrying server TTS on the next speech click if it was temporarily unreachable
      statusPromise = null;
    }
    return result;
  })();

  return statusPromise;
}

export function useTlhTtsStatus(): TlhTtsStatus {
  const [status, setStatus] = useState<TlhTtsStatus>(
    () =>
      cachedTtsStatus || {
        checked: false,
        serverConfigured: false,
        providerName: 'Checking...',
        serverVoices: [],
        browserVoices: [],
      }
  );

  useEffect(() => {
    let alive = true;
    void fetchTlhTtsStatus().then((s) => {
      if (alive) setStatus(s);
    });
    return () => {
      alive = false;
    };
  }, []);

  return status;
}

const MALE_HINTS = [
  'male', 'man', 'rishi', 'prabhat', 'hemant', 'ravi', 'arjun', 'gagan', 'kiran', 'madhur', 'kumar',
];
const FEMALE_HINTS = [
  'female', 'woman', 'aditi', 'heera', 'neerja', 'swara', 'veena', 'lekha', 'kalpana', 'kavya', 'sapna', 'sangeeta', 'priya', 'isha', 'ananya',
];

function findServerVoice(
  status: TlhTtsStatus | null,
  lang: VoiceLangCode,
  gender: VoiceGender
): ServerVoiceMeta | null {
  if (!status?.serverConfigured) return null;
  const prefix = lang === 'en' ? 'en-in' : lang === 'kn' ? 'kn' : 'hi';
  return (
    status.serverVoices.find(
      (v) => v.lang.toLowerCase().replace(/_/g, '-').startsWith(prefix) && v.gender === gender
    ) || null
  );
}

function findBrowserVoice(
  lang: VoiceLangCode,
  gender: VoiceGender
): { voice: SpeechSynthesisVoice | null; isNativeLang: boolean; matchedGender: boolean } {
  if (!isSpeechAvailable()) return { voice: null, isNativeLang: false, matchedGender: false };
  const voices = window.speechSynthesis.getVoices() || [];
  if (voices.length === 0) return { voice: null, isNativeLang: false, matchedGender: false };

  // STRICT: Only genuine Indian locales allowed (en-IN for English, kn-IN/kn for Kannada, hi-IN/hi for Hindi).
  // NEVER fall back to American (en-US), British (en-GB), Australian (en-AU), or any other foreign speaker.
  const targetPrefixes =
    lang === 'en' ? ['en-in'] : lang === 'kn' ? ['kn-in', 'kn'] : ['hi-in', 'hi'];
  const pool = voices.filter((v) => {
    const norm = (v.lang || '').toLowerCase().replace(/_/g, '-');
    return targetPrefixes.some((p) => norm === p || norm.startsWith(`${p}-`));
  });
  const hints = gender === 'male' ? MALE_HINTS : FEMALE_HINTS;

  if (pool.length > 0) {
    const scoreIndianNatural = (v: SpeechSynthesisVoice): number => {
      const n = v.name.toLowerCase();
      let score = 0;
      if (n.includes('natural') || n.includes('online') || n.includes('neural')) score += 4;
      if (n.includes('neerja') || n.includes('prabhat') || n.includes('veena') || n.includes('rishi') || n.includes('heera') || n.includes('aditi') || n.includes('lekha')) score += 3;
      if (n.includes('google') && n.includes('india')) score += 2;
      if (hints.some((h) => n.includes(h))) score += 5;
      return score;
    };
    const ranked = [...pool].sort((a, b) => scoreIndianNatural(b) - scoreIndianNatural(a));
    const gMatch = ranked.find((v) => hints.some((h) => v.name.toLowerCase().includes(h)));
    return { voice: gMatch || ranked[0], isNativeLang: true, matchedGender: Boolean(gMatch) };
  }

  return { voice: null, isNativeLang: false, matchedGender: false };
}

export function describeVoiceAvailability(
  status: TlhTtsStatus,
  lang: VoiceLangCode,
  gender: VoiceGender
): { available: boolean; source: 'neural' | 'browser' | 'missing'; note: string } {
  const sv = findServerVoice(status, lang, gender);
  if (sv) return { available: true, source: 'neural', note: `Server Neural (${sv.lang})` };
  const bv = findBrowserVoice(lang, gender);
  if (bv.voice && bv.isNativeLang) {
    return {
      available: true,
      source: 'browser',
      note: bv.matchedGender ? `Device ${bv.voice.lang}` : `Device ${bv.voice.lang} (no ${gender} label)`,
    };
  }
  const langName = lang === 'en' ? 'Indian English' : lang === 'kn' ? 'Kannada' : 'Hindi';
  return {
    available: false,
    source: 'missing',
    note: `${langName} ${gender} voice not installed on browser/server`,
  };
}

/* ── Reliable Unlocked Audio Engine (Web Audio + WAV Cache + HTMLAudio + Speech) ── */
let playbackSeq = 0;
let sharedAudioCtx: AudioContext | null = null;
let sharedAudioEl: HTMLAudioElement | null = null;
let activeBufferSource: AudioBufferSourceNode | null = null;
let activeAudioUrl: string | null = null;
let activeBeatTimer: number | null = null;
let activeWordTimer: number | null = null;
let activeAbortController: AbortController | null = null;

// Client-side decoded WAV cache for instant zero-latency replay!
const clientBufferCache = new Map<string, AudioBuffer>();
const clientBufferGainCache = new Map<string, number>();
const clientBlobCache = new Map<string, Blob>();
const MAX_CLIENT_CACHE = 40;

// Consistent teaching pace constants (prevents erratic loud/slow/fast jumps)
const NORMAL_DEVICE_RATE = 0.90;
const SLOW_DEVICE_RATE = 0.78;
const SLOW_NEURAL_RATE = 0.84;

// Per-session voice locks so AI Teacher keeps the EXACT SAME voice & flow throughout a lesson
const sessionSourceLock = new Map<string, 'server' | 'device'>();
const sessionBrowserVoiceNameLock = new Map<string, string>();
let sharedCompressor: DynamicsCompressorNode | null = null;

function resetVoiceSessionLocks(): void {
  sessionSourceLock.clear();
  sessionBrowserVoiceNameLock.clear();
}

function getOrCreateCompressor(ctx: AudioContext): DynamicsCompressorNode {
  if (!sharedCompressor || sharedCompressor.context !== ctx) {
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -12;
    comp.knee.value = 18;
    comp.ratio.value = 4;
    comp.attack.value = 0.005;
    comp.release.value = 0.14;
    comp.connect(ctx.destination);
    sharedCompressor = comp;
  }
  return sharedCompressor;
}

/**
 * Computes a peak-safe RMS loudness normalization gain so every neural audio clip
 * plays at the exact same calm, balanced classroom volume (never suddenly loud or quiet).
 */
function computeNormalizedGain(buffer: AudioBuffer): number {
  try {
    const data = buffer.getChannelData(0);
    if (!data || data.length === 0) return 1;
    let sumSq = 0;
    let activeCount = 0;
    let peak = 0;
    const step = Math.max(1, Math.floor(data.length / 12000));
    for (let i = 0; i < data.length; i += step) {
      const sample = Math.abs(data[i]);
      if (sample > peak) peak = sample;
      if (sample > 0.015) {
        sumSq += sample * sample;
        activeCount += 1;
      }
    }
    if (activeCount < 20 || peak < 0.001) return 1;
    const rms = Math.sqrt(sumSq / activeCount);
    const targetRms = 0.14;
    const rawGain = targetRms / Math.max(0.03, rms);
    const maxSafeGain = 0.94 / peak;
    return Math.max(0.55, Math.min(1.9, Math.min(rawGain, maxSafeGain)));
  } catch {
    return 1;
  }
}

function getAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  return sharedAudioCtx;
}

/**
 * Call synchronously inside user click handlers so browsers unlock
 * AudioContext & HTMLAudioElement for reliable playback after async TTS fetch.
 */
export function unlockTlhAudio(): void {
  try {
    const ctx = getAudioCtx();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => undefined);
    }
    if (!sharedAudioEl && typeof Audio !== 'undefined') {
      sharedAudioEl = new Audio();
      sharedAudioEl.preload = 'auto';
    }
  } catch {
    // ignore
  }
}

function playSoftChime(freq: number, duration = 0.22, gainPeak = 0.032): void {
  try {
    const ctx = getAudioCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // ignore
  }
}

function startPoemRhythm(): void {
  stopPoemRhythm();
  const melody = [523.25, 659.25, 783.99, 659.25];
  let idx = 0;
  playSoftChime(melody[0], 0.24, 0.028);
  activeBeatTimer = window.setInterval(() => {
    idx = (idx + 1) % melody.length;
    playSoftChime(melody[idx], 0.2, idx % 2 === 0 ? 0.024 : 0.015);
  }, 580);
}

function stopPoemRhythm(): void {
  if (activeBeatTimer !== null) {
    window.clearInterval(activeBeatTimer);
    activeBeatTimer = null;
  }
}

function clearWordTimer(): void {
  if (activeWordTimer !== null) {
    window.clearInterval(activeWordTimer);
    activeWordTimer = null;
  }
}

function cacheSet<T>(map: Map<string, T>, key: string, value: T): void {
  if (map.size >= MAX_CLIENT_CACHE) {
    const first = map.keys().next().value;
    if (first) map.delete(first);
  }
  map.set(key, value);
}

export function stopEnglishSpeech(): void {
  playbackSeq += 1;
  stopPoemRhythm();
  clearWordTimer();

  if (activeAbortController) {
    activeAbortController.abort();
    activeAbortController = null;
  }

  if (activeBufferSource) {
    try {
      activeBufferSource.onended = null;
      activeBufferSource.stop();
      activeBufferSource.disconnect();
    } catch {
      // already stopped
    }
    activeBufferSource = null;
  }

  if (sharedAudioEl) {
    try {
      sharedAudioEl.onended = null;
      sharedAudioEl.onerror = null;
      sharedAudioEl.pause();
      sharedAudioEl.currentTime = 0;
    } catch {
      // ignore
    }
  }

  if (activeAudioUrl) {
    URL.revokeObjectURL(activeAudioUrl);
    activeAudioUrl = null;
  }

  if (isSpeechAvailable()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }

  emitRuntime({ state: 'idle', error: '', activeLabel: '' });
}

export function pauseTlhAudio(): void {
  const ctx = getAudioCtx();
  if (ctx && ctx.state === 'running' && activeBufferSource) {
    void ctx.suspend().catch(() => undefined);
  }
  if (sharedAudioEl && !sharedAudioEl.paused) {
    sharedAudioEl.pause();
  }
  stopPoemRhythm();
  clearWordTimer();
  if (isSpeechAvailable() && window.speechSynthesis.speaking) {
    window.speechSynthesis.pause();
  }
  emitRuntime({ state: 'paused' });
}

export function resumeTlhAudio(): void {
  const ctx = getAudioCtx();
  if (ctx && ctx.state === 'suspended' && activeBufferSource) {
    void ctx.resume().catch(() => undefined);
  }
  if (sharedAudioEl && sharedAudioEl.paused && sharedAudioEl.src) {
    void sharedAudioEl.play().catch(() => undefined);
  }
  if (isSpeechAvailable() && window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
  }
  emitRuntime({ state: 'playing' });
}

function startWordHighlighter(
  text: string,
  durationMs: number,
  seq: number,
  onWordIndex?: (idx: number) => void
): void {
  clearWordTimer();
  if (!onWordIndex) return;
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return;
  const perWord = Math.max(120, durationMs / words.length);
  let idx = 0;
  onWordIndex(0);
  activeWordTimer = window.setInterval(() => {
    idx += 1;
    if (seq !== playbackSeq || idx >= words.length) {
      clearWordTimer();
      return;
    }
    onWordIndex(idx);
  }, perWord);
}

async function speakWithServerOrBrowser(params: {
  text: string;
  lang: VoiceLangCode;
  gender: VoiceGender;
  speed: 'normal' | 'slow';
  mode: 'speech' | 'poem';
  rateOverride?: number;
  onWordIndex?: (wordIdx: number) => void;
  onDone?: () => void;
  onError?: (msg: string) => void;
}): Promise<void> {
  const clean = params.text.trim();
  if (!clean) {
    params.onDone?.();
    return;
  }

  // Unlock audio synchronously while still close to the click gesture
  unlockTlhAudio();
  stopEnglishSpeech();
  const seq = playbackSeq;
  const langLabel = params.lang === 'en' ? 'Indian English' : params.lang === 'kn' ? 'Kannada' : 'Hindi';

  emitRuntime({ state: 'loading', error: '', activeLabel: `${langLabel} (${params.gender})` });

  const status = await fetchTlhTtsStatus();
  if (seq !== playbackSeq) return;

  const voiceSource = loadVoicePrefs().voiceSource || 'auto';
  const lockKey = `${params.lang}|${params.gender}`;
  const cooldownKey = 'smartlearn_tts_cooldown_until_v1';
  let cooldownUntil = 0;
  try {
    cooldownUntil = Number(window.sessionStorage.getItem(cooldownKey) || '0');
  } catch {
    cooldownUntil = 0;
  }
  const serverCoolingDown = cooldownUntil > Date.now();

  const bvPrecheck = findBrowserVoice(params.lang, params.gender);
  const hasLockedDeviceVoice = Boolean(bvPrecheck.voice && bvPrecheck.isNativeLang);
  const lockedSource = sessionSourceLock.get(lockKey);

  // Stay strictly on ONE consistent voice source per lesson (never alternate between Neural & Device!)
  const preferDeviceFirst =
    (voiceSource === 'device' && hasLockedDeviceVoice) ||
    (voiceSource === 'auto' && hasLockedDeviceVoice && (serverCoolingDown || lockedSource === 'device'));

  const sv = preferDeviceFirst ? null : findServerVoice(status, params.lang, params.gender);

  if (sv) {
    // Always synthesize server neural audio at ONE consistent natural pace ('normal') so
    // the exact same voice timbre, warmth, cadence, and loudness are used for every sentence.
    // Explicit slow buttons smoothly slow down this same audio clip via pitch-preserved playbackRate.
    const cacheKey = `v4|${params.mode}|${sv.lang}|${sv.prebuiltVoiceName}|normal|${clean.slice(0, 1200)}`;
    try {
      let arrayBuf: ArrayBuffer | null = null;
      let blob: Blob | null = clientBlobCache.get(cacheKey) || null;

      if (!clientBufferCache.has(cacheKey) && !blob) {
        activeAbortController = new AbortController();
        const resp = await fetch('/api/tts/speak', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: activeAbortController.signal,
          body: JSON.stringify({
            text: clean.slice(0, 1200),
            lang: sv.lang,
            voiceName: sv.prebuiltVoiceName,
            speed: 'normal',
            mode: params.mode,
            cacheOnly: serverCoolingDown,
          }),
        });
        activeAbortController = null;
        if (seq !== playbackSeq) return;

        const contentType = (resp.headers.get('content-type') || '').toLowerCase();
        if (resp.status === 429 || contentType.includes('application/json')) {
          const data = (await resp.json().catch(() => ({}))) as {
            fallbackToDevice?: boolean;
            retryAfterSeconds?: number;
          };
          const retrySec = Math.max(60, Number(data.retryAfterSeconds || 1800));
          try {
            window.sessionStorage.setItem(cooldownKey, String(Date.now() + retrySec * 1000));
          } catch {
            // ignore storage errors
          }
          if (voiceSource === 'auto' && hasLockedDeviceVoice) {
            sessionSourceLock.set(lockKey, 'device');
          }
          throw new Error('TTS_FALLBACK_TO_DEVICE');
        }
        if (!resp.ok) {
          throw new Error(`Voice server returned ${resp.status}`);
        }
        blob = await resp.blob();
        if (seq !== playbackSeq) return;
        cacheSet(clientBlobCache, cacheKey, blob);
        arrayBuf = await blob.arrayBuffer();
      } else if (blob && !clientBufferCache.has(cacheKey)) {
        arrayBuf = await blob.arrayBuffer();
      }

      if (seq !== playbackSeq) return;

      // Primary path: Web Audio API with RMS loudness normalization + gentle compressor
      const ctx = getAudioCtx();
      if (ctx) {
        if (ctx.state === 'suspended') {
          await ctx.resume().catch(() => undefined);
        }
        let audioBuf = clientBufferCache.get(cacheKey) || null;
        if (!audioBuf && arrayBuf) {
          audioBuf = await ctx.decodeAudioData(arrayBuf.slice(0));
          cacheSet(clientBufferCache, cacheKey, audioBuf);
          cacheSet(clientBufferGainCache, cacheKey, computeNormalizedGain(audioBuf));
        }
        if (seq !== playbackSeq) return;

        if (audioBuf && ctx.state === 'running') {
          sessionSourceLock.set(lockKey, 'server');
          const src = ctx.createBufferSource();
          src.buffer = audioBuf;
          src.playbackRate.value = params.speed === 'slow' ? SLOW_NEURAL_RATE : 1.0;

          const gainNode = ctx.createGain();
          gainNode.gain.value = clientBufferGainCache.get(cacheKey) ?? 1.0;
          const compressor = getOrCreateCompressor(ctx);
          src.connect(gainNode);
          gainNode.connect(compressor);
          activeBufferSource = src;

          emitRuntime({ state: 'playing', error: '', activeLabel: `${langLabel} (${params.gender})` });
          startWordHighlighter(
            clean,
            (audioBuf.duration * 1000) / src.playbackRate.value,
            seq,
            params.onWordIndex
          );

          src.onended = () => {
            if (seq !== playbackSeq) return;
            clearWordTimer();
            try {
              gainNode.disconnect();
            } catch {
              // ignore
            }
            activeBufferSource = null;
            params.onWordIndex?.(-1);
            emitRuntime({ state: 'idle', error: '', activeLabel: '' });
            params.onDone?.();
          };

          src.start(0);
          return;
        }
      }

      // Secondary path: Persistent unlocked HTMLAudioElement
      if (blob) {
        sessionSourceLock.set(lockKey, 'server');
        const url = URL.createObjectURL(blob);
        activeAudioUrl = url;
        if (!sharedAudioEl) sharedAudioEl = new Audio();
        sharedAudioEl.src = url;
        const audioAny = sharedAudioEl as HTMLAudioElement & {
          preservesPitch?: boolean;
          webkitPreservesPitch?: boolean;
        };
        if (typeof audioAny.preservesPitch === 'boolean') audioAny.preservesPitch = true;
        if (typeof audioAny.webkitPreservesPitch === 'boolean') audioAny.webkitPreservesPitch = true;
        sharedAudioEl.playbackRate = params.speed === 'slow' ? SLOW_NEURAL_RATE : 1.0;
        sharedAudioEl.volume = 0.96;

        sharedAudioEl.onloadedmetadata = () => {
          if (seq !== playbackSeq || !sharedAudioEl) return;
          startWordHighlighter(
            clean,
            (sharedAudioEl.duration * 1000) / sharedAudioEl.playbackRate,
            seq,
            params.onWordIndex
          );
        };
        sharedAudioEl.onended = () => {
          if (seq !== playbackSeq) return;
          clearWordTimer();
          params.onWordIndex?.(-1);
          emitRuntime({ state: 'idle', error: '', activeLabel: '' });
          params.onDone?.();
        };
        sharedAudioEl.onerror = () => {
          if (seq !== playbackSeq) return;
          clearWordTimer();
          params.onWordIndex?.(-1);
          emitRuntime({ state: 'error', error: 'Audio playback error — trying device voice.' });
        };

        await sharedAudioEl.play();
        emitRuntime({ state: 'playing', error: '', activeLabel: `${langLabel} (${params.gender})` });
        return;
      }
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') return;
      // Fall through cleanly to browser speech synthesis below
    }
  }

  // Tertiary path: Genuine Browser Web Speech API — STRICTLY Indian voices ONLY (en-IN / kn-IN / hi-IN).
  // NEVER fall back to default US/UK/foreign browser voices.
  if (!isSpeechAvailable()) {
    const msg = `No ${langLabel} voice available right now. Please tap Play again.`;
    emitRuntime({ state: 'error', error: msg });
    params.onError?.(msg);
    params.onDone?.();
    return;
  }

  if (voiceSource === 'server' && sv) {
    const msg = `Indian AI ${langLabel} (${params.gender}) voice is temporarily busy. Please wait a moment and tap Play again, or choose Auto / Device Indian Voice.`;
    emitRuntime({ state: 'error', error: msg });
    params.onError?.(msg);
    params.onDone?.();
    return;
  }

  const bv = bvPrecheck.voice && bvPrecheck.isNativeLang ? bvPrecheck : findBrowserVoice(params.lang, params.gender);
  if (!bv.voice || !bv.isNativeLang) {
    const msg =
      params.lang === 'en'
        ? 'Only Indian English (en-IN) male/female voices are allowed. Server voice is busy and no Indian English voice is installed on this browser.'
        : `${langLabel} voice is unavailable on this browser right now.`;
    emitRuntime({ state: 'error', error: msg });
    params.onError?.(msg);
    params.onDone?.();
    return;
  }

  // Lock the exact Indian browser voice name so every sentence uses the SAME speaker
  const allVoices = window.speechSynthesis.getVoices() || [];
  const lockedVoiceName = sessionBrowserVoiceNameLock.get(lockKey);
  const pinnedVoice =
    (lockedVoiceName && allVoices.find((v) => v.name === lockedVoiceName)) || bv.voice;
  sessionBrowserVoiceNameLock.set(lockKey, pinnedVoice.name);
  if (voiceSource === 'auto') {
    sessionSourceLock.set(lockKey, 'device');
  }

  if (params.mode === 'poem') startPoemRhythm();

  const utter = new SpeechSynthesisUtterance(clean);
  const defaultLangTag =
    params.lang === 'en' ? 'en-IN' : params.lang === 'kn' ? 'kn-IN' : 'hi-IN';
  utter.lang = defaultLangTag;
  utter.voice = pinnedVoice;
  utter.volume = 1.0;
  // Single consistent teaching rate & gentle pitch (prevents erratic loud/slow/fast jumps)
  utter.rate = params.speed === 'slow' ? SLOW_DEVICE_RATE : NORMAL_DEVICE_RATE;
  utter.pitch =
    params.mode === 'poem'
      ? params.gender === 'male'
        ? 0.94
        : 1.05
      : bv.matchedGender
        ? params.gender === 'male'
          ? 0.92
          : 1.02
        : params.gender === 'male'
          ? 0.86
          : 1.04;

  if (params.onWordIndex) {
    const words = clean.split(/\s+/).filter(Boolean);
    utter.onboundary = (ev) => {
      if (seq !== playbackSeq) return;
      if (ev.name === 'word') {
        const upto = clean.slice(0, ev.charIndex).trim();
        const idx = upto ? upto.split(/\s+/).length : 0;
        params.onWordIndex?.(Math.min(words.length - 1, idx));
      }
    };
  }

  utter.onstart = () => {
    if (seq !== playbackSeq) return;
    emitRuntime({ state: 'playing', error: '', activeLabel: `${langLabel} (Device Voice)` });
  };
  utter.onend = () => {
    if (seq !== playbackSeq) return;
    stopPoemRhythm();
    params.onWordIndex?.(-1);
    emitRuntime({ state: 'idle', error: '', activeLabel: '' });
    params.onDone?.();
  };
  utter.onerror = () => {
    if (seq !== playbackSeq) return;
    stopPoemRhythm();
    params.onWordIndex?.(-1);
    const msg =
      params.lang !== 'en' && !bv.isNativeLang
        ? `${langLabel} voice unavailable on this device.`
        : 'Device voice could not start — please tap Play again.';
    emitRuntime({ state: 'error', error: msg });
    params.onError?.(msg);
    params.onDone?.();
  };

  try {
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
    emitRuntime({ state: 'playing', error: '', activeLabel: `${langLabel} (Device Voice)` });
  } catch {
    stopPoemRhythm();
    params.onWordIndex?.(-1);
    emitRuntime({ state: 'error', error: 'Unable to start audio playback.' });
    params.onDone?.();
  }
}

export function speakEnglishText(
  text: string,
  rate: number = 0.92,
  onWordIndex?: (wordIdx: number) => void,
  onDone?: () => void,
  genderOverride?: VoiceGender,
  onError?: (msg: string) => void
): void {
  const gender = genderOverride || loadVoicePrefs().englishGender;
  void speakWithServerOrBrowser({
    text,
    lang: 'en',
    gender,
    speed: rate < 0.8 ? 'slow' : 'normal',
    mode: 'speech',
    rateOverride: rate,
    onWordIndex,
    onDone,
    onError,
  });
}

export function speakKannadaText(
  text: string,
  rate: number = 0.9,
  onDone?: () => void,
  genderOverride?: VoiceGender,
  onError?: (msg: string) => void
): void {
  const gender = genderOverride || loadVoicePrefs().kannadaGender;
  void speakWithServerOrBrowser({
    text,
    lang: 'kn',
    gender,
    speed: rate < 0.8 ? 'slow' : 'normal',
    mode: 'speech',
    rateOverride: rate,
    onDone,
    onError,
  });
}

export function speakHindiText(
  text: string,
  rate: number = 0.9,
  onDone?: () => void,
  genderOverride?: VoiceGender,
  onError?: (msg: string) => void
): void {
  const gender = genderOverride || loadVoicePrefs().hindiGender;
  void speakWithServerOrBrowser({
    text,
    lang: 'hi',
    gender,
    speed: rate < 0.8 ? 'slow' : 'normal',
    mode: 'speech',
    rateOverride: rate,
    onDone,
    onError,
  });
}

export function speakExplanationText(
  text: string,
  lang?: ExplanationLang,
  onDone?: () => void,
  onError?: (msg: string) => void
): void {
  const prefs = loadVoicePrefs();
  const useLang = lang || prefs.explanationLang;
  if (useLang === 'hi') {
    speakHindiText(text, 0.9, onDone, undefined, onError);
  } else {
    speakKannadaText(text, 0.9, onDone, undefined, onError);
  }
}

export function singPoemText(
  text: string,
  onWordIndex?: (wordIdx: number) => void,
  onDone?: () => void,
  genderOverride?: VoiceGender,
  onError?: (msg: string) => void
): void {
  const gender = genderOverride || loadVoicePrefs().englishGender;
  void speakWithServerOrBrowser({
    text,
    lang: 'en',
    gender,
    speed: 'normal',
    mode: 'poem',
    onWordIndex,
    onDone,
    onError,
  });
}

/* ── Live Audio Status Banner (Shows Loading / Speaking / Error honestly) ─ */

export function TlhAudioStatusBanner({ className = '' }: { className?: string }) {
  const rt = useTlhAudioRuntime();
  if (rt.state === 'idle') return null;

  return (
    <div
      className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-xs font-extrabold ${
        rt.state === 'loading'
          ? 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]'
          : rt.state === 'playing'
            ? 'border-[#86EFAC] bg-[#F0FDF4] text-[#166534]'
            : rt.state === 'paused'
              ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]'
              : 'border-rose-300 bg-rose-50 text-rose-700'
      } ${className}`}
    >
      <span className="inline-flex items-center gap-1.5">
        {rt.state === 'loading' && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
        {rt.state === 'playing' && <Volume2 className="h-3.5 w-3.5" />}
        {rt.state === 'paused' && <Pause className="h-3.5 w-3.5" />}
        {rt.state === 'error' && <AlertCircle className="h-3.5 w-3.5" />}
        <span>
          {rt.state === 'loading'
            ? `Generating ${rt.activeLabel} voice...`
            : rt.state === 'playing'
              ? `Speaking ${rt.activeLabel}...`
              : rt.state === 'paused'
                ? 'Audio paused'
                : rt.error || 'Voice playback error'}
        </span>
      </span>
      {(rt.state === 'playing' || rt.state === 'loading' || rt.state === 'paused') && (
        <button
          type="button"
          onClick={stopEnglishSpeech}
          className="rounded-md bg-white px-2 py-0.5 text-[10px] font-extrabold text-[#0B3C7D] shadow-2xs cursor-pointer"
        >
          Stop
        </button>
      )}
    </div>
  );
}

/* ── Compact Voice Quick Selector ───────────────────────────────────────── */

export function TlhVoiceSelectorBar({ compact = false }: { compact?: boolean }) {
  const [prefs, setPrefs] = useTlhVoicePrefs();

  const pillBtn = (active: boolean, activeBg: string) =>
    `rounded-lg px-2 py-1 text-[10px] font-extrabold transition cursor-pointer whitespace-nowrap ${
      active ? `${activeBg} text-white shadow-2xs` : 'text-[#0B3C7D] hover:bg-white/80'
    }`;

  return (
    <div
      className={`flex flex-wrap items-center gap-2 rounded-2xl border border-[#D9E6F5] bg-white ${
        compact ? 'px-2 py-1' : 'px-3 py-2'
      }`}
    >
      <div className="flex items-center gap-1">
        <span className="text-[10px] font-extrabold uppercase text-[#1B5FB0]">EN:</span>
        <div className="inline-flex rounded-lg bg-[#EEF5FF] p-0.5">
          <button
            type="button"
            onClick={() => {
              unlockTlhAudio();
              setPrefs({ ...prefs, englishGender: 'female' });
            }}
            className={pillBtn(prefs.englishGender === 'female', 'bg-[#0B3C7D]')}
          >
            ♀ IN
          </button>
          <button
            type="button"
            onClick={() => {
              unlockTlhAudio();
              setPrefs({ ...prefs, englishGender: 'male' });
            }}
            className={pillBtn(prefs.englishGender === 'male', 'bg-[#0B3C7D]')}
          >
            ♂ IN
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <span className="text-[10px] font-extrabold uppercase text-[#047857]">ಕನ್ನಡ:</span>
        <div className="inline-flex rounded-lg bg-[#ECFDF5] p-0.5">
          <button
            type="button"
            onClick={() => {
              unlockTlhAudio();
              setPrefs({ ...prefs, kannadaGender: 'female' });
            }}
            className={pillBtn(prefs.kannadaGender === 'female', 'bg-[#047857]')}
          >
            ♀
          </button>
          <button
            type="button"
            onClick={() => {
              unlockTlhAudio();
              setPrefs({ ...prefs, kannadaGender: 'male' });
            }}
            className={pillBtn(prefs.kannadaGender === 'male', 'bg-[#047857]')}
          >
            ♂
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <span className="text-[10px] font-extrabold uppercase text-[#B45309]">हिन्दी:</span>
        <div className="inline-flex rounded-lg bg-[#FFFBEB] p-0.5">
          <button
            type="button"
            onClick={() => {
              unlockTlhAudio();
              setPrefs({ ...prefs, hindiGender: 'female' });
            }}
            className={pillBtn(prefs.hindiGender === 'female', 'bg-[#B45309]')}
          >
            ♀
          </button>
          <button
            type="button"
            onClick={() => {
              unlockTlhAudio();
              setPrefs({ ...prefs, hindiGender: 'male' });
            }}
            className={pillBtn(prefs.hindiGender === 'male', 'bg-[#B45309]')}
          >
            ♂
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Dedicated Voice Settings Panel (with Test Voice & Honest Status) ───── */

export function TlhVoiceSettingsPanel() {
  const [prefs, setPrefs] = useTlhVoicePrefs();
  const status = useTlhTtsStatus();
  const [testingKey, setTestingKey] = useState<string | null>(null);
  const [testError, setTestError] = useState('');

  const runTest = (lang: VoiceLangCode, gender: VoiceGender) => {
    unlockTlhAudio();
    setTestError('');
    const key = `${lang}-${gender}`;
    setTestingKey(key);
    const onDone = () => setTestingKey(null);
    const onErr = (msg: string) => {
      setTestError(msg);
      setTestingKey(null);
    };

    if (lang === 'en') {
      setPrefs({ ...prefs, englishGender: gender });
      speakEnglishText('Good morning, children! Show me your two little hands.', 0.92, undefined, onDone, gender, onErr);
    } else if (lang === 'kn') {
      setPrefs({ ...prefs, kannadaGender: gender });
      speakKannadaText('ನಮಸ್ಕಾರ ಮಕ್ಕಳೇ! ಇಂದು ನಾವು ಹೊಸ ಪಾಠವನ್ನು ಕಲಿಯೋಣ.', 0.9, onDone, gender, onErr);
    } else {
      setPrefs({ ...prefs, hindiGender: gender });
      speakHindiText('नमस्ते बच्चों! आज हम एक नया पाठ सीखेंगे।', 0.9, onDone, gender, onErr);
    }
  };

  const rows: Array<{
    lang: VoiceLangCode;
    title: string;
    subtitle: string;
    gender: VoiceGender;
    accent: string;
  }> = [
    {
      lang: 'en',
      title: 'English Voice (Indian English)',
      subtitle: 'AI Teacher teaching, reading, poem singing & pronunciation',
      gender: prefs.englishGender,
      accent: 'border-[#B9D5F7] bg-[#F4F9FF]',
    },
    {
      lang: 'kn',
      title: 'Kannada Explanation Voice (ಕನ್ನಡ)',
      subtitle: 'Kannada teacher guidance, meanings & explanations',
      gender: prefs.kannadaGender,
      accent: 'border-[#A7F3D0] bg-[#ECFDF5]',
    },
    {
      lang: 'hi',
      title: 'Hindi Explanation Voice (हिन्दी)',
      subtitle: 'Hindi teacher guidance, meanings & concept clarification',
      gender: prefs.hindiGender,
      accent: 'border-[#FDE68A] bg-[#FFFBEB]',
    },
  ];

  return (
    <div className="space-y-4 rounded-3xl border-2 border-[#D9E6F5] bg-white p-4 sm:p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6EFF9] pb-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
            Voice &amp; Explanation Language Settings
          </p>
          <h4 className="sh-display text-lg font-extrabold text-[#0B3C7D]">
            Select Indian English, Kannada &amp; Hindi Voices
          </h4>
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-extrabold ${
            status.serverConfigured ? 'bg-[#DCFCE7] text-[#166534]' : 'bg-[#FEF3C7] text-[#92400E]'
          }`}
        >
          {status.serverConfigured ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertCircle className="h-3.5 w-3.5" />}
          <span>{status.providerName}</span>
        </span>
      </div>

      <TlhAudioStatusBanner />
      {testError && (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">{testError}</p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D9E6F5] bg-[#F8FBFF] p-3.5">
        <div>
          <p className="text-xs font-extrabold text-[#0B3C7D]">
            Supporting Explanation Language (English textbook stays unchanged)
          </p>
          <p className="text-[11px] font-semibold text-[#5B6B85]">
            Switch anytime without resetting your current scene or 40-min session timer.
          </p>
        </div>
        <div className="inline-flex rounded-xl border border-[#D9E6F5] bg-white p-1">
          <button
            type="button"
            onClick={() => setPrefs({ ...prefs, explanationLang: 'kn' })}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer ${
              prefs.explanationLang === 'kn' ? 'bg-[#047857] text-white' : 'text-[#047857] hover:bg-[#ECFDF5]'
            }`}
          >
            ಕನ್ನಡ (Kannada)
          </button>
          <button
            type="button"
            onClick={() => setPrefs({ ...prefs, explanationLang: 'hi' })}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer ${
              prefs.explanationLang === 'hi' ? 'bg-[#B45309] text-white' : 'text-[#B45309] hover:bg-[#FFFBEB]'
            }`}
          >
            हिन्दी (Hindi)
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D9E6F5] bg-[#F8FBFF] p-3.5">
        <div>
          <p className="text-xs font-extrabold text-[#0B3C7D]">
            Indian English Voice Source (Strictly Indian Male / Female Only)
          </p>
          <p className="text-[11px] font-semibold text-[#5B6B85]">
            {findBrowserVoice('en', prefs.englishGender).isNativeLang
              ? `Device Indian English (${findBrowserVoice('en', prefs.englishGender).voice?.name}) is installed on this device.`
              : 'Uses Authentic Indian AI Teacher (Bengaluru, en-IN). Foreign voices are blocked.'}
          </p>
        </div>
        <div className="inline-flex flex-wrap rounded-xl border border-[#D9E6F5] bg-white p-1">
          {([
            { id: 'auto', label: 'Auto (Indian Only)' },
            { id: 'server', label: 'Indian AI Voice' },
            { id: 'device', label: 'Device en-IN' },
          ] as Array<{ id: VoiceSourceMode; label: string }>).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPrefs({ ...prefs, voiceSource: opt.id })}
              className={`rounded-lg px-3 py-1.5 text-[11px] font-extrabold transition cursor-pointer ${
                prefs.voiceSource === opt.id
                  ? 'bg-[#0B3C7D] text-[#FFC93C]'
                  : 'text-[#0B3C7D] hover:bg-[#EEF5FF]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {rows.map((row) => (
          <div key={row.lang} className={`space-y-3 rounded-2xl border p-4 ${row.accent}`}>
            <div>
              <p className="text-xs font-extrabold text-[#0B3C7D]">{row.title}</p>
              <p className="text-[11px] font-semibold text-[#5B6B85]">{row.subtitle}</p>
            </div>

            <div className="space-y-2">
              {(['female', 'male'] as VoiceGender[]).map((g) => {
                const avail = describeVoiceAvailability(status, row.lang, g);
                const selected = row.gender === g;
                const isTesting = testingKey === `${row.lang}-${g}`;
                const label =
                  row.lang === 'en'
                    ? g === 'female' ? 'Indian Female' : 'Indian Male'
                    : row.lang === 'kn'
                      ? g === 'female' ? 'Kannada Female' : 'Kannada Male'
                      : g === 'female' ? 'Hindi Female' : 'Hindi Male';
                return (
                  <div
                    key={g}
                    className={`rounded-xl border p-2.5 transition ${
                      selected ? 'border-[#0B3C7D] bg-white ring-2 ring-[#FFC93C]' : 'border-white/70 bg-white/75'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          unlockTlhAudio();
                          if (row.lang === 'en') setPrefs({ ...prefs, englishGender: g });
                          else if (row.lang === 'kn') setPrefs({ ...prefs, kannadaGender: g });
                          else setPrefs({ ...prefs, hindiGender: g });
                        }}
                        className="flex flex-1 items-center gap-2 text-left cursor-pointer"
                      >
                        <span
                          className={`grid h-4 w-4 place-items-center rounded-full border-2 ${
                            selected ? 'border-[#0B3C7D]' : 'border-[#94A3B8]'
                          }`}
                        >
                          {selected && <span className="h-2 w-2 rounded-full bg-[#0B3C7D]" />}
                        </span>
                        <span className="text-xs font-extrabold text-[#0B3C7D]">{label}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => runTest(row.lang, g)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#0B3C7D] px-2.5 py-1 text-[10px] font-extrabold text-[#FFC93C] hover:bg-[#1B5FB0] cursor-pointer"
                      >
                        {isTesting ? <Loader2 className="h-3 w-3 animate-spin" /> : <Volume2 className="h-3 w-3" />}
                        <span>{isTesting ? 'Playing...' : 'Test Voice'}</span>
                      </button>
                    </div>
                    <p className={`mt-1 text-[10px] font-bold ${avail.available ? 'text-[#047857]' : 'text-[#B45309]'}`}>
                      {avail.note}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Compact Explanation Audio Button (Auto-routes to Kannada or Hindi) ── */

export function TlhExplanationAudioBtn({
  knText,
  hiText,
  label,
  className = '',
}: {
  knText: string;
  hiText?: string;
  label?: string;
  className?: string;
}) {
  const [prefs] = useTlhVoicePrefs();
  const [playing, setPlaying] = useState(false);

  const isHi = prefs.explanationLang === 'hi' && Boolean(hiText);
  const textToSpeak = isHi ? hiText! : knText;
  const displayLabel = label || (isHi ? 'हिन्दी सुनें' : 'ಕನ್ನಡ ಕೇಳಿ');

  if (!textToSpeak.trim()) return null;

  return (
    <button
      type="button"
      onClick={() => {
        unlockTlhAudio();
        if (playing) {
          stopEnglishSpeech();
          setPlaying(false);
          return;
        }
        setPlaying(true);
        speakExplanationText(textToSpeak, isHi ? 'hi' : 'kn', () => setPlaying(false));
      }}
      className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-extrabold transition cursor-pointer whitespace-nowrap ${
        playing
          ? isHi
            ? 'border-[#B45309] bg-[#B45309] text-white'
            : 'border-[#047857] bg-[#047857] text-white'
          : isHi
            ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E] hover:bg-[#FEF3C7]'
            : 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46] hover:bg-[#D1FAE5]'
      } ${className}`}
    >
      {playing ? <Square className="h-3 w-3 fill-current" /> : <Volume2 className="h-3.5 w-3.5" />}
      <span>{playing ? 'Stop' : displayLabel}</span>
    </button>
  );
}

export function TlhKannadaAudioBtn({
  text,
  label = 'ಕನ್ನಡ ಕೇಳಿ',
  className = '',
}: {
  text: string;
  label?: string;
  className?: string;
}) {
  return <TlhExplanationAudioBtn knText={text} label={label} className={className} />;
}

/* ── Main Audio Control Bar (NO destructive unmount cancellation!) ──────── */

interface TlhAudioControlsProps {
  text: string;
  mode?: 'lesson' | 'poem';
  compact?: boolean;
  showWordByWord?: boolean;
  onWordHighlight?: (idx: number) => void;
  className?: string;
}

export function TlhAudioControls({
  text,
  mode = 'lesson',
  compact = false,
  showWordByWord = false,
  onWordHighlight,
  className = '',
}: TlhAudioControlsProps) {
  const [playingMode, setPlayingMode] = useState<'none' | 'sing' | 'normal' | 'slow' | 'word'>('none');
  const [paused, setPaused] = useState(false);

  if (!text.trim()) return null;

  const handleStop = () => {
    stopEnglishSpeech();
    setPlayingMode('none');
    setPaused(false);
    onWordHighlight?.(-1);
  };

  const handleTogglePause = () => {
    if (paused) {
      resumeTlhAudio();
      setPaused(false);
    } else {
      pauseTlhAudio();
      setPaused(true);
    }
  };

  const handleSingPoem = () => {
    unlockTlhAudio();
    if (playingMode === 'sing') {
      handleStop();
      return;
    }
    setPaused(false);
    setPlayingMode('sing');
    singPoemText(text, onWordHighlight, () => {
      setPlayingMode('none');
      setPaused(false);
    });
  };

  const handlePlay = (playKind: 'normal' | 'slow') => {
    unlockTlhAudio();
    if (playingMode === playKind) {
      handleStop();
      return;
    }
    setPaused(false);
    setPlayingMode(playKind);
    speakEnglishText(text, playKind === 'slow' ? 0.68 : 0.94, onWordHighlight, () => {
      setPlayingMode('none');
      setPaused(false);
    });
  };

  const handleWordByWord = () => {
    unlockTlhAudio();
    if (playingMode === 'word') {
      handleStop();
      return;
    }
    const words = text.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return;
    setPaused(false);
    setPlayingMode('word');
    let i = 0;

    const speakNext = () => {
      if (i >= words.length) {
        setPlayingMode('none');
        onWordHighlight?.(-1);
        return;
      }
      onWordHighlight?.(i);
      const current = words[i];
      i += 1;
      speakEnglishText(
        current,
        0.72,
        undefined,
        () => {
          window.setTimeout(() => speakNext(), 160);
        },
        undefined,
        () => {
          // Stop cleanly on error/rate-limit instead of spamming remaining words
          setPlayingMode('none');
          onWordHighlight?.(-1);
        }
      );
    };
    speakNext();
  };

  const btnBase = compact
    ? 'inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-extrabold transition cursor-pointer whitespace-nowrap'
    : 'inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-extrabold transition cursor-pointer whitespace-nowrap';

  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${className}`}>
      {mode === 'poem' && (
        <button
          type="button"
          onClick={handleSingPoem}
          className={`${btnBase} ${
            playingMode === 'sing'
              ? 'border-[#9333EA] bg-[#9333EA] text-white'
              : 'border-[#D8B4FE] bg-[#FAF5FF] text-[#7E22CE] hover:bg-[#F3E8FF]'
          }`}
        >
          {playingMode === 'sing' ? <Square className="h-3.5 w-3.5 fill-current" /> : <Music className="h-3.5 w-3.5" />}
          <span>{playingMode === 'sing' ? 'Stop Song' : 'Sing Poem'}</span>
        </button>
      )}

      <button
        type="button"
        onClick={() => handlePlay('normal')}
        className={`${btnBase} ${
          playingMode === 'normal'
            ? 'border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C]'
            : 'border-[#B9D5F7] bg-[#EEF5FF] text-[#0B3C7D] hover:bg-[#DCEBFF]'
        }`}
      >
        {playingMode === 'normal' ? (
          <Square className="h-3.5 w-3.5 fill-current" />
        ) : mode === 'poem' ? (
          <Volume2 className="h-3.5 w-3.5" />
        ) : (
          <BookOpen className="h-3.5 w-3.5" />
        )}
        <span>{playingMode === 'normal' ? 'Stop' : mode === 'poem' ? 'Play' : 'Read Aloud'}</span>
      </button>

      <button
        type="button"
        onClick={() => handlePlay('slow')}
        className={`${btnBase} ${
          playingMode === 'slow'
            ? 'border-[#047857] bg-[#047857] text-white'
            : 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46] hover:bg-[#D1FAE5]'
        }`}
      >
        {playingMode === 'slow' ? <Square className="h-3.5 w-3.5 fill-current" /> : <RotateCcw className="h-3.5 w-3.5" />}
        <span>{playingMode === 'slow' ? 'Stop' : 'Slow'}</span>
      </button>

      {showWordByWord && (
        <button
          type="button"
          onClick={handleWordByWord}
          className={`${btnBase} ${
            playingMode === 'word'
              ? 'border-[#B45309] bg-[#B45309] text-white'
              : 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E] hover:bg-[#FEF3C7]'
          }`}
        >
          <span>{playingMode === 'word' ? 'Stop' : 'Word by Word'}</span>
        </button>
      )}

      {playingMode !== 'none' && playingMode !== 'word' && (
        <button
          type="button"
          onClick={handleTogglePause}
          className={`${btnBase} border-[#D9E6F5] bg-white text-[#0B3C7D] hover:bg-[#F4F9FF]`}
        >
          {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          <span>{paused ? 'Resume' : 'Pause'}</span>
        </button>
      )}
    </div>
  );
}
