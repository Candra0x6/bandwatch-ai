'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  VoiceExplainResponseSchema,
  type AuditVerdictResult,
  type SampleCaseId,
  type VoiceLanguage,
} from '@/contracts';
import { SAMPLE_CASES } from '@/lib/domain';

export type VoicePlayerStatus =
  | 'idle'
  | 'loading'
  | 'playing'
  | 'paused'
  | 'needs_tap'
  | 'transcript_only'
  | 'error';

export interface VoiceLanguageOption {
  readonly code: VoiceLanguage;
  readonly label: string;
  readonly htmlLang: string;
}

export const VOICE_LANGUAGE_OPTIONS: readonly VoiceLanguageOption[] = [
  { code: 'en', label: 'English', htmlLang: 'en-NG' },
  { code: 'pcm', label: 'Pidgin', htmlLang: 'pcm' },
  { code: 'yo', label: 'Yorùbá', htmlLang: 'yo' },
  { code: 'ha', label: 'Hausa', htmlLang: 'ha' },
  { code: 'ig', label: 'Igbo', htmlLang: 'ig' },
] as const;

interface CachedVoiceEntry {
  readonly mode: 'audio_url' | 'audio_base64' | 'transcript_only';
  readonly src: string | null;
  readonly isObjectUrl: boolean;
  readonly transcript: string;
  readonly provider: string;
}

function decodeBase64ToObjectUrl(base64: string, mimeType: string): string {
  const binaryString = window.atob(base64);
  const length = binaryString.length;
  const bytes = new Uint8Array(length);
  for (let i = 0; i < length; i += 1) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return URL.createObjectURL(blob);
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '0:00';
  }
  const totalSeconds = Math.floor(seconds);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export interface UseVoicePlayerOptions {
  readonly verdict: AuditVerdictResult;
  readonly sampleCaseId: SampleCaseId | null;
  readonly overridesApplied: boolean;
}

export interface UseVoicePlayerReturn {
  readonly audioRef: React.RefObject<HTMLAudioElement | null>;
  readonly language: VoiceLanguage;
  readonly activeOption: VoiceLanguageOption;
  readonly status: VoicePlayerStatus;
  readonly transcript: string;
  readonly isTranscriptOpen: boolean;
  readonly currentTime: number;
  readonly duration: number;
  readonly noticeMessage: string | null;
  readonly isSpeakingBrowserTts: boolean;
  readonly canUseBrowserEnglishTts: boolean;
  readonly selectLanguage: (lang: VoiceLanguage) => void;
  readonly togglePlay: () => Promise<void>;
  readonly retryAudio: () => Promise<void>;
  readonly seekTo: (seconds: number) => void;
  readonly setTranscriptOpen: (open: boolean) => void;
  readonly toggleBrowserEnglishSpeech: () => void;
}

function subscribeNoop(): () => void {
  return () => {};
}

function hasSpeechSynthesis(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function getServerSpeechSynthesis(): boolean {
  return false;
}

export function useVoicePlayer({
  verdict,
  sampleCaseId,
  overridesApplied,
}: UseVoicePlayerOptions): UseVoicePlayerReturn {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cacheRef = useRef<Map<VoiceLanguage, CachedVoiceEntry>>(new Map());
  const requestIdRef = useRef(0);

  const [language, setLanguage] = useState<VoiceLanguage>('en');
  const [status, setStatus] = useState<VoicePlayerStatus>('idle');
  const [transcript, setTranscript] = useState<string>(() => {
    if (sampleCaseId && !overridesApplied) {
      return SAMPLE_CASES[sampleCaseId].transcripts.en;
    }
    return verdict.plainLanguageSummary;
  });
  const [isTranscriptOpen, setIsTranscriptOpen] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);
  const [isSpeakingBrowserTts, setIsSpeakingBrowserTts] = useState<boolean>(false);
  const canUseBrowserEnglishTts = useSyncExternalStore(
    subscribeNoop,
    hasSpeechSynthesis,
    getServerSpeechSynthesis,
  );

  const activeOption =
    VOICE_LANGUAGE_OPTIONS.find((item) => item.code === language) ?? VOICE_LANGUAGE_OPTIONS[0];

  const stopBrowserSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeakingBrowserTts(false);
  }, []);

  const revokeAllObjectUrls = useCallback(() => {
    for (const entry of cacheRef.current.values()) {
      if (entry.isObjectUrl && entry.src) {
        URL.revokeObjectURL(entry.src);
      }
    }
    cacheRef.current.clear();
  }, []);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      revokeAllObjectUrls();
    };
  }, [revokeAllObjectUrls]);

  const attachAndPlay = useCallback(async (src: string, reqId: number) => {
    const audio = audioRef.current;
    if (!audio || reqId !== requestIdRef.current) {
      return;
    }
    if (audio.src !== src && !audio.src.endsWith(src)) {
      audio.src = src;
    }
    try {
      await audio.play();
      if (reqId === requestIdRef.current) {
        setStatus('playing');
        setNoticeMessage(null);
      }
    } catch (error) {
      if (reqId !== requestIdRef.current) {
        return;
      }
      if (error instanceof DOMException && error.name === 'NotAllowedError') {
        setStatus('needs_tap');
        setNoticeMessage('Audio is ready. Tap Play again to start playback on this browser.');
      } else {
        setStatus('transcript_only');
        setIsTranscriptOpen(true);
        setNoticeMessage(
          'Audio playback could not start on this device — read the summary below or tap Retry audio.',
        );
      }
    }
  }, []);

  const fetchAndPlayLanguage = useCallback(
    async (targetLang: VoiceLanguage, forceRefresh: boolean) => {
      stopBrowserSpeech();
      const reqId = requestIdRef.current + 1;
      requestIdRef.current = reqId;
      const audio = audioRef.current;

      const existing = !forceRefresh ? cacheRef.current.get(targetLang) : undefined;
      if (existing) {
        setTranscript(existing.transcript);
        if (existing.mode === 'transcript_only' || !existing.src) {
          setStatus('transcript_only');
          setIsTranscriptOpen(true);
          setNoticeMessage(
            `Audio temporarily unavailable — read the ${
              VOICE_LANGUAGE_OPTIONS.find((o) => o.code === targetLang)?.label ?? 'localized'
            } summary below.`,
          );
          return;
        }
        await attachAndPlay(existing.src, reqId);
        return;
      }

      if (audio) {
        audio.pause();
        audio.load();
      }

      setStatus('loading');
      setNoticeMessage(null);

      const fallbackSampleTranscript =
        sampleCaseId && !overridesApplied
          ? SAMPLE_CASES[sampleCaseId].transcripts[targetLang]
          : verdict.plainLanguageSummary;

      try {
        const response = await fetch('/api/voice', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            language: targetLang,
            sampleCaseId,
            overridesApplied,
            verdict,
          }),
        });

        if (reqId !== requestIdRef.current) {
          return;
        }

        if (!response.ok) {
          throw new Error(`Voice service returned status ${response.status}`);
        }

        const rawJson: unknown = await response.json();
        const parsed = VoiceExplainResponseSchema.safeParse(rawJson);
        if (!parsed.success) {
          throw new Error('Voice service returned an unexpected payload');
        }

        const payload = parsed.data.data;
        setTranscript(payload.transcript);

        if (payload.mode === 'audio_url' && payload.audioUrl) {
          const entry: CachedVoiceEntry = {
            mode: 'audio_url',
            src: payload.audioUrl,
            isObjectUrl: false,
            transcript: payload.transcript,
            provider: payload.provider,
          };
          cacheRef.current.set(targetLang, entry);
          await attachAndPlay(payload.audioUrl, reqId);
          return;
        }

        if (payload.mode === 'audio_base64' && payload.audioBase64) {
          const objectUrl = decodeBase64ToObjectUrl(payload.audioBase64, payload.mimeType);
          const entry: CachedVoiceEntry = {
            mode: 'audio_base64',
            src: objectUrl,
            isObjectUrl: true,
            transcript: payload.transcript,
            provider: payload.provider,
          };
          cacheRef.current.set(targetLang, entry);
          await attachAndPlay(objectUrl, reqId);
          return;
        }

        cacheRef.current.set(targetLang, {
          mode: 'transcript_only',
          src: null,
          isObjectUrl: false,
          transcript: payload.transcript,
          provider: payload.provider,
        });
        setStatus('transcript_only');
        setIsTranscriptOpen(true);
        const langLabel =
          VOICE_LANGUAGE_OPTIONS.find((o) => o.code === targetLang)?.label ?? 'localized';
        setNoticeMessage(
          `Audio temporarily unavailable — read the ${langLabel} summary below.`,
        );
      } catch {
        if (reqId !== requestIdRef.current) {
          return;
        }
        setTranscript(fallbackSampleTranscript);
        setStatus('transcript_only');
        setIsTranscriptOpen(true);
        const langLabel =
          VOICE_LANGUAGE_OPTIONS.find((o) => o.code === targetLang)?.label ?? 'localized';
        setNoticeMessage(
          `Audio temporarily unavailable — read the ${langLabel} summary below.`,
        );
      }
    },
    [attachAndPlay, overridesApplied, sampleCaseId, stopBrowserSpeech, verdict],
  );

  const selectLanguage = useCallback(
    (nextLang: VoiceLanguage) => {
      if (nextLang === language) {
        return;
      }
      stopBrowserSpeech();
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
      }
      setLanguage(nextLang);
      setCurrentTime(0);
      setDuration(0);
      setStatus('idle');
      setNoticeMessage(null);
      const cached = cacheRef.current.get(nextLang);
      if (cached) {
        setTranscript(cached.transcript);
      } else if (sampleCaseId && !overridesApplied) {
        setTranscript(SAMPLE_CASES[sampleCaseId].transcripts[nextLang]);
      } else {
        setTranscript(verdict.plainLanguageSummary);
      }
    },
    [language, overridesApplied, sampleCaseId, stopBrowserSpeech, verdict.plainLanguageSummary],
  );

  const togglePlay = useCallback(async () => {
    const audio = audioRef.current;
    if (status === 'playing' && audio) {
      audio.pause();
      setStatus('paused');
      return;
    }
    if ((status === 'paused' || status === 'needs_tap') && audio && audio.src) {
      try {
        await audio.play();
        setStatus('playing');
        setNoticeMessage(null);
        return;
      } catch {
        await fetchAndPlayLanguage(language, false);
        return;
      }
    }
    await fetchAndPlayLanguage(language, false);
  }, [fetchAndPlayLanguage, language, status]);

  const retryAudio = useCallback(async () => {
    const prev = cacheRef.current.get(language);
    if (prev?.isObjectUrl && prev.src) {
      URL.revokeObjectURL(prev.src);
    }
    cacheRef.current.delete(language);
    await fetchAndPlayLanguage(language, true);
  }, [fetchAndPlayLanguage, language]);

  const seekTo = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(seconds)) {
      return;
    }
    const clamped = Math.max(0, Math.min(audio.duration || 0, seconds));
    audio.currentTime = clamped;
    setCurrentTime(clamped);
  }, []);

  const toggleBrowserEnglishSpeech = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    if (isSpeakingBrowserTts) {
      stopBrowserSpeech();
      return;
    }
    stopBrowserSpeech();
    const utterance = new SpeechSynthesisUtterance(transcript);
    utterance.lang = 'en-NG';
    utterance.rate = 0.98;
    utterance.onend = () => setIsSpeakingBrowserTts(false);
    utterance.onerror = () => setIsSpeakingBrowserTts(false);
    setIsSpeakingBrowserTts(true);
    window.speechSynthesis.speak(utterance);
  }, [isSpeakingBrowserTts, stopBrowserSpeech, transcript]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }
    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onLoadedMetadata = () => setDuration(audio.duration);
    const onEnded = () => {
      setStatus('paused');
      setCurrentTime(audio.duration || 0);
    };
    const onError = () => {
      setStatus('transcript_only');
      setIsTranscriptOpen(true);
      setNoticeMessage(
        'Audio clip could not be decoded — read the full summary below or tap Retry audio.',
      );
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
    };
  }, []);

  return {
    audioRef,
    language,
    activeOption,
    status,
    transcript,
    isTranscriptOpen,
    currentTime,
    duration,
    noticeMessage,
    isSpeakingBrowserTts,
    canUseBrowserEnglishTts,
    selectLanguage,
    togglePlay,
    retryAudio,
    seekTo,
    setTranscriptOpen: setIsTranscriptOpen,
    toggleBrowserEnglishSpeech,
  };
}
