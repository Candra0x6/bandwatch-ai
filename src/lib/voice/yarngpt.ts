const YARNGPT_STREAMING_URL = 'https://api.yarngpt.ai/api/v1/streaming/conversation';
const YARNGPT_TIMEOUT_MS = 10_000;

export function getYarnGptApiKey(): string | null {
  const key = process.env.YARNGPT_API_KEY?.trim();
  return key ? key : null;
}

export async function synthesizeWithYarnGpt(
  text: string,
  idempotencyKey: string,
): Promise<Buffer> {
  const apiKey = getYarnGptApiKey();
  if (!apiKey) {
    throw new Error('YARNGPT_API_KEY is not configured.');
  }

  const response = await fetch(YARNGPT_STREAMING_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
      'Idempotency-Key': idempotencyKey,
    },
    body: JSON.stringify({
      text,
      output_format: 'mp3',
    }),
    signal: AbortSignal.timeout(YARNGPT_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`YarnGPT streaming TTS failed with HTTP ${response.status}.`);
  }

  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (buffer.byteLength === 0) {
    throw new Error('YarnGPT returned an empty audio buffer.');
  }

  return buffer;
}
