import Spitch from 'spitch';
import type { SpeechGenerateParams } from 'spitch/resources/speech';
import type { VoiceLanguage } from '@/contracts';

export const SPITCH_VOICE_MAP: Readonly<Record<VoiceLanguage, SpeechGenerateParams['voice']>> = {
  en: 'lucy',
  pcm: 'ufoma',
  yo: 'sade',
  ha: 'amina',
  ig: 'ngozi',
};

const SPITCH_TTS_TIMEOUT_MS = 10_000;
const SPITCH_TONEMARK_TIMEOUT_MS = 6_000;

function createSpitchClient(apiKey: string): Spitch {
  return new Spitch({
    apiKey,
    dataRetention: false,
    maxRetries: 0,
    timeout: SPITCH_TTS_TIMEOUT_MS,
  });
}

export function getSpitchApiKey(): string | null {
  const key = process.env.SPITCH_API_KEY?.trim();
  return key ? key : null;
}

export async function toneMarkYoruba(text: string): Promise<string> {
  const apiKey = getSpitchApiKey();
  if (!apiKey) {
    return text;
  }

  try {
    const client = createSpitchClient(apiKey);
    const result = await client.text.toneMark(
      { language: 'yo', text },
      { timeout: SPITCH_TONEMARK_TIMEOUT_MS },
    );
    const marked = result.text?.trim();
    return marked && marked.length > 0 ? marked : text;
  } catch {
    return text;
  }
}

export async function synthesizeWithSpitch(
  language: VoiceLanguage,
  text: string,
): Promise<Buffer> {
  const apiKey = getSpitchApiKey();
  if (!apiKey) {
    throw new Error('SPITCH_API_KEY is not configured.');
  }

  const client = createSpitchClient(apiKey);
  const voice = SPITCH_VOICE_MAP[language];

  const response = await client.speech.generate(
    {
      text,
      voice,
      language,
      format: 'mp3',
    },
    {
      headers: {
        Accept: 'audio/mpeg',
      },
      timeout: SPITCH_TTS_TIMEOUT_MS,
    },
  );

  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (buffer.byteLength === 0) {
    throw new Error('Spitch returned an empty audio buffer.');
  }

  return buffer;
}
