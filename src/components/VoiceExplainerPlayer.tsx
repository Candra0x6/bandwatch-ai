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

export interface VoiceExplainerPlayerProps {
  readonly verdict: AuditVerdictResult;
  readonly sampleCaseId: SampleCaseId | null;
  readonly overridesApplied: boolean;
}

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
      className="rounded-[14px] border border-border-hairline bg-surface p-4 shadow-card sm:p-5 space-y-4"
    >
      <audio ref={audioRef} playsInline preload="none" className="hidden" />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Volume2 className="h-5 w-5 shrink-0 text-civic-600" strokeWidth={1.75} aria-hidden="true" />
          <h3
            id="voice-explainer-heading"
            className="font-display text-base font-bold text-ink-primary"
          >
            Listen to Explanation
          </h3>
        </div>
        <span className="rounded-full bg-surface-subtle px-2.5 py-1 text-xs font-medium text-ink-secondary">
          Plain everyday language · 5 Nigerian languages
        </span>
      </div>

      <div
        role="radiogroup"
        aria-label="Select explanation language"
        className="flex flex-wrap gap-2"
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
                'inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-3.5 text-sm font-semibold transition-colors',
                selected
                  ? 'bg-civic-600 text-white'
                  : 'border border-border-hairline bg-surface-subtle text-ink-primary hover:bg-civic-100',
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-3.5 rounded-[12px] border border-border-hairline bg-canvas p-3">
        <button
          type="button"
          onClick={() => void togglePlay()}
          disabled={isLoading}
          aria-label={
            isPlaying
              ? `Pause explanation in ${activeOption.label}`
              : `Play explanation in ${activeOption.label}`
          }
          className="inline-flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-civic-600 text-white shadow-card transition-colors hover:bg-civic-700 disabled:opacity-65"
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

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span role="status" aria-live="polite" className="truncate text-xs font-semibold text-ink-primary">
              {isLoading
                ? `Preparing ${activeOption.label} audio…`
                : isPlaying
                  ? `Playing in ${activeOption.label}`
                  : status === 'needs_tap'
                    ? 'Tap Play to start audio'
                    : status === 'transcript_only'
                      ? `${activeOption.label} text summary ready`
                      : `Tap Play to hear ${activeOption.label} summary`}
            </span>

            <div className="flex shrink-0 items-end gap-0.5 h-4" aria-hidden="true">
              {[0, 1, 2, 3].map((bar) => (
                <span
                  key={bar}
                  style={
                    isPlaying
                      ? { animationDelay: `${bar * 0.16}s` }
                      : undefined
                  }
                  className={cn(
                    'w-[3px] rounded-full bg-civic-600',
                    isPlaying ? 'bw-eq-bar h-3.5 motion-reduce:animate-none' : 'h-1.5 opacity-45',
                  )}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative flex min-h-[44px] flex-1 items-center">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-border-hairline">
                <div
                  className="h-full rounded-full bg-civic-600"
                  style={{ width: `${progressPercent}%` }}
                />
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

            <span className="bw-num shrink-0 text-xs text-ink-muted">
              {formatAudioTime(currentTime)} / {formatAudioTime(duration)}
            </span>
          </div>
        </div>
      </div>

      {status === 'needs_tap' ? (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-civic-200 bg-civic-100 p-3 text-xs text-civic-700"
        >
          <span className="font-medium">{noticeMessage}</span>
          <button
            type="button"
            onClick={() => void togglePlay()}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[8px] bg-civic-600 px-3.5 text-xs font-semibold text-white"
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
          className="flex flex-col gap-2.5 rounded-[10px] border border-verdict-amber-border bg-verdict-amber-bg p-3 text-xs text-verdict-amber-ink sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <p className="font-medium">{noticeMessage}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void retryAudio()}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[8px] border border-verdict-amber-border bg-surface px-3 text-xs font-semibold text-verdict-amber-ink hover:bg-surface-subtle"
            >
              <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Retry audio</span>
            </button>
            {language === 'en' && canUseBrowserEnglishTts ? (
              <button
                type="button"
                onClick={toggleBrowserEnglishSpeech}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[8px] bg-civic-600 px-3 text-xs font-semibold text-white"
              >
                <Volume2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>{isSpeakingBrowserTts ? 'Stop browser voice' : 'Browser English voice'}</span>
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="border-t border-border-hairline pt-2">
        <button
          type="button"
          onClick={() => setTranscriptOpen(!isTranscriptOpen)}
          aria-expanded={isTranscriptOpen}
          className="inline-flex min-h-[44px] w-full items-center justify-between gap-2 rounded-[8px] px-2 text-sm font-semibold text-civic-700 hover:bg-civic-100/60"
        >
          <span>{isTranscriptOpen ? 'Hide text summary' : `Read ${activeOption.label} text summary`}</span>
          {isTranscriptOpen ? (
            <ChevronUp className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>

        {isTranscriptOpen ? (
          <div className="mt-2 rounded-[10px] border border-border-hairline bg-canvas p-3.5">
            <p
              lang={activeOption.htmlLang}
              className="text-sm leading-relaxed text-ink-primary"
            >
              {transcript}
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
