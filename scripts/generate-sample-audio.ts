import fs from 'node:fs/promises';
import path from 'node:path';
import type { SampleCaseId, VoiceLanguage } from '@/contracts';
import { SAMPLE_CASES } from '@/lib/domain';
import { computeVoiceCacheKey } from '@/lib/voice/cache';
import {
  SPITCH_VOICE_MAP,
  getSpitchApiKey,
  synthesizeWithSpitch,
  toneMarkYoruba,
} from '@/lib/voice/spitch';
import { getYarnGptApiKey, synthesizeWithYarnGpt } from '@/lib/voice/yarngpt';

const SAMPLE_IDS: readonly SampleCaseId[] = ['tunde', 'amina', 'chinedu'];
const LANGUAGES: readonly VoiceLanguage[] = ['en', 'pcm', 'yo', 'ha', 'ig'];

async function fileHasContent(filePath: string): Promise<boolean> {
  try {
    const stat = await fs.stat(filePath);
    return stat.size > 0;
  } catch {
    return false;
  }
}

async function synthesizeClip(
  sampleId: SampleCaseId,
  language: VoiceLanguage,
  rawText: string,
): Promise<{ buffer: Buffer; provider: 'spitch' | 'yarngpt' }> {
  const spitchKey = getSpitchApiKey();
  const yarnKey = getYarnGptApiKey();

  const text = language === 'yo' && spitchKey ? await toneMarkYoruba(rawText) : rawText;

  if (spitchKey) {
    try {
      const buffer = await synthesizeWithSpitch(language, text);
      return { buffer, provider: 'spitch' };
    } catch (error) {
      if (!yarnKey) {
        throw error;
      }
    }
  }

  if (yarnKey) {
    const idempotencyKey = computeVoiceCacheKey(language, SPITCH_VOICE_MAP[language], `${sampleId}|${text}`);
    const buffer = await synthesizeWithYarnGpt(text, idempotencyKey);
    return { buffer, provider: 'yarngpt' };
  }

  throw new Error('No TTS provider configured.');
}

async function main(): Promise<void> {
  const hasSpitch = Boolean(getSpitchApiKey());
  const hasYarn = Boolean(getYarnGptApiKey());

  if (!hasSpitch && !hasYarn) {
    process.stderr.write(
      'Set SPITCH_API_KEY or YARNGPT_API_KEY in your shell environment before generating the 15 static sample MP3 files.\n',
    );
    process.exit(1);
  }

  const force = process.argv.includes('--force');
  const outputDir = path.join(process.cwd(), 'public', 'samples', 'audio');
  await fs.mkdir(outputDir, { recursive: true });

  let generatedCount = 0;
  let skippedCount = 0;

  for (const sampleId of SAMPLE_IDS) {
    const sample = SAMPLE_CASES[sampleId];
    for (const language of LANGUAGES) {
      const fileName = `${sampleId}-${language}.mp3`;
      const targetPath = path.join(outputDir, fileName);

      if (!force && (await fileHasContent(targetPath))) {
        skippedCount += 1;
        process.stdout.write(`SKIP ${fileName}\n`);
        continue;
      }

      const transcript = sample.transcripts[language];
      const { buffer, provider } = await synthesizeClip(sampleId, language, transcript);
      await fs.writeFile(targetPath, buffer);
      generatedCount += 1;
      process.stdout.write(`OK   ${fileName} (${buffer.byteLength} bytes via ${provider})\n`);
    }
  }

  process.stdout.write(
    `Done. Generated: ${generatedCount}, Skipped: ${skippedCount}, Directory: ${outputDir}\n`,
  );
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`Sample audio generation failed: ${message}\n`);
  process.exit(1);
});
