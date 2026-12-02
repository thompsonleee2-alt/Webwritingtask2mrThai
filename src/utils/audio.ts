// Web Speech API Pronunciation (en-GB / en-US) with Natural/Neural Voice Priority,
// rate = 0.85, pitch = 1.0, active speaking tracking & Web Audio Synth Feedback

export type SpeechAccent = 'en-GB' | 'en-US';

export interface ActiveSpeechState {
  key: string | null;
  accent: SpeechAccent | null;
}

let cachedVoices: SpeechSynthesisVoice[] = [];
let activeSpeech: ActiveSpeechState = { key: null, accent: null };
let activeFallbackTimer: number | null = null;
const speechListeners = new Set<(state: ActiveSpeechState) => void>();

function notifySpeechListeners(): void {
  speechListeners.forEach((listener) => listener(activeSpeech));
}

function setActiveSpeech(next: ActiveSpeechState): void {
  activeSpeech = next;
  notifySpeechListeners();
}

export function subscribeSpeakingState(
  listener: (state: ActiveSpeechState) => void
): () => void {
  speechListeners.add(listener);
  listener(activeSpeech);
  return () => {
    speechListeners.delete(listener);
  };
}

function loadVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    cachedVoices = voices;
  }
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  const handleVoicesChanged = () => {
    loadVoices();
  };
  if (typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', handleVoicesChanged);
  } else {
    window.speechSynthesis.onvoiceschanged = handleVoicesChanged;
  }
}

export function pickBestVoice(
  voices: SpeechSynthesisVoice[],
  accent: SpeechAccent
): SpeechSynthesisVoice | undefined {
  const normalizedTarget = accent.toLowerCase();
  const accentVoices = voices.filter(
    (v) => v.lang.replace('_', '-').toLowerCase() === normalizedTarget
  );
  const langPrefixVoices = voices.filter((v) =>
    v.lang.replace('_', '-').toLowerCase().startsWith(normalizedTarget)
  );
  const candidatePool =
    accentVoices.length > 0
      ? accentVoices
      : langPrefixVoices.length > 0
        ? langPrefixVoices
        : voices;

  const exactPriorityNames =
    accent === 'en-GB'
      ? [
          'microsoft libby online (natural)',
          'microsoft sonia online (natural)',
          'google uk english female',
        ]
      : [
          'microsoft ava online (natural)',
          'microsoft andrew online (natural)',
          'google us english',
        ];

  // 1. Exact priority Natural / Google voices requested
  for (const targetName of exactPriorityNames) {
    const matched = candidatePool.find((v) =>
      v.name.toLowerCase().includes(targetName)
    );
    if (matched) return matched;
  }

  // 2. Any voice matching the accent containing "Natural" or "Neural"
  const anyNaturalOrNeural = candidatePool.find((v) =>
    /\b(natural|neural)\b/i.test(v.name)
  );
  if (anyNaturalOrNeural) return anyNaturalOrNeural;

  // 3. Secondary clear English voices
  const secondaryNames =
    accent === 'en-GB'
      ? ['libby', 'sonia', 'ryan', 'google uk english male', 'daniel', 'serena', 'kate', 'martha', 'arthur']
      : ['ava', 'andrew', 'aria', 'jenny', 'guy', 'samantha', 'allison', 'alex', 'aaron'];

  for (const name of secondaryNames) {
    const found = candidatePool.find((v) => v.name.toLowerCase().includes(name));
    if (found) return found;
  }

  if (accentVoices.length > 0) return accentVoices[0];
  if (langPrefixVoices.length > 0) return langPrefixVoices[0];
  return voices.find((v) => v.lang.toLowerCase().startsWith('en'));
}

export function speakEnglish(
  text: string,
  accent: SpeechAccent,
  onStart?: () => void,
  onEnd?: () => void,
  rate = 0.85,
  speechKey?: string
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }

  const synth = window.speechSynthesis;
  synth.cancel();

  if (activeFallbackTimer !== null) {
    window.clearTimeout(activeFallbackTimer);
    activeFallbackTimer = null;
  }

  // Gentle spacing around slashes helps browser TTS enunciate phrases clearly
  const cleanText = text.replace(/\s*\/\s*/g, ', ').trim();
  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = accent;
  utterance.rate = Math.max(0.6, Math.min(1.15, rate));
  utterance.pitch = 1.0;
  utterance.volume = 1.0;

  const voices = loadVoices();
  if (voices.length > 0) {
    const chosen = pickBestVoice(voices, accent);
    if (chosen) {
      utterance.voice = chosen;
    }
  }

  const resolvedKey = speechKey || `${accent}:${cleanText}`;
  let ended = false;

  const finish = () => {
    if (ended) return;
    ended = true;
    if (activeFallbackTimer !== null) {
      window.clearTimeout(activeFallbackTimer);
      activeFallbackTimer = null;
    }
    if (activeSpeech.key === resolvedKey) {
      setActiveSpeech({ key: null, accent: null });
    }
    onEnd?.();
  };

  utterance.onstart = () => {
    setActiveSpeech({ key: resolvedKey, accent });
    onStart?.();
  };
  utterance.onend = finish;
  utterance.onerror = finish;

  // Set active immediately for crisp UI feedback, plus safety cleanup timer
  setActiveSpeech({ key: resolvedKey, accent });
  onStart?.();

  const estimatedMs = Math.max(2500, Math.min(25000, cleanText.length * 140));
  activeFallbackTimer = window.setTimeout(finish, estimatedMs);

  // Brief 35ms yield after cancel() prevents Chrome/Safari clipping the first phoneme
  window.setTimeout(() => {
    try {
      synth.speak(utterance);
    } catch {
      finish();
    }
  }, 35);

  return true;
}

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playSuccessChime(muted = false): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + idx * 0.065);

    gain.gain.setValueAtTime(0.001, now + idx * 0.065);
    gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.065 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.065 + 0.24);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.065);
    osc.stop(now + idx * 0.065 + 0.25);
  });
}

export function playErrorTone(muted = false): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(240, now);
  osc.frequency.exponentialRampToValueAtTime(175, now + 0.22);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.13, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.26);
}

export function playCelebrateFanfare(muted = false): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + idx * 0.085);

    gain.gain.setValueAtTime(0.001, now + idx * 0.085);
    gain.gain.exponentialRampToValueAtTime(0.15, now + idx * 0.085 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.085 + 0.36);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.085);
    osc.stop(now + idx * 0.085 + 0.38);
  });
}
