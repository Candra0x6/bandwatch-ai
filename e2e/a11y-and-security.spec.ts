import { expect, test } from '@playwright/test';

interface TouchTargetViolation {
  readonly label: string;
  readonly tag: string;
  readonly width: number;
  readonly height: number;
}

test.describe('BandWatch AI — Accessibility, Motion & Security', () => {
  test('Touch targets at 375x812 meet >= 48px primary and >= 44px interactive control rules', async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'mobile-chrome',
      'Mobile touch-target audit runs on 375x812 mobile-chrome viewport',
    );

    await page.goto('/');

    const primaryLabels = ['Audit My Bill', 'Try a Sample Case'];
    for (const label of primaryLabels) {
      const box = await page.getByRole('button', { name: new RegExp(label, 'i') }).boundingBox();
      expect(box).not.toBeNull();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(48);
    }

    const collectViolations = async (): Promise<TouchTargetViolation[]> => {
      return page.evaluate(() => {
        const selectors = 'button, a[href], select, input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="range"])';
        const elements = Array.from(document.querySelectorAll<HTMLElement>(selectors));
        const violations: TouchTargetViolation[] = [];

        for (const el of elements) {
          const style = window.getComputedStyle(el);
          if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
            continue;
          }
          const rect = el.getBoundingClientRect();
          if (rect.width <= 1 && rect.height <= 1) {
            continue;
          }
          if (rect.width === 0 || rect.height === 0) {
            continue;
          }
          if (rect.height < 44) {
            const label =
              el.getAttribute('aria-label') ||
              el.textContent?.replace(/\s+/g, ' ').trim().slice(0, 60) ||
              el.id ||
              el.tagName;
            violations.push({
              label,
              tag: el.tagName.toLowerCase(),
              width: Math.round(rect.width),
              height: Math.round(rect.height),
            });
          }
        }
        return violations;
      });
    };

    const landingViolations = await collectViolations();
    expect(landingViolations).toEqual([]);

    await page.getByRole('button', { name: /Amina Bello/i }).click();
    await expect(page.getByRole('region', { name: 'Audit verdict banner' })).toBeVisible();
    const verdictViolations = await collectViolations();
    expect(verdictViolations).toEqual([]);

    await page.getByRole('button', { name: /Check 20-Hour Band A/i }).click();
    await expect(page.getByRole('combobox')).toBeVisible();
    const supplyViolations = await collectViolations();
    expect(supplyViolations).toEqual([]);

    await page
      .getByRole('button', { name: /Include Supply Proof in Complaint/i })
      .filter({ visible: true })
      .first()
      .click();
    await expect(
      page.getByRole('combobox', { name: /Select your Nigerian state or FCT Abuja/i }),
    ).toBeVisible();
    const escalationViolations = await collectViolations();
    expect(escalationViolations).toEqual([]);
  });

  test('prefers-reduced-motion: reduce collapses CSS animation and transition durations to 0.01ms', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');

    const computedDurations = await page.evaluate(() => {
      const btn = document.querySelector('button');
      if (!btn) {
        return { transitionDuration: 'none', animationDuration: 'none' };
      }
      const style = window.getComputedStyle(btn);
      return {
        transitionDuration: style.transitionDuration,
        animationDuration: style.animationDuration,
      };
    });

    const transitionSeconds = Number.parseFloat(computedDurations.transitionDuration);
    const animationSeconds = Number.parseFloat(computedDurations.animationDuration);
    expect(transitionSeconds).toBeGreaterThan(0);
    expect(transitionSeconds).toBeLessThanOrEqual(0.0001);
    expect(animationSeconds).toBeGreaterThan(0);
    expect(animationSeconds).toBeLessThanOrEqual(0.0001);

    const activeLongAnimations = await page.evaluate(() => {
      return document
        .getAnimations()
        .filter((anim) => {
          const timing = anim.effect?.getComputedTiming();
          const duration = typeof timing?.duration === 'number' ? timing.duration : 0;
          return duration > 1;
        })
        .map((anim) => (anim instanceof CSSAnimation ? anim.animationName : anim.id || 'unnamed'));
    });

    expect(activeLongAnimations).toEqual([]);
  });

  test('Spoofed upload (HTML disguised as fake.jpg) is rejected with 415 UNSUPPORTED_MEDIA_TYPE', async ({
    request,
  }) => {
    const response = await request.post('/api/audit/extract', {
      multipart: {
        file: {
          name: 'fake.jpg',
          mimeType: 'image/jpeg',
          buffer: Buffer.from('<html><script>alert(1)</script></html>', 'utf-8'),
        },
      },
    });

    expect(response.status()).toBe(415);
    expect(response.headers()['cache-control']).toContain('no-store');

    const body = (await response.json()) as {
      ok: boolean;
      error: { code: string; message: string };
    };
    expect(body.ok).toBe(false);
    expect(body.error.code).toBe('UNSUPPORTED_MEDIA_TYPE');
  });

  test('Ephemeral privacy: localStorage and sessionStorage remain completely empty across flows', async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /Amina Bello/i }).click();
    await expect(page.getByRole('region', { name: 'Audit verdict banner' })).toBeVisible();

    await page
      .getByRole('button', { name: /Build Official Complaint Letter/i })
      .filter({ visible: true })
      .first()
      .click();
    await page.getByLabel(/Full Name \(required\)/i).fill('Amina Bello');
    await page.getByLabel(/Phone or Email \(required\)/i).fill('amina@example.com');

    const storageCounts = await page.evaluate(() => ({
      localStorageLength: window.localStorage.length,
      sessionStorageLength: window.sessionStorage.length,
    }));

    expect(storageCounts.localStorageLength).toBe(0);
    expect(storageCounts.sessionStorageLength).toBe(0);

    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const postReloadStorage = await page.evaluate(() => ({
      localStorageLength: window.localStorage.length,
      sessionStorageLength: window.sessionStorage.length,
    }));

    expect(postReloadStorage.localStorageLength).toBe(0);
    expect(postReloadStorage.sessionStorageLength).toBe(0);
  });
});
