import { expect, type Page } from "@playwright/test";

export const DISCLAIMER_TEXT =
  "Inhalte dienen ausschließlich Bildungszwecken. Dies ist keine Finanzberatung und keine Empfehlung zum Kauf oder Verkauf von Wertpapieren. Investitionen sind mit Risiken verbunden – bis hin zum Totalverlust. Entscheidungen triffst du eigenverantwortlich.";

export const CORE_ROUTES = [
  "/",
  "/onboarding",
  "/lernen",
  "/lernen/boerse-basics",
  "/vergleichen",
  "/vergleichen/ishares-core-msci-world",
  "/lexikon",
  "/lexikon/etf",
  "/quiz",
  "/watchlist",
  "/suchen",
  "/profil",
];

export interface OnboardingAnswers {
  vorwissen: string;
  ziel: string;
  horizont: string;
  risiko: string;
  prioritaeten?: string[];
}

/**
 * Wartet, bis die Client-Hydration abgeschlossen ist und die Seite bedienbar ist.
 * Die App zeigt vor der Store-Hydration bewusst Skeletons.
 */
export async function waitForHydration(page: Page) {
  await expect(
    page.locator('[data-testid="dashboard-loading"], [data-testid="learn-loading"], [data-testid="profile-loading"], [data-testid="lesson-loading"], [data-testid="quiz-loading"], [data-testid="compare-loading"], [data-testid="watchlist-loading"], [data-testid="search-loading"]'),
  ).toHaveCount(0, { timeout: 15_000 });
}

export async function gotoApp(page: Page, path: string) {
  const response = await page.goto(path, { waitUntil: "domcontentloaded" });
  expect(response?.status(), `HTTP-Status für ${path}`).toBeLessThan(400);
  await page.waitForLoadState("domcontentloaded");
}

export async function chooseSingle(page: Page, label: string) {
  await page.getByText(label, { exact: true }).click();
}

export async function choosePriority(page: Page, label: string) {
  await page.getByText(label, { exact: true }).click();
}

export async function clickNext(page: Page) {
  await page.getByRole("button", { name: "Weiter", exact: true }).click();
}

/**
 * Füllt das Onboarding ab Schritt 1 aus. Der letzte Schritt (Sparrate) bleibt
 * beim Standardwert; der Absende-Button wird nicht geklickt.
 */
export async function fillOnboarding(page: Page, answers: OnboardingAnswers) {
  await expect(page.locator("#onboarding-frage")).toBeVisible();

  await chooseSingle(page, answers.vorwissen);
  await clickNext(page);
  await chooseSingle(page, answers.ziel);
  await clickNext(page);
  await chooseSingle(page, answers.horizont);
  await clickNext(page);
  await chooseSingle(page, answers.risiko);
  await clickNext(page);

  for (const prioritaet of answers.prioritaeten ?? []) {
    await choosePriority(page, prioritaet);
  }
  await clickNext(page);
  await expect(page.getByRole("button", { name: /Profil (erstellen|aktualisieren)/ })).toBeVisible();
}

export async function submitOnboarding(page: Page) {
  await page.getByRole("button", { name: /Profil (erstellen|aktualisieren)/ }).click();
  await page.waitForURL((url) => url.pathname === "/", { timeout: 15_000 });
  await expect(page.locator('[data-testid="dashboard-loading"]')).toHaveCount(0, {
    timeout: 15_000,
  });
}

export async function getRecommendationIds(page: Page) {
  return page
    .locator('[data-testid="recommendation-card"]')
    .evaluateAll((cards) => cards.map((card) => card.getAttribute("data-etf-id")));
}

export async function expectNoHorizontalOverflow(page: Page, context: string) {
  const metrics = await page.evaluate(() => ({
    innerWidth: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(
    metrics.scrollWidth,
    `Horizontales Überlaufen auf ${context}: ${metrics.scrollWidth}px > ${metrics.innerWidth}px`,
  ).toBeLessThanOrEqual(metrics.innerWidth + 1);
}

export interface SmallTarget {
  tag: string;
  text: string;
  width: number;
  height: number;
}

/**
 * Findet sichtbare interaktive Ziele, die kleiner als 44 × 44 px sind.
 * Rein visuell versteckte sr-only-Elemente (z. B. Skip-Link, Radio-Inputs)
 * werden ausgenommen; sichtbare Labels/Buttons daneben müssen 44 px erreichen.
 */
export async function findSmallTargets(page: Page): Promise<SmallTarget[]> {
  return page.evaluate(() => {
    const selector =
      'a, button, input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="checkbox"], [role="radio"]';
    const elements = Array.from(document.querySelectorAll<HTMLElement>(selector));
    const small: SmallTarget[] = [];

    for (const el of elements) {
      if (el.classList.contains("sr-only")) continue;
      if (el.closest("[hidden]")) continue;
      if (el.getAttribute("aria-hidden") === "true") continue;
      const style = window.getComputedStyle(el);
      if (
        style.display === "none" ||
        style.visibility === "hidden" ||
        Number(style.opacity) === 0
      ) {
        continue;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      // Nur Elemente im sichtbaren Dokumentfluss prüfen (nicht display:none-Vorfahren).
      if (rect.width < 43.5 || rect.height < 43.5) {
        small.push({
          tag: el.tagName.toLowerCase(),
          text: (el.innerText || el.getAttribute("aria-label") || el.getAttribute("title") || "")
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 70),
          width: Math.round(rect.width * 10) / 10,
          height: Math.round(rect.height * 10) / 10,
        });
      }
    }
    return small;
  });
}

export async function expectSmallTargetsFree(page: Page, context: string) {
  const small = await findSmallTargets(page);
  expect(
    small,
    `Touch-Ziele unter 44 px auf ${context}: ${JSON.stringify(small, null, 2)}`,
  ).toEqual([]);
}

export async function expectFooterDisclaimer(page: Page) {
  const disclaimer = page.locator('footer [data-testid="disclaimer"]');
  await expect(disclaimer).toHaveCount(1);
  await expect(disclaimer).toContainText(DISCLAIMER_TEXT);
}
