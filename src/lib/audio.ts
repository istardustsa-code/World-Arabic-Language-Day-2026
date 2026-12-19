export type ArabicSpeechStyle = 'verse' | 'poem' | 'word' | 'letter';
export type ArabicVoiceName = 'Kore' | 'Charon';

export interface SpeakOptions {
  style?: ArabicSpeechStyle;
  voice?: ArabicVoiceName;
  onLoading?: (loading: boolean) => void;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
}

const clientAudioCache = new Map<string, string>();
let activeAudio: HTMLAudioElement | null = null;
let activeAbort: AbortController | null = null;
let activeSessionId = 0;

function base64ToObjectUrl(base64: string, mimeType: string): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return URL.createObjectURL(blob);
}

export function stopArabicSpeech(): void {
  activeSessionId += 1;
  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
  }
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // Ignore audio pause errors
    }
    activeAudio = null;
  }
}

/**
 * Generates and plays fluent, clear Modern Standard Arabic (فصحى) audio
 * via the server-side /api/tts endpoint, with in-memory WAV caching.
 */
export async function speakArabic(
  text: string,
  options: SpeakOptions = {}
): Promise<boolean> {
  const cleaned = text.trim();
  if (!cleaned) return false;

  const {
    style = 'word',
    voice = 'Charon',
    onLoading,
    onStart,
    onEnd,
    onError,
  } = options;

  stopArabicSpeech();
  const sessionId = activeSessionId;
  const cacheKey = `${voice}|${style}|${cleaned}`;

  try {
    let audioUrl = clientAudioCache.get(cacheKey);

    if (!audioUrl) {
      onLoading?.(true);
      const controller = new AbortController();
      activeAbort = controller;

      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: cleaned, style, voice }),
        signal: controller.signal,
      });

      if (sessionId !== activeSessionId) {
        onLoading?.(false);
        return false;
      }

      const payload = (await response.json().catch(() => ({}))) as {
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      };

      onLoading?.(false);
      activeAbort = null;

      if (!response.ok || !payload.audioBase64) {
        onError?.(payload.error || 'تعذّر توليد الإلقاء الصوتي الفصيح حالياً.');
        onEnd?.();
        return false;
      }

      audioUrl = base64ToObjectUrl(payload.audioBase64, payload.mimeType || 'audio/wav');
      clientAudioCache.set(cacheKey, audioUrl);
    }

    if (sessionId !== activeSessionId) {
      onEnd?.();
      return false;
    }

    const audio = new Audio(audioUrl);
    activeAudio = audio;

    audio.onplay = () => {
      if (sessionId === activeSessionId) onStart?.();
    };
    audio.onended = () => {
      if (sessionId === activeSessionId) {
        activeAudio = null;
        onEnd?.();
      }
    };
    audio.onerror = () => {
      if (sessionId === activeSessionId) {
        activeAudio = null;
        onEnd?.();
        onError?.('تعذّر تشغيل الملف الصوتي في المتصفح.');
      }
    };

    await audio.play();
    return true;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return false;
    }
    if (sessionId === activeSessionId) {
      onLoading?.(false);
      onEnd?.();
      onError?.('تعذّر الاتصال بخدمة الإلقاء الصوتي الفصيح.');
    }
    return false;
  }
}
