import { createHash } from 'node:crypto';
import type { VoiceLanguage } from '@/contracts';

export type CachedVoiceProvider = 'spitch' | 'yarngpt' | 'openai';

export interface VoiceCacheEntry {
  readonly audioBase64: string;
  readonly provider: CachedVoiceProvider;
}

export class VoiceAudioLruCache {
  private readonly maxEntries: number;
  private readonly entries = new Map<string, VoiceCacheEntry>();

  constructor(maxEntries = 50) {
    this.maxEntries = maxEntries;
  }

  get(key: string): VoiceCacheEntry | null {
    const entry = this.entries.get(key);
    if (!entry) {
      return null;
    }
    this.entries.delete(key);
    this.entries.set(key, entry);
    return entry;
  }

  set(key: string, value: VoiceCacheEntry): void {
    if (this.entries.has(key)) {
      this.entries.delete(key);
    } else if (this.entries.size >= this.maxEntries) {
      const oldestKey = this.entries.keys().next().value;
      if (oldestKey !== undefined) {
        this.entries.delete(oldestKey);
      }
    }
    this.entries.set(key, value);
  }

  clear(): void {
    this.entries.clear();
  }

  get size(): number {
    return this.entries.size;
  }
}

export function computeVoiceCacheKey(
  language: VoiceLanguage,
  voiceId: string,
  transcript: string,
): string {
  return createHash('sha256')
    .update(`${language}|${voiceId}|${transcript}`)
    .digest('hex');
}

const VOICE_CACHE_GLOBAL_KEY = Symbol.for('bandwatch.voiceAudioLruCache');

type GlobalWithVoiceCache = typeof globalThis & {
  [VOICE_CACHE_GLOBAL_KEY]?: VoiceAudioLruCache;
};

export function getVoiceAudioCache(): VoiceAudioLruCache {
  const g = globalThis as GlobalWithVoiceCache;
  if (!g[VOICE_CACHE_GLOBAL_KEY]) {
    g[VOICE_CACHE_GLOBAL_KEY] = new VoiceAudioLruCache(50);
  }
  return g[VOICE_CACHE_GLOBAL_KEY];
}
