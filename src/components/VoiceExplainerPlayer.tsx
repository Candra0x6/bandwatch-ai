'use client';

import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Loader2,
  Pause,
  Play,
  RefreshCw,
  Volume2,
} from 'lucide-react';
import type { AuditVerdictResult, SampleCaseId } from '@/contracts';
import {
  VOICE_LANGUAGE_OPTIONS,
  formatAudioTime,
  useVoicePlayer,
} from '@/hooks/useVoicePlayer';
import { cn } from '@/lib/client/cn';
import { ArcheEyebrow, ArcheSquare } from './ArchePrimitives';

export interface VoiceExplainerPlayerProps {
  readonly verdict: AuditVerdictResult;
  readonly sampleCaseId: SampleCaseId | null;
  readonly overridesApplied: boolean;
}

const WAVEFORM_BARS = [
  { id: 0, idle: 'h-2', active: 'h-5' },
  { id: 1, idle: 'h-3.5', active: 'h-7' },
  { id: 2, idle: 'h-2.5', active: 'h-4' },
  { id: 3, idle: 'h-4', active: 'h-7' },
  { id: 4, idle: 'h-2', active: 'h-6' },
  { id: 5, idle: 'h-3', active: 'h-7' },
  { id: 6, idle: 'h-4', active: 'h-5' },
  { id: 7, idle: 'h-2.5', active: 'h-7' },
  { id: 8, idle: 'h-3.5', active: 'h-6' },
  { id: 9, idle: 'h-2', active: 'h-4' },
  { id: 10, idle: 'h-3', active: 'h-6' },
  { id: 11, idle: 'h-2', active: 'h-5' },
] as const;

export function VoiceExplainerPlayer({
  verdict,
  sampleCaseId,
  overridesApplied,
}: VoiceExplainerPlayerProps) {
  const {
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
    setTranscriptOpen,
    toggleBrowserEnglishSpeech,
  } = useVoicePlayer({ verdict, sampleCaseId, overridesApplied });

  const isPlaying = status === 'playing';
  const isLoading = status === 'loading';
  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <section
      aria-labelledby="voice-explainer-heading"
      className="relative space-y-3.5 bg-arche-accent p-4 text-white sm:p-5"
    >
      <ArcheSquare tone="white" className="pointer-events-none" />
      <audio ref={audioRef} playsInline preload="none" className="hidden" />

      <div className="relative flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Volume2 className="h-5 w-5 shrink-0 text-white" strokeWidth={1.75} aria-hidden="true" />
          <h3
            id="voice-explainer-heading"
            className="font-serif text-[1.5rem] leading-[1.08] font-normal text-white"
          >
            Listen to Explanation
          </h3>
        </div>
        <ArcheEyebrow text="5 LANGUAGES" tone="white" />
      </div>

      <div
        role="radiogroup"
        aria-label="Select explanation language"
        className="relative grid grid-cols-3 gap-1.5 sm:grid-cols-5"
      >
        {VOICE_LANGUAGE_OPTIONS.map((option) => {
          const selected = option.code === language;
          return (
            <button
              key={option.code}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => selectLanguage(option.code)}
              className={cn(
                'arche-mono inline-flex min-h-[44px] min-w-[44px] items-center justify-center border px-2 text-xs font-semibold tracking-[0.04em] uppercase transition-colors',
                selected
                  ? 'border-white bg-white text-arche-accent'
                  : 'border-dashed border-white/50 bg-white/8 text-white hover:bg-white/15',
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <div className="relative flex items-center gap-3.5 border border-dashed border-white/45 bg-arche-ink/25 p-3">
        <button
          type="button"
          onClick={() => void togglePlay()}
          disabled={isLoading}
          aria-label={
            isPlaying
              ? `Pause explanation in ${activeOption.label}`
              : `Play explanation in ${activeOption.label}`
          }
          className="inline-flex h-[56px] w-[56px] shrink-0 items-center justify-center bg-white text-arche-accent transition-colors hover:bg-arche-bg disabled:opacity-65"
        >
          {isLoading ? (
            <Loader2
              className="h-6 w-6 animate-spin motion-reduce:animate-none"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          ) : isPlaying ? (
            <Pause className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Play className="ml-0.5 h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-end justify-between gap-2">
            <span
              role="status"
              aria-live="polite"
              className="arche-mono truncate text-xs font-medium text-white"
            >
              {isLoading
                ? `Loading ${activeOption.label}…`
                : isPlaying
                  ? `${activeOption.label} · Playing`
                  : status === 'needs_tap'
                    ? 'Tap Play'
                    : status === 'transcript_only'
                      ? `${activeOption.label} · Text Ready`
                      : `${activeOption.label} · Ready`}
            </span>

            <div className="flex h-7 shrink-0 items-end gap-[3px]" aria-hidden="true">
              {WAVEFORM_BARS.map((bar) => (
                <span
                  key={bar.id}
                  style={isPlaying ? { animationDelay: `${bar.id * 0.08}s` } : undefined}
                  className={cn(
                    'w-[3px] bg-white',
                    isPlaying
                      ? cn('bw-eq-bar motion-reduce:animate-none', bar.active)
                      : cn('opacity-45', bar.idle),
                  )}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative flex min-h-[44px] flex-1 items-center">
              <div className="h-1.5 w-full overflow-hidden bg-white/25">
                <div className="h-full bg-white" style={{ width: `${progressPercent}%` }} />
              </div>
              <input
                type="range"
                min={0}
                max={duration > 0 ? duration : 100}
                step={0.5}
                value={duration > 0 ? currentTime : 0}
                disabled={duration <= 0}
                onChange={(event) => seekTo(Number(event.target.value))}
                aria-label="Audio playback position"
                aria-valuetext={`${formatAudioTime(currentTime)} of ${formatAudioTime(duration)}`}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
              />
            </div>

            <span className="bw-num shrink-0 text-[11px] text-white/85">
              {formatAudioTime(currentTime)} / {formatAudioTime(duration)}
            </span>
          </div>
        </div>
      </div>

      {status === 'needs_tap' ? (
        <div
          role="status"
          aria-live="polite"
          className="relative flex flex-wrap items-center justify-between gap-2 bg-arche-surface p-3 text-xs text-arche-ink"
        >
          <span className="arche-mono font-medium">{noticeMessage}</span>
          <button
            type="button"
            onClick={() => void togglePlay()}
            className="arche-btn-primary arche-mono inline-flex min-h-[44px] items-center gap-1.5 bg-arche-ink px-3.5 text-xs font-semibold tracking-[0.04em] text-white uppercase"
          >
            <Play className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Tap to Play</span>
          </button>
        </div>
      ) : null}

      {status === 'transcript_only' && noticeMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="relative flex flex-col gap-2 border-l-4 border-l-app-expired bg-arche-surface p-3 text-xs text-arche-ink sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-app-expired-ink"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <p className="arche-mono font-medium text-app-expired-ink">{noticeMessage}</p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void retryAudio()}
              className="arche-mono inline-flex min-h-[44px] items-center gap-1.5 border border-app-expired bg-arche-bg px-3 text-xs font-semibold tracking-[0.04em] text-app-expired-ink uppercase"
            >
              <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Retry</span>
            </button>
            {language === 'en' && canUseBrowserEnglishTts ? (
              <button
                type="button"
                onClick={toggleBrowserEnglishSpeech}
                className="arche-btn-primary arche-mono inline-flex min-h-[44px] items-center gap-1.5 bg-arche-ink px-3 text-xs font-semibold tracking-[0.04em] text-white uppercase"
              >
                <Volume2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>{isSpeakingBrowserTts ? 'Stop voice' : 'Browser voice'}</span>
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="relative border-t border-dashed border-white/35 pt-2">
        <button
          type="button"
          onClick={() => setTranscriptOpen(!isTranscriptOpen)}
          aria-expanded={isTranscriptOpen}
          className="arche-mono inline-flex min-h-[44px] w-full items-center justify-between gap-2 px-2 text-xs font-semibold tracking-[0.04em] text-white uppercase transition-colors hover:bg-white/10"
        >
          <span>{isTranscriptOpen ? 'Hide text summary' : `Read ${activeOption.label} text summary`}</span>
          {isTranscriptOpen ? (
            <ChevronUp className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>

        {isTranscriptOpen ? (
          <div className="mt-2 border border-dashed border-white/40 bg-arche-surface p-3.5 text-arche-ink">
            <p
              lang={activeOption.htmlLang}
              className="arche-mono text-xs leading-relaxed text-arche-ink sm:text-sm"
            >
              {transcript}
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
