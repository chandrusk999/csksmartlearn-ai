import type { StudentVoicePreferences } from '../types/step4';

export type VoiceSlotLanguage = 'kn' | 'en';
export type VoiceSlotGender = 'female' | 'male';
export type CommonVoiceSlotId = 'kn-female' | 'kn-male' | 'en-female' | 'en-male';

export interface DiscoveredVoiceOption {
  id: string;
  label: string;
  lang: string;
  provider: 'server_neural' | 'browser_speech';
  prebuiltVoiceName?: string;
  browserVoiceURI?: string;
  verifiedGender?: 'male' | 'female';
  verifiedIndian?: boolean;
}

export interface VoiceSlotInfo {
  slotId: CommonVoiceSlotId;
  language: VoiceSlotLanguage;
  gender: VoiceSlotGender;
  languageLabel: string;
  languageLabelKn: string;
  genderLabel: string;
  genderLabelKn: string;
  available: boolean;
  sourceLabel: string;
  sourceLabelKn: string;
  voice: DiscoveredVoiceOption | null;
}

export interface VoiceServiceStatus {
  serverTtsConfigured: boolean;
  serverProviderName: string;
  browserSpeechSupported: boolean;
  voices: DiscoveredVoiceOption[];
  slots: Record<CommonVoiceSlotId, VoiceSlotInfo>;
}

const VOICE_PREFS_STORAGE_KEY = 'smart_learn_student_voice_prefs_v1';
const VOICE_PREFS_EVENT = 'smartlearn-voice-prefs-changed';

let cachedStatus: VoiceServiceStatus | null = null;
let currentAudioEl: HTMLAudioElement | null = null;
let currentAudioUrl: string | null = null;

export function isIndianEnglishLang(lang?: string): boolean {
  const norm = (lang || '').toLowerCase().replace(/_/g, '-');
  return norm === 'en-in' || norm.startsWith('en-in-');
}

export function isKannadaLang(lang?: string): boolean {
  const norm = (lang || '').toLowerCase().replace(/_/g, '-');
  return norm === 'kn' || norm.startsWith('kn-');
}

export function isStrictIndianVoice(voice: Pick<DiscoveredVoiceOption, 'lang'> | null | undefined): boolean {
  if (!voice?.lang) return false;
  return isIndianEnglishLang(voice.lang) || isKannadaLang(voice.lang);
}

function isStrictIndianBrowserVoice(bv: SpeechSynthesisVoice | undefined, targetLang?: string): boolean {
  if (!bv) return false;
  if (targetLang && isKannadaLang(targetLang)) {
    return isKannadaLang(bv.lang);
  }
  return isIndianEnglishLang(bv.lang);
}

function detectVerifiedGenderFromName(name: string): 'male' | 'female' | undefined {
  const lower = name.toLowerCase();
  if (
    lower.includes('female') ||
    lower.includes('woman') ||
    lower.includes('neerja') ||
    lower.includes('heera') ||
    lower.includes('aditi') ||
    lower.includes('veena') ||
    lower.includes('lekha') ||
    lower.includes('kavya') ||
    lower.includes('sapna') ||
    lower.includes('sangeeta') ||
    lower.includes('priya') ||
    lower.includes('swara') ||
    lower.includes('kalpana') ||
    lower.includes('isha') ||
    lower.includes('ananya')
  ) {
    return 'female';
  }
  if (
    lower.includes('male') ||
    lower.includes('man') ||
    lower.includes('prabhat') ||
    lower.includes('ravi') ||
    lower.includes('rishi') ||
    lower.includes('arjun') ||
    lower.includes('gagan') ||
    lower.includes('kiran') ||
    lower.includes('madhur') ||
    lower.includes('hemant') ||
    lower.includes('kumar')
  ) {
    return 'male';
  }
  return undefined;
}

export function buildSlotId(
  language: VoiceSlotLanguage,
  gender: VoiceSlotGender
): CommonVoiceSlotId {
  return `${language}-${gender}`;
}

export function getDefaultVoicePreferences(
  preferKannada = false
): StudentVoicePreferences {
  return {
    language: preferKannada ? 'kn' : 'en',
    gender: 'female',
    speed: 'normal',
    volume: 1,
    updatedAt: new Date().toISOString(),
  };
}

export function getStoredVoicePreferences(
  preferKannadaFallback = false
): StudentVoicePreferences {
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(VOICE_PREFS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StudentVoicePreferences>;
        return {
          language: parsed.language === 'kn' || parsed.language === 'en' ? parsed.language : preferKannadaFallback ? 'kn' : 'en',
          gender: parsed.gender === 'male' || parsed.gender === 'female' ? parsed.gender : 'female',
          speed: parsed.speed === 'slow' || parsed.speed === 'normal' ? parsed.speed : 'normal',
          volume:
            typeof parsed.volume === 'number' && !Number.isNaN(parsed.volume)
              ? Math.max(0.1, Math.min(1, parsed.volume))
              : 1,
          selectedVoiceId:
            typeof parsed.selectedVoiceId === 'string' ? parsed.selectedVoiceId : undefined,
          updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
        };
      }
    } catch {
      // Ignore malformed JSON
    }
  }
  return getDefaultVoicePreferences(preferKannadaFallback);
}

export function setStoredVoicePreferences(prefs: StudentVoicePreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(VOICE_PREFS_STORAGE_KEY, JSON.stringify(prefs));
    window.dispatchEvent(new CustomEvent(VOICE_PREFS_EVENT, { detail: prefs }));
  } catch {
    // Ignore storage quota issues
  }
}

export function subscribeVoicePreferences(
  callback: (prefs: StudentVoicePreferences) => void
): () => void {
  if (typeof window === 'undefined') return () => undefined;
  const handler = (ev: Event) => {
    const custom = ev as CustomEvent<StudentVoicePreferences>;
    if (custom.detail) {
      callback(custom.detail);
    }
  };
  window.addEventListener(VOICE_PREFS_EVENT, handler);
  return () => window.removeEventListener(VOICE_PREFS_EVENT, handler);
}

function buildVoiceSlots(voices: DiscoveredVoiceOption[]): Record<CommonVoiceSlotId, VoiceSlotInfo> {
  const findVerified = (langPrefix: 'kn' | 'en-in', gender: VoiceSlotGender): DiscoveredVoiceOption | null =>
    voices.find(
      (v) =>
        v.provider === 'server_neural' &&
        v.lang.toLowerCase().startsWith(langPrefix) &&
        v.verifiedGender === gender
    ) ||
    voices.find(
      (v) =>
        v.provider === 'browser_speech' &&
        v.lang.toLowerCase().startsWith(langPrefix) &&
        v.verifiedGender === gender
    ) ||
    null;

  const knFemale = findVerified('kn', 'female');
  const knMale = findVerified('kn', 'male');
  const enFemale = findVerified('en-in', 'female');
  const enMale = findVerified('en-in', 'male');

  const describe = (voice: DiscoveredVoiceOption | null, langLabel: string, langLabelKn: string) => {
    if (!voice) {
      return {
        available: false,
        sourceLabel: `${langLabel} unavailable on this device/server`,
        sourceLabelKn: `${langLabelKn} ಈ ಸಾಧನ/ಸರ್ವರ್‌ನಲ್ಲಿ ಲಭ್ಯವಿಲ್ಲ`,
      };
    }
    if (voice.provider === 'server_neural') {
      return {
        available: true,
        sourceLabel: `Server Neural (${voice.lang})`,
        sourceLabelKn: `ಸರ್ವರ್ ನ್ಯೂರಲ್ ಧ್ವನಿ (${voice.lang})`,
      };
    }
    return {
      available: true,
      sourceLabel: `Device Voice (${voice.lang})`,
      sourceLabelKn: `ಸಾಧನದ ಧ್ವನಿ (${voice.lang})`,
    };
  };

  return {
    'kn-female': {
      slotId: 'kn-female',
      language: 'kn',
      gender: 'female',
      languageLabel: 'Kannada',
      languageLabelKn: 'ಕನ್ನಡ',
      genderLabel: 'Female Voice',
      genderLabelKn: 'ಮಹಿಳಾ ಧ್ವನಿ',
      voice: knFemale,
      ...describe(knFemale, 'Kannada Female Voice', 'ಕನ್ನಡ ಮಹಿಳಾ ಧ್ವನಿ'),
    },
    'kn-male': {
      slotId: 'kn-male',
      language: 'kn',
      gender: 'male',
      languageLabel: 'Kannada',
      languageLabelKn: 'ಕನ್ನಡ',
      genderLabel: 'Male Voice',
      genderLabelKn: 'ಪುರುಷ ಧ್ವನಿ',
      voice: knMale,
      ...describe(knMale, 'Kannada Male Voice', 'ಕನ್ನಡ ಪುರುಷ ಧ್ವನಿ'),
    },
    'en-female': {
      slotId: 'en-female',
      language: 'en',
      gender: 'female',
      languageLabel: 'Indian English',
      languageLabelKn: 'ಭಾರತೀಯ ಇಂಗ್ಲಿಷ್',
      genderLabel: 'Female Voice',
      genderLabelKn: 'ಮಹಿಳಾ ಧ್ವನಿ',
      voice: enFemale,
      ...describe(enFemale, 'Indian English Female Voice', 'ಭಾರತೀಯ ಇಂಗ್ಲಿಷ್ ಮಹಿಳಾ ಧ್ವನಿ'),
    },
    'en-male': {
      slotId: 'en-male',
      language: 'en',
      gender: 'male',
      languageLabel: 'Indian English',
      languageLabelKn: 'ಭಾರತೀಯ ಇಂಗ್ಲಿಷ್',
      genderLabel: 'Male Voice',
      genderLabelKn: 'ಪುರುಷ ಧ್ವನಿ',
      voice: enMale,
      ...describe(enMale, 'Indian English Male Voice', 'ಭಾರತೀಯ ಇಂಗ್ಲಿಷ್ ಪುರುಷ ಧ್ವನಿ'),
    },
  };
}

export async function discoverAvailableVoices(forceRefresh = false): Promise<VoiceServiceStatus> {
  if (cachedStatus && !forceRefresh && cachedStatus.serverTtsConfigured && cachedStatus.voices.length > 0) {
    return cachedStatus;
  }

  const voices: DiscoveredVoiceOption[] = [];
  let serverTtsConfigured = false;
  let serverProviderName = 'Not Configured';

  try {
    const resp = await fetch('/api/tts/status');
    if (resp.ok) {
      const data = (await resp.json()) as {
        configured: boolean;
        provider: string;
        voices: Array<{
          id: string;
          label: string;
          lang: string;
          gender: 'male' | 'female';
          prebuiltVoiceName: string;
        }>;
      };
      serverTtsConfigured = Boolean(data.configured);
      serverProviderName = data.provider || 'Built-in Neural Voice';
      if (serverTtsConfigured && Array.isArray(data.voices)) {
        for (const v of data.voices) {
          voices.push({
            id: v.id,
            label: v.label,
            lang: v.lang,
            provider: 'server_neural',
            prebuiltVoiceName: v.prebuiltVoiceName,
            verifiedGender: v.gender,
            verifiedIndian: v.lang.toLowerCase().includes('-in'),
          });
        }
      }
    }
  } catch {
    // Fall back honestly to browser voices only
  }

  const browserSpeechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  if (browserSpeechSupported) {
    const loadBrowserVoices = (): SpeechSynthesisVoice[] =>
      window.speechSynthesis.getVoices();

    let browserVoices = loadBrowserVoices();
    if (browserVoices.length === 0) {
      await new Promise<void>((resolve) => {
        const timer = window.setTimeout(resolve, 450);
        window.speechSynthesis.onvoiceschanged = () => {
          window.clearTimeout(timer);
          resolve();
        };
      });
      browserVoices = loadBrowserVoices();
    }

    // STRICT: Only include genuine Kannada (kn*) and Indian English (en-IN / en_IN) browser voices.
    // NEVER include American, British, Australian, or any other non-Indian English speakers.
    const relevant = browserVoices.filter((v) => {
      return isKannadaLang(v.lang) || isIndianEnglishLang(v.lang);
    });

    const sorted = relevant.sort((a, b) => {
      const score = (v: SpeechSynthesisVoice) => {
        if (isKannadaLang(v.lang)) return 0;
        if (isIndianEnglishLang(v.lang)) return 1;
        return 2;
      };
      return score(a) - score(b);
    });

    for (const bv of sorted.slice(0, 16)) {
      const isIndian = isIndianEnglishLang(bv.lang) || isKannadaLang(bv.lang);
      const verifiedGender = detectVerifiedGenderFromName(bv.name);
      voices.push({
        id: `browser:${bv.voiceURI}`,
        label: `${bv.name} (${bv.lang})`,
        lang: isIndianEnglishLang(bv.lang) ? 'en-IN' : bv.lang,
        provider: 'browser_speech',
        browserVoiceURI: bv.voiceURI,
        verifiedGender,
        verifiedIndian: isIndian,
      });
    }
  }

  const slots = buildVoiceSlots(voices);
  cachedStatus = {
    serverTtsConfigured,
    serverProviderName,
    browserSpeechSupported,
    voices,
    slots,
  };
  return cachedStatus;
}

export function resolvePreferredVoiceForSlot(
  status: VoiceServiceStatus | null,
  language: VoiceSlotLanguage,
  gender: VoiceSlotGender,
  explicitVoiceId?: string
): {
  voice: DiscoveredVoiceOption | null;
  exactSlotAvailable: boolean;
  honestNote: string;
  honestNoteKn: string;
} {
  if (!status) {
    return {
      voice: null,
      exactSlotAvailable: false,
      honestNote: 'Checking available device and server voices...',
      honestNoteKn: 'ಲಭ್ಯವಿರುವ ಧ್ವನಿಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...',
    };
  }

  const slot = status.slots[buildSlotId(language, gender)];
  if (explicitVoiceId) {
    const manual = status.voices.find((v) => v.id === explicitVoiceId && isStrictIndianVoice(v));
    if (manual) {
      const matchesRequested =
        (language === 'kn' ? isKannadaLang(manual.lang) : isIndianEnglishLang(manual.lang)) &&
        manual.verifiedGender === gender;
      if (matchesRequested) {
        return {
          voice: manual,
          exactSlotAvailable: true,
          honestNote: `${slot.languageLabel} ${slot.genderLabel} (${slot.sourceLabel})`,
          honestNoteKn: `${slot.languageLabelKn} ${slot.genderLabelKn} (${slot.sourceLabelKn})`,
        };
      }
    }
  }

  if (slot.available && slot.voice) {
    return {
      voice: slot.voice,
      exactSlotAvailable: true,
      honestNote: `${slot.languageLabel} ${slot.genderLabel} — ${slot.sourceLabel}`,
      honestNoteKn: `${slot.languageLabelKn} ${slot.genderLabelKn} — ${slot.sourceLabelKn}`,
    };
  }

  // Honest fallback lookup WITHOUT relabeling it as the missing gender/accent
  const oppositeGender: VoiceSlotGender = gender === 'female' ? 'male' : 'female';
  const oppositeSlot = status.slots[buildSlotId(language, oppositeGender)];
  if (oppositeSlot.available && oppositeSlot.voice) {
    return {
      voice: null,
      exactSlotAvailable: false,
      honestNote: `${slot.languageLabel} ${slot.genderLabel} is unavailable on this device/server. Switch to ${oppositeSlot.genderLabel} if you want ${slot.languageLabel}.`,
      honestNoteKn: `${slot.languageLabelKn} ${slot.genderLabelKn} ಈ ಸಾಧನ/ಸರ್ವರ್‌ನಲ್ಲಿ ಲಭ್ಯವಿಲ್ಲ. ಲಭ್ಯವಿರುವ ${oppositeSlot.genderLabelKn} ಆಯ್ಕೆಮಾಡಿ.`,
    };
  }

  const ungenderedLangMatch = status.voices.find((v) =>
    language === 'kn' ? isKannadaLang(v.lang) : isIndianEnglishLang(v.lang)
  );
  if (ungenderedLangMatch) {
    return {
      voice: ungenderedLangMatch,
      exactSlotAvailable: false,
      honestNote: `${slot.genderLabel} is not explicitly labeled; using device ${slot.languageLabel} voice: ${ungenderedLangMatch.label}`,
      honestNoteKn: `ನಿರ್ದಿಷ್ಟ ${slot.genderLabelKn} ಗುರುತು ಲಭ್ಯವಿಲ್ಲ; ಸಾಧನದ ${slot.languageLabelKn} ಧ್ವನಿ ಬಳಸಲಾಗುತ್ತಿದೆ: ${ungenderedLangMatch.label}`,
    };
  }

  return {
    voice: null,
    exactSlotAvailable: false,
    honestNote:
      language === 'kn'
        ? 'No Kannada voice is currently installed on this browser or configured on the TTS server.'
        : 'No Indian English (en-IN) voice is currently installed on this browser or configured on the TTS server.',
    honestNoteKn:
      language === 'kn'
        ? 'ಈ ಬ್ರೌಸರ್ ಅಥವಾ ಸರ್ವರ್‌ನಲ್ಲಿ ಕನ್ನಡ ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ.'
        : 'ಈ ಬ್ರೌಸರ್ ಅಥವಾ ಸರ್ವರ್‌ನಲ್ಲಿ ಭಾರತೀಯ ಇಂಗ್ಲಿಷ್ (en-IN) ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ.',
  };
}

let playbackSessionCounter = 0;

export function setCurrentVoiceVolume(volume: number): void {
  const clamped = Math.max(0.1, Math.min(1, volume));
  if (currentAudioEl) {
    currentAudioEl.volume = clamped;
  }
}

export function stopAllVoicePlayback(): void {
  playbackSessionCounter += 1;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  if (currentAudioEl) {
    currentAudioEl.onended = null;
    currentAudioEl.onerror = null;
    currentAudioEl.pause();
    currentAudioEl.currentTime = 0;
    currentAudioEl = null;
  }
  if (currentAudioUrl) {
    URL.revokeObjectURL(currentAudioUrl);
    currentAudioUrl = null;
  }
}

export function pauseVoicePlayback(): void {
  if (currentAudioEl && !currentAudioEl.paused) {
    currentAudioEl.pause();
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.speaking) {
    window.speechSynthesis.pause();
  }
}

export function resumeVoicePlayback(): void {
  if (currentAudioEl && currentAudioEl.paused) {
    void currentAudioEl.play();
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
  }
}

export async function speakTextWithVoice(params: {
  text: string;
  voice: DiscoveredVoiceOption | null;
  speed: 'slow' | 'normal';
  volume?: number;
  mode?: 'speech' | 'poem';
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (msg: string) => void;
  onWordBoundary?: (charIndex: number, charLength: number) => void;
}): Promise<void> {
  const cleanText = params.text.trim();
  if (!cleanText) return;

  const volume = Math.max(0.1, Math.min(1, params.volume ?? 1));
  const mode = params.mode === 'poem' ? 'poem' : 'speech';
  stopAllVoicePlayback();
  const mySession = playbackSessionCounter;

  if (!params.voice) {
    params.onError?.('Selected voice is unavailable on this browser or server.');
    return;
  }

  if (params.voice.provider === 'server_neural') {
    const safeLang = isKannadaLang(params.voice.lang)
      ? 'kn-IN'
      : params.voice.lang.toLowerCase().startsWith('hi')
        ? 'hi-IN'
        : 'en-IN';
    const cooldownKey = 'smartlearn_tts_cooldown_until_v1';
    let cooldownUntil = 0;
    try {
      cooldownUntil = Number(window.sessionStorage.getItem(cooldownKey) || '0');
    } catch {
      cooldownUntil = 0;
    }
    const serverCoolingDown = cooldownUntil > Date.now();
    if (!serverCoolingDown) {
      try {
        params.onStart?.();
        const resp = await fetch('/api/tts/speak', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: cleanText.slice(0, 1200),
            lang: safeLang,
            voiceName: params.voice.prebuiltVoiceName || 'Kore',
            speed: 'normal',
            mode,
            cacheOnly: false,
          }),
        });
        if (mySession !== playbackSessionCounter) {
          return;
        }
        const contentType = (resp.headers.get('content-type') || '').toLowerCase();
        if (resp.status === 429 || contentType.includes('application/json')) {
          const data = (await resp.json().catch(() => ({}))) as {
            fallbackToDevice?: boolean;
            retryAfterSeconds?: number;
            error?: string;
            message?: string;
          };
          const retrySec = Math.max(60, Number(data.retryAfterSeconds || 1800));
          try {
            window.sessionStorage.setItem(cooldownKey, String(Date.now() + retrySec * 1000));
          } catch {
            // ignore storage errors
          }
          throw new Error(data.message || data.error || 'AI voice daily limit reached. Using device voice.');
        }
        if (!resp.ok) {
          const err = await resp.json().catch(() => ({}));
          throw new Error((err as { error?: string }).error || 'Server voice playback failed.');
        }
        const blob = await resp.blob();
        if (mySession !== playbackSessionCounter) {
          return;
        }
        const url = URL.createObjectURL(blob);
        currentAudioUrl = url;
        const audio = new Audio(url);
        const audioAny = audio as HTMLAudioElement & {
          preservesPitch?: boolean;
          webkitPreservesPitch?: boolean;
        };
        if (typeof audioAny.preservesPitch === 'boolean') audioAny.preservesPitch = true;
        if (typeof audioAny.webkitPreservesPitch === 'boolean') audioAny.webkitPreservesPitch = true;
        audio.playbackRate = params.speed === 'slow' ? 0.84 : 1.0;
        audio.volume = volume;
        currentAudioEl = audio;
        audio.onended = () => {
          if (mySession === playbackSessionCounter) {
            params.onEnd?.();
          }
        };
        audio.onerror = () => {
          if (mySession === playbackSessionCounter) {
            params.onError?.('Audio playback failed on this browser.');
            params.onEnd?.();
          }
        };
        await audio.play();
        return;
      } catch (err) {
        if (mySession !== playbackSessionCounter) return;
        // Fall through to consistent Indian browser voice below
        void err;
      }
    }
    if (mySession === playbackSessionCounter) {
      // Only fall back to a STRICTLY verified Indian English (en-IN) or Kannada (kn-IN) browser voice
      const fallbackPool =
        typeof window !== 'undefined' && 'speechSynthesis' in window
          ? window.speechSynthesis
              .getVoices()
              .filter((bv) => isStrictIndianBrowserVoice(bv, safeLang))
          : [];
      const targetGender = params.voice?.verifiedGender;
      const scoreFallback = (bv: SpeechSynthesisVoice): number => {
        const n = bv.name.toLowerCase();
        let s = 0;
        if (n.includes('natural') || n.includes('online') || n.includes('neural')) s += 4;
        if (n.includes('neerja') || n.includes('prabhat') || n.includes('veena') || n.includes('rishi') || n.includes('heera') || n.includes('aditi')) s += 3;
        if (targetGender && detectVerifiedGenderFromName(bv.name) === targetGender) s += 5;
        return s;
      };
      const fallbackBrowserVoice =
        fallbackPool.length > 0
          ? [...fallbackPool].sort((a, b) => scoreFallback(b) - scoreFallback(a))[0]
          : undefined;
      if (fallbackBrowserVoice) {
        const utter = new SpeechSynthesisUtterance(cleanText);
        utter.lang = isKannadaLang(fallbackBrowserVoice.lang) ? 'kn-IN' : 'en-IN';
        utter.voice = fallbackBrowserVoice;
        utter.rate = params.speed === 'slow' ? 0.78 : 0.90;
        utter.pitch = mode === 'poem' ? 1.04 : 1.0;
        utter.volume = volume;
        utter.onstart = () => {
          if (mySession === playbackSessionCounter) params.onStart?.();
        };
        utter.onend = () => {
          if (mySession === playbackSessionCounter) params.onEnd?.();
        };
        utter.onerror = () => {
          if (mySession === playbackSessionCounter) {
            params.onError?.('Indian voice playback could not start.');
            params.onEnd?.();
          }
        };
        window.speechSynthesis.speak(utter);
        return;
      }
      params.onError?.('Unable to play Indian neural voice right now.');
      params.onEnd?.();
    }
    return;
  }

  // Genuine Browser Web Speech API playback — STRICTLY Indian English (en-IN) or Kannada (kn-IN) ONLY.
  // NEVER speak with a default US/UK/foreign browser voice.
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    params.onError?.('Indian voice playback is not supported on this browser.');
    return;
  }

  const matching = window.speechSynthesis
    .getVoices()
    .find((v) => v.voiceURI === params.voice?.browserVoiceURI);
  if (!isStrictIndianBrowserVoice(matching, params.voice.lang)) {
    params.onError?.('Only Indian English (en-IN) and Kannada voices are allowed. No Indian voice is installed on this device.');
    params.onEnd?.();
    return;
  }

  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = isKannadaLang(matching!.lang) ? 'kn-IN' : 'en-IN';
  utterance.voice = matching!;
  utterance.rate = params.speed === 'slow' ? 0.72 : 0.96;
  utterance.pitch = mode === 'poem' ? 1.08 : 1.0;
  utterance.volume = volume;
  utterance.onstart = () => {
    if (mySession === playbackSessionCounter) params.onStart?.();
  };
  utterance.onboundary = (event) => {
    if (mySession === playbackSessionCounter && typeof event.charIndex === 'number') {
      params.onWordBoundary?.(event.charIndex, event.charLength || 0);
    }
  };
  utterance.onend = () => {
    if (mySession === playbackSessionCounter) params.onEnd?.();
  };
  utterance.onerror = () => {
    if (mySession === playbackSessionCounter) {
      params.onError?.('Indian browser voice playback could not start.');
      params.onEnd?.();
    }
  };
  window.speechSynthesis.speak(utterance);
}

/**
 * Universal strict Indian-voice helper used across word chips, spelling, oral examples,
 * and buttons. Always prefers Server Neural Indian English (en-IN) or Kannada (kn-IN)
 * male/female voice, and only falls back to a verified en-IN/kn-IN browser voice.
 * NEVER uses non-Indian (US/UK/AU) speakers.
 */
export async function speakStrictIndianText(params: {
  text: string;
  language?: VoiceSlotLanguage;
  gender?: VoiceSlotGender;
  speed?: 'slow' | 'normal';
  volume?: number;
  mode?: 'speech' | 'poem';
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (msg: string) => void;
}): Promise<void> {
  const clean = params.text.trim();
  if (!clean) {
    params.onEnd?.();
    return;
  }
  const hasKn = /[\u0C80-\u0CFF]/.test(clean);
  const lang: VoiceSlotLanguage = params.language || (hasKn ? 'kn' : 'en');
  const prefs = getStoredVoicePreferences(lang === 'kn');
  const gender: VoiceSlotGender = params.gender || prefs.gender || 'female';

  const status = await discoverAvailableVoices();
  const resolved = resolvePreferredVoiceForSlot(status, lang, gender, prefs.selectedVoiceId);
  const voice =
    resolved.voice ||
    status.voices.find((v) =>
      lang === 'kn' ? isKannadaLang(v.lang) : isIndianEnglishLang(v.lang)
    ) ||
    null;

  if (!voice) {
    params.onError?.(
      lang === 'kn'
        ? 'No Kannada voice is available right now.'
        : 'Only Indian English (en-IN) male/female voices are allowed, and none is available right now.'
    );
    params.onEnd?.();
    return;
  }

  await speakTextWithVoice({
    text: clean,
    voice,
    speed: params.speed || prefs.speed || 'slow',
    volume: params.volume ?? prefs.volume ?? 1,
    mode: params.mode,
    onStart: params.onStart,
    onEnd: params.onEnd,
    onError: params.onError,
  });
}

export function splitIntoSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?।])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}
