import { expect, test } from "@playwright/test";

import {
  CORE_ROUTES,
  DISCLAIMER_TEXT,
  choosePriority,
  chooseSingle,
  clickNext,
  expectFooterDisclaimer,
  expectNoHorizontalOverflow,
  expectSmallTargetsFree,
  fillOnboarding,
  getRecommendationIds,
  gotoApp,
  submitOnboarding,
  waitForHydration,
} from "./helpers";

test.describe("Onboarding & Dashboard", () => {
  test("Profiländerung ändert Empfehlungen sichtbar: niedriges Risiko → nachhaltig/hoch", async ({
    page,
  }) => {
    await gotoApp(page, "/");
    await waitForHydration(page);
    await expect(page.locator('[data-testid="onboarding-cta"]')).toBeVisible();

    await page.locator('[data-testid="start-onboarding-cta"]').click();
    await expect(page).toHaveURL(/\/onboarding$/);
    await expect(page.locator("#onboarding-frage")).toBeVisible();

    await fillOnboarding(page, {
      vorwissen: "Anfänger",
      ziel: "Altersvorsorge",
      horizont: "Mehr als 10 Jahre",
      risiko: "Niedrig",
    });
    await submitOnboarding(page);

    const cards = page.locator('[data-testid="recommendation-card"]');
    await expect(cards).toHaveCount(5);
    for (let i = 0; i < 5; i += 1) {
      await expect(cards.nth(i)).toContainText("Anleihen-ETF");
      await expect(cards.nth(i)).not.toContainText("Aktien-ETF");
    }
    await expect(page.locator('[data-testid="profile-summary"]')).toContainText(
      "Niedrig",
    );
    await expect(page.locator('[data-testid="dashboard-headline"]')).toHaveText(
      "Heute an morgen denken – mit einem klaren Plan.",
    );

    const lowRiskIds = await getRecommendationIds(page);
    expect(lowRiskIds).toHaveLength(5);

    // Profil bearbeiten: Ziel nachhaltig, Risiko hoch, Priorität Nachhaltigkeit.
    await page.locator('[data-testid="edit-profile-link"]').click();
    await expect(page).toHaveURL(/\/onboarding$/);
    await expect(page.locator("#onboarding-frage")).toBeVisible();

    // Schritt 1 (Vorwissen) ist aus dem gespeicherten Profil vorbelegt.
    await clickNext(page);
    await chooseSingle(page, "Nachhaltig");
    await clickNext(page);
    // Schritt 3 (Horizont) vorbelegt.
    await clickNext(page);
    await chooseSingle(page, "Hoch");
    await clickNext(page);
    await choosePriority(page, "Nachhaltigkeit");
    await clickNext(page);

    await page.getByRole("button", { name: "Profil aktualisieren" }).click();
    await page.waitForURL((url) => url.pathname === "/", { timeout: 15_000 });
    await waitForHydration(page);

    await expect(cards).toHaveCount(5);
    const newIds = await getRecommendationIds(page);
    expect(newIds).not.toEqual(lowRiskIds);
    expect(newIds[0]).toBe("ishares-msci-world-sri");
    await expect(cards.first()).toContainText("iShares MSCI World SRI");
    await expect(cards.first()).toContainText("Nachhaltig");
    await expect(
      cards.first().locator('[data-testid="recommendation-reason"]'),
    ).toContainText("Nachhaltigkeitskriterien");
    await expect(page.locator('[data-testid="dashboard-headline"]')).toHaveText(
      "Geld anlegen, das zu deinen Werten passt.",
    );
    await expect(page.locator('[data-testid="profile-summary"]')).toContainText(
      "Hoch",
    );
    await expect(page.locator('[data-testid="profile-summary"]')).toContainText(
      "Nachhaltigkeit",
    );
  });

  test("Onboarding: eine Frage pro Screen, Pflichtauswahl und Disclaimer", async ({
    page,
  }) => {
    await gotoApp(page, "/onboarding");
    await expect(page.locator("#onboarding-frage")).toBeVisible();

    // Der Weiter-Button ist ohne Auswahl deaktiviert.
    await expect(
      page.getByRole("button", { name: "Weiter", exact: true }),
    ).toBeDisabled();
    await expect(page.locator('[data-testid="disclaimer"]')).toHaveCount(2);
    await expect(
      page.locator('main [data-testid="disclaimer"]:visible'),
    ).toContainText(DISCLAIMER_TEXT);

    await chooseSingle(page, "Anfänger");
    await clickNext(page);

    // Nur die aktuelle Frage ist sichtbar.
    await expect(page.locator("#onboarding-frage")).toContainText(
      "Was möchtest du mit deinem Geld erreichen?",
    );
    await expect(page.locator("#onboarding-frage")).not.toContainText(
      "Wie viel Erfahrung",
    );
    await expect(
      page.getByRole("button", { name: "Weiter", exact: true }),
    ).toBeDisabled();

    await page.getByRole("button", { name: "Zurück", exact: true }).click();
    await expect(page.locator("#onboarding-frage")).toContainText(
      "Wie viel Erfahrung",
    );
  });
});

test.describe("Darstellung", () => {
  test("Dark Mode ist auf allen Seiten aktiv und bleibt nach Reload erhalten", async ({
    page,
  }) => {
    await gotoApp(page, "/");
    await waitForHydration(page);

    const toggle = page.locator('[data-testid="theme-toggle"]:visible');
    await expect(toggle).toHaveCount(1);
    await toggle.click();
    await expect(page.locator("html")).toHaveClass(/dark/);

    const darkBackground = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor,
    );
    expect(darkBackground).toBe("rgb(8, 13, 25)");

    await page.reload({ waitUntil: "domcontentloaded" });
    await waitForHydration(page);
    await expect(page.locator("html")).toHaveClass(/dark/);

    for (const route of CORE_ROUTES) {
      await gotoApp(page, route);
      await expect(page.locator("html"), `Dark Mode auf ${route}`).toHaveClass(
        /dark/,
      );
      await expect
        .poll(
          () =>
            page.evaluate(() => getComputedStyle(document.body).backgroundColor),
          { message: `dunkler Hintergrund auf ${route}` },
        )
        .toBe("rgb(8, 13, 25)");
      await expectFooterDisclaimer(page);
    }

    await gotoApp(page, "/profil");
    await expect(page.locator('[data-testid="theme-option-dark"]')).toBeChecked();

    // Zurück auf Hell wechseln und Persistenz prüfen.
    await page.locator('[data-testid="theme-option-light"]').check({
      force: true,
    });
    await expect(page.locator("html")).not.toHaveClass(/dark/);
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).not.toHaveClass(/dark/);
  });
});

test.describe("Footer, Datenschutz & Mobilansicht", () => {
  test("Jede Kernseite hat den Disclaimer im Footer", async ({ page }) => {
    for (const route of CORE_ROUTES) {
      await gotoApp(page, route);
      await expectFooterDisclaimer(page);
    }
  });

  test("375 px: kein horizontales Überlaufen und alle Touch-Ziele ≥ 44 px", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });

    for (const route of CORE_ROUTES) {
      await gotoApp(page, route);
      await page.waitForTimeout(350);
      await expectNoHorizontalOverflow(page, route);
      await expectSmallTargetsFree(page, route);
    }
  });
});
