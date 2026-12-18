import { expect, test, type Page } from '@playwright/test';

interface ConsoleCollector {
  readonly consoleErrors: string[];
  readonly pageErrors: string[];
}

function attachErrorListeners(page: Page): ConsoleCollector {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });

  return { consoleErrors, pageErrors };
}

async function assertNoHorizontalOverflow(page: Page): Promise<void> {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);
}

test.describe('BandWatch AI — P0 Demo Path', () => {
  test('1. Landing renders cleanly with zero overflow, PRD headline, and all 3 persona cards', async ({
    page,
  }) => {
    const errors = attachErrorListeners(page);

    await page.goto('/');

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: /Overcharged on power or getting less than 20 hours on Band A\? Audit your bill in 60 seconds\./i,
      }),
    ).toBeVisible();

    await expect(page.getByRole('button', { name: /Audit My Bill/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Try a Sample Case/i })).toBeVisible();

    await expect(page.getByRole('button', { name: /Tunde Adeyemi/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Amina Bello/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Chinedu Okafor/i })).toBeVisible();

    await assertNoHorizontalOverflow(page);
    expect(errors.consoleErrors).toEqual([]);
    expect(errors.pageErrors).toEqual([]);
  });

  test('2. Amina RED verdict, Hausa & Pidgin voice player, and Administrative Support Notice', async ({
    page,
  }) => {
    const errors = attachErrorListeners(page);

    await page.goto('/');
    await page.getByRole('button', { name: /Amina Bello/i }).click();

    const verdictBanner = page.getByRole('region', { name: 'Audit verdict banner' });
    await expect(verdictBanner).toContainText('POTENTIAL OVERCHARGE / SHORTFALL DETECTED');
    await expect(page.locator('main')).toContainText('₦55,974.36');
    await expect(page.locator('main')).toContainText('₦12,025.64');
    await expect(page.locator('main')).toContainText('₦68,000.00');
    await expect(page.locator('main')).toContainText('Order No. NERC/307/2022');
    await expect(
      page.getByRole('complementary', { name: 'Administrative Support Notice' }),
    ).toContainText('Administrative Support Notice:');

    const voiceSection = page.getByRole('region', { name: 'Listen to Explanation' });
    await expect(voiceSection).toBeVisible();

    const hausaPill = voiceSection.getByRole('radio', { name: 'Hausa' });
    await hausaPill.click();
    await expect(hausaPill).toHaveAttribute('aria-checked', 'true');

    const hausaVoiceResponsePromise = page.waitForResponse(
      (res) => res.url().includes('/api/voice') && res.request().method() === 'POST',
    );
    await voiceSection.getByRole('button', { name: /Play explanation in Hausa/i }).click();
    const hausaVoiceResponse = await hausaVoiceResponsePromise;
    expect(hausaVoiceResponse.status()).toBe(200);

    const hausaTranscriptToggle = voiceSection.getByRole('button', {
      name: /Hide text summary|Read Hausa text summary/i,
    });
    if ((await hausaTranscriptToggle.getAttribute('aria-expanded')) === 'false') {
      await hausaTranscriptToggle.click();
    }
    const hausaTranscript = voiceSection.locator('p[lang="ha"]');
    await expect(hausaTranscript).toBeVisible();
    await expect(hausaTranscript).toContainText('₦55,974.36');
    await expect(hausaTranscript).toContainText('NERC Abuja Forum');

    const pidginPill = voiceSection.getByRole('radio', { name: 'Pidgin' });
    await pidginPill.click();
    await expect(pidginPill).toHaveAttribute('aria-checked', 'true');

    const pidginVoiceResponsePromise = page.waitForResponse(
      (res) => res.url().includes('/api/voice') && res.request().method() === 'POST',
    );
    await voiceSection.getByRole('button', { name: /Play explanation in Pidgin/i }).click();
    const pidginVoiceResponse = await pidginVoiceResponsePromise;
    expect(pidginVoiceResponse.status()).toBe(200);

    const pidginTranscriptToggle = voiceSection.getByRole('button', {
      name: /Hide text summary|Read Pidgin text summary/i,
    });
    if ((await pidginTranscriptToggle.getAttribute('aria-expanded')) === 'false') {
      await pidginTranscriptToggle.click();
    }
    const pidginTranscript = voiceSection.locator('p[lang="pcm"]');
    await expect(pidginTranscript).toBeVisible();
    await expect(pidginTranscript).toContainText('₦55,974.36');
    await expect(pidginTranscript).toContainText('NERC Abuja Forum');

    await assertNoHorizontalOverflow(page);
    expect(errors.consoleErrors).toEqual([]);
    expect(errors.pageErrors).toEqual([]);
  });

  test('3. Chinedu AMBER verdict shows ₦6,500.00 deduction and Reg 29(3)', async ({ page }) => {
    const errors = attachErrorListeners(page);

    await page.goto('/');
    await page.getByRole('button', { name: /Chinedu Okafor/i }).click();

    const verdictBanner = page.getByRole('region', { name: 'Audit verdict banner' });
    await expect(verdictBanner).toContainText('HIDDEN DEDUCTION OR REVIEW NEEDED');
    await expect(page.locator('main')).toContainText('₦6,500.00');
    await expect(page.locator('main')).toContainText('₦13,500.00');
    await expect(page.locator('main')).toContainText('Reg 29(3)');

    await assertNoHorizontalOverflow(page);
    expect(errors.consoleErrors).toEqual([]);
    expect(errors.pageErrors).toEqual([]);
  });

  test('4. Manual entry + Editable Tariff Override (₦160.40/kWh) updates deterministic verdict & VAT', async ({
    page,
  }) => {
    const errors = attachErrorListeners(page);

    await page.goto('/');
    await page.getByRole('button', { name: /Audit My Bill/i }).click();
    await page
      .getByRole('button', { name: /Don't have a photo handy\? Enter bill numbers manually/i })
      .click();

    await page.getByRole('button', { name: 'Prepaid Token Receipt' }).click();
    await page.locator('#audit-review-form').getByRole('button', { name: /Band A/i }).click();
    await page.getByRole('button', { name: /Override rate/i }).click();

    const overrideInput = page.getByLabel(/Manual Per-kWh Tariff Override/i);
    await overrideInput.fill('160.40');
    await expect(page.locator('#audit-review-form')).toContainText('₦172.43/kWh');

    await page.getByLabel(/Total Amount Paid/i).fill('20000');
    await page.getByLabel(/Units Received on Token/i).fill('100');
    await page.getByLabel(/Debt \/ Arrears \/ Service Deductions/i).fill('0');

    const visibleSubmit = page
      .locator('#audit-review-form button[type="submit"]')
      .filter({ visible: true })
      .first();
    await visibleSubmit.click();

    await expect(page.locator('main')).toContainText('Manual Tariff Override');
    await expect(page.locator('main')).toContainText('₦160.40/kWh ex-VAT');
    await expect(page.locator('main')).toContainText('₦172.43/kWh incl. VAT');
    await expect(page.locator('main')).toContainText('₦16,040.00');
    await expect(page.locator('main')).toContainText('₦1,203.00');
    await expect(page.locator('main')).toContainText('₦17,243.00');

    await assertNoHorizontalOverflow(page);
    expect(errors.consoleErrors).toEqual([]);
    expect(errors.pageErrors).toEqual([]);
  });

  test('5. 20-Hour Band A Supply Tracker separates baseline from live reports and unlocks Community-Corroborated strictly at >= 3 distinct reporters', async ({
    page,
    browser,
  }, testInfo) => {
    const errors = attachErrorListeners(page);

    await page.goto('/');
    await page.getByRole('button', { name: /Tunde Adeyemi/i }).click();
    await page.getByRole('button', { name: /Check 20-Hour Band A Supply/i }).click();

    await expect(
      page.getByRole('heading', { name: '11-NEW ALAUSAINJ-T4-ALLEN' }),
    ).toBeVisible();
    await expect(
      page.getByRole('complementary', { name: 'Administrative Support Notice' }),
    ).toContainText('Administrative Support Notice:');

    const isMobileProject = testInfo.project.name === 'mobile-chrome';
    const targetFeederId = isMobileProject
      ? 'ie-ikeja-allen'
      : 'ie-shomolu-emmanuel-keshi';
    const targetFeederName = isMobileProject
      ? '11-NEW ALAUSAINJ-T4-ALLEN'
      : '11-MAGODOINJ-T1-EMMANUEL KESHI';

    if (!isMobileProject) {
      const combobox = page.getByRole('combobox');
      await combobox.click();
      await combobox.fill('EMMANUEL KESHI');
      await page.getByRole('button', { name: /11-MAGODOINJ-T1-EMMANUEL KESHI/i }).click();
      await expect(page.getByRole('heading', { name: targetFeederName })).toBeVisible();
    }

    const scorecard = page.getByRole('region', { name: targetFeederName });
    await expect(scorecard).toContainText('Sample Baseline Data');
    await expect(scorecard).not.toContainText('Community-Corroborated (');

    const slider = page.getByRole('slider', {
      name: /Hours of electricity supplied in the last 24 hours/i,
    });
    await slider.fill('12.5');
    await expect(slider).toHaveAttribute('aria-valuenow', '12.5');

    const logButton = page.getByRole('button', { name: /Log Today's Power Hours/i });
    await logButton.scrollIntoViewIfNeeded();
    const firstReportResponsePromise = page.waitForResponse(
      (res) =>
        res.url().includes(`/api/feeders/${targetFeederId}/reports`) &&
        res.request().method() === 'POST',
    );
    await logButton.click();
    const firstReportResponse = await firstReportResponsePromise;
    expect(firstReportResponse.status()).toBe(200);

    await expect(scorecard).toContainText('Live Reports (1 of 3 logged)');
    await expect(scorecard).not.toContainText('Community-Corroborated (');

    const ctx2 = await browser.newContext();
    const ctx3 = await browser.newContext();
    try {
      const res2 = await ctx2.request.post(
        `http://127.0.0.1:3100/api/feeders/${targetFeederId}/reports`,
        {
          data: { hoursSupplied: 12.5 },
        },
      );
      expect(res2.status()).toBe(200);
      const body2 = (await res2.json()) as {
        ok: boolean;
        data: { liveCommunity: { isCorroborated: boolean; shortfallReporters: number; provenance: string } };
      };
      expect(body2.ok).toBe(true);
      expect(body2.data.liveCommunity.shortfallReporters).toBe(2);
      expect(body2.data.liveCommunity.isCorroborated).toBe(false);
      expect(body2.data.liveCommunity.provenance).toBe('live_uncorroborated');

      const res2Duplicate = await ctx2.request.post(
        `http://127.0.0.1:3100/api/feeders/${targetFeederId}/reports`,
        {
          data: { hoursSupplied: 12.0 },
        },
      );
      expect(res2Duplicate.status()).toBe(200);
      const body2Dup = (await res2Duplicate.json()) as {
        ok: boolean;
        data: { liveCommunity: { isCorroborated: boolean; shortfallReporters: number } };
        reportRecorded: { updated: boolean };
      };
      expect(body2Dup.reportRecorded.updated).toBe(true);
      expect(body2Dup.data.liveCommunity.shortfallReporters).toBe(2);
      expect(body2Dup.data.liveCommunity.isCorroborated).toBe(false);

      const res3 = await ctx3.request.post(
        `http://127.0.0.1:3100/api/feeders/${targetFeederId}/reports`,
        {
          data: { hoursSupplied: 12.5 },
        },
      );
      expect(res3.status()).toBe(200);
      const body3 = (await res3.json()) as {
        ok: boolean;
        data: { liveCommunity: { isCorroborated: boolean; shortfallReporters: number; provenance: string } };
      };
      expect(body3.ok).toBe(true);
      expect(body3.data.liveCommunity.shortfallReporters).toBe(3);
      expect(body3.data.liveCommunity.isCorroborated).toBe(true);
      expect(body3.data.liveCommunity.provenance).toBe('community_corroborated');
    } finally {
      await ctx2.close();
      await ctx3.close();
    }

    await page.getByRole('button', { name: /Log Today's Power Hours/i }).click();
    await expect(scorecard).toContainText('Community-Corroborated (3 independent reports)');

    await assertNoHorizontalOverflow(page);
    expect(errors.consoleErrors).toEqual([]);
    expect(errors.pageErrors).toEqual([]);
  });

  test('6. Stage 1 vs Stage 2 Escalation routes Lagos to LASERC vs FCT Abuja to NERC Abuja Forum and generates valid PDF binary', async ({
    page,
  }) => {
    const errors = attachErrorListeners(page);

    await page.goto('/');
    await page.getByRole('button', { name: /Amina Bello/i }).click();
    await page
      .getByRole('button', { name: /Build Official Complaint Letter/i })
      .filter({ visible: true })
      .first()
      .click();

    await expect(
      page.getByRole('complementary', { name: 'Administrative Support Notice' }),
    ).toContainText('Administrative Support Notice:');

    await page
      .getByRole('radio', { name: /Yes, still unresolved — Escalate to Stage 2/i })
      .click();

    const stateSelect = page.getByRole('combobox', {
      name: /Select your Nigerian state or FCT Abuja/i,
    });
    await expect(stateSelect).toHaveValue('FCT Abuja');
    await expect(page.locator('main')).toContainText('NERC Abuja Forum');
    await expect(page.locator('main')).toContainText('abujaforum@nerc.gov.ng');

    await stateSelect.selectOption('Lagos');
    await expect(page.locator('main')).toContainText('LASERC');
    await expect(page.locator('main')).toContainText('consumeraffairs@laserc.com.ng');

    await stateSelect.selectOption('FCT Abuja');
    await expect(page.locator('main')).toContainText('abujaforum@nerc.gov.ng');

    await page.getByLabel(/Full Name \(required\)/i).fill('Amina Bello');
    await page.getByLabel(/Phone or Email \(required\)/i).fill('0803-555-0192');
    await page.getByLabel(/DisCo Complaint Ticket Number/i).fill('AEDC-CCU-2026-44102');

    const startedAt = Date.now();
    const pdfResponsePromise = page.waitForResponse(
      (res) => res.url().includes('/api/pdf') && res.request().method() === 'POST',
    );
    await page
      .getByRole('button', { name: /Download Official PDF Pack/i })
      .filter({ visible: true })
      .first()
      .click();

    const pdfResponse = await pdfResponsePromise;
    const pdfLatencyMs = Date.now() - startedAt;

    expect(pdfResponse.status()).toBe(200);
    expect(pdfResponse.headers()['content-type']).toContain('application/pdf');
    expect(pdfResponse.headers()['cache-control']).toContain('no-store');

    const pdfBuffer = await pdfResponse.body();
    expect(pdfBuffer.byteLength).toBeGreaterThan(5_000);
    expect(pdfBuffer.subarray(0, 5).toString('ascii')).toBe('%PDF-');

    test.info().annotations.push({
      type: 'pdf-metric',
      description: `POST /api/pdf latency=${pdfLatencyMs}ms bytes=${pdfBuffer.byteLength}`,
    });

    await assertNoHorizontalOverflow(page);
    expect(errors.consoleErrors).toEqual([]);
    expect(errors.pageErrors).toEqual([]);
  });
});
