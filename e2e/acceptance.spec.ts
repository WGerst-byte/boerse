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
      await expect(
        cards.nth(i).getByText("Anleihen-ETF", { exact: true }),
      ).toHaveCount(1);
      await expect(
        cards.nth(i).getByText("Aktien-ETF", { exact: true }),
      ).toHaveCount(0);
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
    await expect(page.locator('[data-testid="disclaimer"]')).toHaveCount(3);
    await expect(
      page.locator('main [data-testid="disclaimer"]:visible'),
    ).toHaveCount(1);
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

test.describe("Profil & Einstellungen", () => {
  test("Profil zurücksetzen löscht die Personalisierung, behält aber den Fortschritt", async ({
    page,
  }) => {
    await gotoApp(page, "/onboarding");
    await fillOnboarding(page, {
      vorwissen: "Anfänger",
      ziel: "Vermögen aufbauen",
      horizont: "3 bis 10 Jahre",
      risiko: "Mittel",
    });
    await submitOnboarding(page);
    await expect(page.locator('[data-testid="recommendation-card"]')).toHaveCount(5);

    // Einen Lernfortschritt anlegen, der beim Profil-Reset erhalten bleiben muss.
    await gotoApp(page, "/lernen/boerse-basics");
    await expect(page.locator('[data-testid="lesson-toggle"]')).toBeVisible();
    await page.locator('[data-testid="lesson-toggle"]').click();
    await expect(page.locator('[data-testid="lesson-toggle"]')).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await gotoApp(page, "/profil");
    await waitForHydration(page);
    await expect(page.locator('[data-testid="reset-profile-button"]')).toBeVisible();
    await expect(page.getByText("Dein Anlegerprofil", { exact: true }).first()).toBeVisible();

    await page.locator('[data-testid="reset-profile-button"]').click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("Anlegerprofil zurücksetzen?");
    await expect(dialog).toContainText("Lernfortschritt und deine Watchlist bleiben erhalten");
    await page.locator('[data-testid="confirm-reset-profile"]').click();
    await expect(dialog).toHaveCount(0);

    await expect(page.locator('[data-testid="empty-profile-card"]')).toBeVisible();
    await expect(page.locator('[data-testid="profile-status-message"]')).toContainText(
      "zurückgesetzt",
    );
    await expect(page.locator('[data-testid="stat-learning"]')).toHaveCount(0);
    await expect(page.getByText("1 von 15 Lektionen", { exact: false })).toBeVisible();

    await gotoApp(page, "/");
    await waitForHydration(page);
    await expect(page.locator('[data-testid="onboarding-cta"]')).toBeVisible();
    await expect(page.locator('[data-testid="recommendation-card"]')).toHaveCount(0);
    await expect(page.locator('[data-testid="stat-learning"]')).toHaveCount(0);
    // Der Fortschritt bleibt im localStorage erhalten und zeigt sich im Lernbereich.
    await gotoApp(page, "/lernen");
    await expect(page.locator('[data-testid="learn-progress"]')).toContainText(
      "1 von 15 Lektionen",
    );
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

test.describe("Suche", () => {
  test("Tippfehler „ETV“ findet ETFs und der ETF-Filter greift", async ({
    page,
  }) => {
    await gotoApp(page, "/suchen");
    await expect(page.locator('[data-testid="search-start"]')).toBeVisible();

    const searchbox = page.getByRole("searchbox", {
      name: "Alle Inhalte durchsuchen",
    });
    await searchbox.fill("ETV");

    await expect(page.locator('[data-testid="search-results"]')).toBeVisible();
    const etfResults = page.locator(
      '[data-testid="search-result"][data-type="etf"]',
    );
    await expect(etfResults.first()).toBeVisible();
    expect(await etfResults.count()).toBeGreaterThan(0);
    await expect(page.locator('[data-testid="search-result-list"]')).toContainText(
      /iShares|SPDR|Vanguard|Invesco/,
    );

    await page.locator('[data-testid="search-filter-etf"]').click();
    await expect(page.locator('[data-testid="search-filter-etf"]')).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(
      page.locator(
        '[data-testid="search-result"]:not([data-type="etf"])',
      ),
    ).toHaveCount(0);
    await expect(etfResults.first()).toBeVisible();
  });

  test("Synonym „Börsenfonds“ findet ETFs, Hinweis und Deep-Link funktionieren", async ({
    page,
  }) => {
    await gotoApp(page, "/suchen?q=" + encodeURIComponent("Börsenfonds"));
    const searchbox = page.getByRole("searchbox", {
      name: "Alle Inhalte durchsuchen",
    });
    await expect(searchbox).toHaveValue("Börsenfonds");

    const synonymHint = page.locator('[data-testid="search-synonym-hint"]');
    await expect(synonymHint).toBeVisible();
    await expect(synonymHint).toContainText("Börsenfonds");
    await expect(synonymHint).toContainText("ETF");

    const etfResults = page.locator(
      '[data-testid="search-result"][data-type="etf"]',
    );
    await expect(etfResults.first()).toBeVisible();
    expect(await etfResults.count()).toBeGreaterThan(0);
    await expect(etfResults.first()).toContainText(/ETF/);
  });

  test("Umlauttoleranz, Filter und Empty State", async ({ page }) => {
    await gotoApp(page, "/suchen");
    const searchbox = page.getByRole("searchbox", {
      name: "Alle Inhalte durchsuchen",
    });

    await searchbox.fill("ausschuettung");
    const lexikonResults = page.locator(
      '[data-testid="search-result"][data-type="lexikon"]',
    );
    await expect(lexikonResults.first()).toBeVisible();
    await expect(lexikonResults.first()).toContainText("Ausschüttung");

    await page.locator('[data-testid="search-filter-lexikon"]').click();
    await expect(
      page.locator('[data-testid="search-result"]:not([data-type="lexikon"])'),
    ).toHaveCount(0);
    await expect(lexikonResults.first()).toBeVisible();

    await page.locator('[data-testid="search-filter-alle"]').click();
    await searchbox.fill("xyzqwertz");
    await expect(page.locator('[data-testid="search-empty"]')).toBeVisible();
    await expect(page.locator('[data-testid="search-empty"]')).toContainText(
      "Keine Treffer",
    );
    await page.locator('[data-testid="search-reset"]').first().click();
    await expect(searchbox).toHaveValue("");
    await expect(page.locator('[data-testid="search-start"]')).toBeVisible();
  });
});

test.describe("ETF-Vergleich & Detailseite", () => {
  const vierIds = [
    "ishares-core-msci-world",
    "spdr-msci-world",
    "ishares-msci-world-sri",
    "ishares-core-sp-500",
  ];
  const fuenfteId = "ishares-euro-green-bond";

  test("4 Produkte auswählen, fünftes sperren und nebeneinander vergleichen", async ({
    page,
  }) => {
    await gotoApp(page, "/vergleichen");
    await expect(page.locator('[data-testid="etf-table-row"]')).toHaveCount(15);
    await expect(page.locator('[data-testid="compare-selection-bar"]')).toBeVisible();
    await expect(
      page.locator('[data-testid="compare-selection-count"]'),
    ).toHaveText("0 / 4");
    await expect(page.locator('[data-testid="compare-cta"]')).toBeDisabled();

    for (const id of vierIds) {
      await page
        .locator(`[data-testid="etf-table-row"][data-etf-id="${id}"]`)
        .getByRole("checkbox")
        .click();
    }
    await expect(
      page.locator('[data-testid="compare-selection-count"]'),
    ).toHaveText("4 / 4");
    await expect(
      page
        .locator(`[data-testid="etf-table-row"][data-etf-id="${fuenfteId}"]`)
        .getByRole("checkbox"),
    ).toBeDisabled();

    const cta = page.locator('[data-testid="compare-cta"]');
    await expect(cta).toBeEnabled();
    await cta.click();

    await expect(page.locator('[data-testid="compare-board"]')).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "4 ETFs im Vergleich" }),
    ).toBeVisible();
    await expect(page.locator('[data-testid="compare-table"]')).toBeVisible();
    // 1 Kennzahlenspalte + 4 ETF-Spalten = 5 Kopfzellen.
    await expect(
      page.locator(
        '[data-testid="compare-table"] thead th[scope="col"]',
      ),
    ).toHaveCount(5);
    for (const name of [
      "iShares Core MSCI World UCITS ETF",
      "SPDR MSCI World UCITS ETF",
      "iShares MSCI World SRI UCITS ETF (Acc)",
      "iShares Core S&P 500 UCITS ETF (Acc)",
    ]) {
      await expect(page.locator('[data-testid="compare-table"]')).toContainText(
        name,
      );
    }
    await expect(page.locator('[data-testid="compare-legend"]')).toContainText(
      "TER",
    );
    await expect(
      page.locator(
        '[data-testid="compare-table"] [data-compare-row]',
      ),
    ).toHaveCount(64);

    await expect
      .poll(() => new URL(page.url()).searchParams.get("ids")?.split(",").length)
      .toBe(4);

    // Deep-Link: Reload mit ?ids= öffnet die Vergleichsansicht erneut.
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.locator('[data-testid="compare-board"]')).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "4 ETFs im Vergleich" }),
    ).toBeVisible();

    await page.locator('[data-testid="compare-back"]').click();
    await expect(page.locator('[data-testid="etf-table"]')).toBeVisible();
  });

  test("Mobile: 2 Produkte als nebeneinander wischbare Karten, 4 via Deep-Link", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await gotoApp(
      page,
      "/vergleichen?ids=ishares-core-msci-world,spdr-msci-world",
    );
    await expect(page.locator('[data-testid="compare-board"]')).toBeVisible();
    await expect(page.locator('[data-testid="compare-mobile-cards"]')).toBeVisible();
    const karten = page.locator('[data-testid="compare-mobile-card"]');
    await expect(karten).toHaveCount(2);
    await expect(page.locator('[data-testid="compare-mobile-cards"]')).toContainText(
      "iShares Core MSCI World UCITS ETF",
    );
    await expect(page.locator('[data-testid="compare-mobile-cards"]')).toContainText(
      "SPDR MSCI World UCITS ETF",
    );
    await expect(page.locator('[data-testid="compare-data-note"]')).toContainText(
      "Beispieldaten",
    );
    await expectNoHorizontalOverflow(page, "/vergleichen (Vergleich mobil)");

    await gotoApp(
      page,
      `/vergleichen?ids=${vierIds.join(",")}`,
    );
    await expect(page.locator('[data-testid="compare-board"]')).toBeVisible();
    await expect(page.locator('[data-testid="compare-mobile-card"]')).toHaveCount(4);
    await expect(
      page.getByRole("heading", { name: "4 ETFs im Vergleich" }),
    ).toBeVisible();
    const scrollInfo = await page
      .locator('[data-testid="compare-mobile-cards"]')
      .evaluate((el) => ({ scrollWidth: el.scrollWidth, clientWidth: el.clientWidth }));
    expect(scrollInfo.scrollWidth).toBeGreaterThan(scrollInfo.clientWidth);
    await expectNoHorizontalOverflow(page, "/vergleichen (4er Vergleich mobil)");
  });

  test("ETF-Detailseite: Kennzahlen, Erklärungen, Watchlist und ähnliche ETFs", async ({
    page,
  }) => {
    await gotoApp(page, "/vergleichen/ishares-core-msci-world");
    await expect(page.locator('[data-testid="etf-detail"]')).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "iShares Core MSCI World UCITS ETF",
    );
    await expect(page.locator('[data-testid="etf-facts"]')).toContainText(
      "IE00B4L5Y983",
    );
    await expect(page.locator('[data-testid="etf-facts"]')).toContainText(
      "A0RPWH",
    );
    const erklaerungen = page.locator(
      'section[aria-labelledby="kennzahlen-erklaert"]',
    );
    await expect(erklaerungen).toContainText("TER");
    await expect(erklaerungen).toContainText(
      "Tracking-Differenz",
    );
    await expect(
      page.locator('section[aria-labelledby="chancen-risiken"]'),
    ).toContainText(/Risiko/i);
    await expect(
      page.locator(
        'section[aria-labelledby="aehnliche-etfs"] [data-testid="etf-card"]',
      ),
    ).toHaveCount(3);
    await expect(
      page.locator('[data-testid="detail-data-note"]'),
    ).toContainText("Beispieldaten");

    const watchlist = page.locator(
      '[data-testid="watchlist-button-ishares-core-msci-world"]',
    );
    await expect(watchlist).toContainText("Zur Watchlist");
    await watchlist.click();
    await expect(watchlist).toContainText("Auf der Watchlist");
    await expect(watchlist).toHaveAttribute("aria-pressed", "true");

    await page.locator('[data-testid="detail-compare-link"]').click();
    await expect(page).toHaveURL(
      /\/vergleichen\?ids=ishares-core-msci-world/,
    );
    await expect(page.locator('[data-testid="compare-selection-bar"]')).toBeVisible();
  });
});

test.describe("Lernbereich & Quiz", () => {
  test("Lernfortschritt: Lektion abschließen, Mini-Quiz-Erklärung, Persistenz nach Reload", async ({
    page,
  }) => {
    await gotoApp(page, "/lernen");
    await expect(page.locator('[data-testid="learn-progress"]')).toBeVisible();
    await expect(page.locator('[data-testid="lesson-card"]')).toHaveCount(5);

    await page
      .locator('[data-testid="lesson-card"][data-module-id="boerse-basics"]')
      .click();
    await expect(page).toHaveURL(/\/lernen\/boerse-basics/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Börse Basics",
    );
    await expect(page.locator('[data-testid="lesson-toggle"]')).toBeVisible();
    await expect(page.locator('[data-testid="lesson-toggle"]')).toHaveAttribute(
      "aria-pressed",
      "false",
    );

    const option = page.locator('[data-testid="quiz-option-0"]').first();
    await option.scrollIntoViewIfNeeded();
    await option.click();
    const feedback = page.locator('[data-testid="quiz-feedback"]').first();
    await expect(feedback).toContainText("Erklärung");
    await expect(feedback).toContainText(/Richtig wäre Antwort|Richtig!/);
    await expect(feedback).not.toContainText("..");
    await expect(page.locator('[data-testid="quiz-option-0"]').first()).toBeDisabled();

    const toggle = page.locator('[data-testid="lesson-toggle"]');
    await toggle.scrollIntoViewIfNeeded();
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(toggle).toContainText("Als ungelernt markieren");
    await expect(page).toHaveURL(/lektion=boerse-basics-1/);

    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.locator('[data-testid="lesson-loading"]')).toHaveCount(0, {
      timeout: 15_000,
    });
    await expect(page.locator('[data-testid="lesson-toggle"]')).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.locator('[data-testid="lesson-toggle"]')).toContainText(
      "Als ungelernt markieren",
    );

    await gotoApp(page, "/lernen");
    await expect(page.locator('[data-testid="learn-progress"]')).toContainText(
      "1 von 15 Lektionen",
    );
    await expect(
      page
        .locator('[data-testid="lesson-card"][data-module-id="boerse-basics"]'),
    ).toContainText("1 von 3 Lektionen");
  });

  test("Quiz: Erklärung nach Antwort, 20 Fragen, Auswertung und persistenter Bestwert", async ({
    page,
  }) => {
    await gotoApp(page, "/quiz");
    await expect(page.locator('[data-testid="quiz-start"]')).toBeVisible();
    await expect(page.locator('[data-testid="quiz-best"]')).toContainText(
      "Noch kein Quiz gespielt",
    );
    await page.locator('[data-testid="quiz-start"]').click();

    await expect(page.locator('[data-testid="quiz-question"]')).toBeVisible();
    await expect(page.locator('[data-testid="quiz-question"]')).toContainText(
      "Frage 1 von 20",
    );
    await expect(page.locator('[data-testid="quiz-next"]')).toHaveCount(0);

    // Erste Frage absichtlich mit der ersten Option beantworten (nicht die
    // richtige): sofortiges Feedback und Erklärung müssen erscheinen.
    await page.locator('[data-testid="quiz-option-0"]').click();
    const feedback = page.locator('[data-testid="quiz-feedback"]');
    await expect(feedback).toContainText("Erklärung");
    await expect(feedback).toContainText("Leider nicht richtig");
    await expect(feedback).toContainText("Richtig wäre Antwort");
    await expect(page.locator('[data-testid="quiz-option-0"]')).toBeDisabled();
    await expect(page.locator('[data-testid="quiz-next"]')).toContainText(
      "Nächste Frage",
    );
    await page.locator('[data-testid="quiz-next"]').click();
    await expect(page.locator('[data-testid="quiz-question"]')).toContainText(
      "Frage 2 von 20",
    );

    // Restliche Fragen zügig mit Option A beantworten, bis das Ergebnis steht.
    for (let frage = 2; frage <= 20; frage += 1) {
      await page.locator('[data-testid="quiz-option-0"]').click();
      await expect(page.locator('[data-testid="quiz-feedback"]')).toContainText(
        "Erklärung",
      );
      const naechste = page.locator('[data-testid="quiz-next"]');
      if (frage === 20) {
        await expect(naechste).toContainText("Ergebnis ansehen");
      } else {
        await expect(naechste).toContainText("Nächste Frage");
      }
      await naechste.click();
      if (frage < 20) {
        await expect(
          page.locator('[data-testid="quiz-question"]'),
        ).toContainText(`Frage ${frage + 1} von 20`);
      }
    }

    await expect(page.locator('[data-testid="quiz-result"]')).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Dein Ergebnis" }),
    ).toBeVisible();
    await expect(
      page.locator('[data-testid="quiz-category-result"]'),
    ).toHaveCount(5);
    await expect(
      page.locator('[data-testid="quiz-review-item"]').first(),
    ).toBeVisible();
    const resultText = await page.locator('[data-testid="quiz-result"]').innerText();
    const treffer = resultText.match(/(\d+)\s*\/\s*20/);
    expect(treffer, "Punktzahl im Ergebnis").not.toBeNull();
    const score = Number(treffer?.[1] ?? -1);
    expect(score).toBeGreaterThan(0);
    expect(score).toBeLessThan(20);
    await expect(
      page.locator('[data-testid="quiz-review-item"]'),
    ).toHaveCount(20 - score);

    // Bestwert bleibt nach Reload erhalten und erscheint auf der Startansicht.
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.locator('[data-testid="quiz-start"]')).toBeVisible();
    await expect(page.locator('[data-testid="quiz-best"]')).toContainText(
      new RegExp(`${score}\\s*\\/\\s*20`),
    );
    await expect(page.locator('[data-testid="quiz-best"]')).not.toContainText(
      "Noch kein Quiz gespielt",
    );
  });
});

test.describe("Watchlist", () => {
  test("Leerer Zustand, Merken über Detailseiten, Reload-Persistenz, Entfernen und Leeren", async ({
    page,
  }) => {
    await gotoApp(page, "/watchlist");
    await waitForHydration(page);
    await expect(page.locator('[data-testid="watchlist-empty"]')).toBeVisible();
    await expect(page.locator('[data-testid="watchlist-headline"]')).toHaveText(
      "Watchlist",
    );
    await expect(page.locator('[data-testid="watchlist-count"]')).toHaveText("0");
    await expect(
      page.locator('[data-testid="watchlist-empty-cta"]'),
    ).toHaveAttribute("href", "/vergleichen");

    await gotoApp(page, "/vergleichen/ishares-core-msci-world");
    const erste = page.locator(
      '[data-testid="watchlist-button-ishares-core-msci-world"]',
    );
    await erste.click();
    await expect(erste).toContainText("Auf der Watchlist");

    await gotoApp(page, "/vergleichen/spdr-msci-world");
    const zweite = page.locator(
      '[data-testid="watchlist-button-spdr-msci-world"]',
    );
    await zweite.click();
    await expect(zweite).toContainText("Auf der Watchlist");

    await gotoApp(page, "/watchlist");
    await waitForHydration(page);
    await expect(page.locator('[data-testid="watchlist-count"]')).toHaveText("2");
    await expect(page.locator('[data-testid="watchlist-filled"]')).toBeVisible();
    await expect(
      page.locator('[data-testid="watchlist-grid"] [data-testid="etf-card"]'),
    ).toHaveCount(2);
    await expect(page.locator('[data-testid="watchlist-grid"]')).toContainText(
      "iShares Core MSCI World UCITS ETF",
    );
    await expect(page.locator('[data-testid="watchlist-grid"]')).toContainText(
      "SPDR MSCI World UCITS ETF",
    );

    // Persistenz nach Page-Reload
    await page.reload({ waitUntil: "domcontentloaded" });
    await waitForHydration(page);
    await expect(page.locator('[data-testid="watchlist-count"]')).toHaveText("2");
    await expect(
      page.locator('[data-testid="watchlist-grid"] [data-testid="etf-card"]'),
    ).toHaveCount(2);
    await expect(page.locator('[data-testid="watchlist-count-tile"]')).toContainText(
      /2\s*ETFs gemerkt/,
    );

    await page.locator('[data-testid="watchlist-compare-cta"]').click();
    await expect(page.locator('[data-testid="compare-board"]')).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "2 ETFs im Vergleich" }),
    ).toBeVisible();
    await expect(page.locator('[data-testid="compare-table"]')).toBeVisible();
    await expect(
      page.locator(
        '[data-testid="compare-table"] thead th[scope="col"]',
      ),
    ).toHaveCount(3);

    // Einen Eintrag entfernen – die Seite und der Reload zeigen danach nur noch einen.
    await gotoApp(page, "/watchlist");
    await waitForHydration(page);
    await page
      .locator('[data-testid="watchlist-button-ishares-core-msci-world"]')
      .click();
    await expect(page.locator('[data-testid="watchlist-count"]')).toHaveText("1");
    await expect(
      page.locator('[data-testid="watchlist-grid"] [data-testid="etf-card"]'),
    ).toHaveCount(1);
    await page.reload({ waitUntil: "domcontentloaded" });
    await waitForHydration(page);
    await expect(page.locator('[data-testid="watchlist-count"]')).toHaveText("1");
    await expect(page.locator('[data-testid="watchlist-grid"]')).toContainText(
      "SPDR MSCI World UCITS ETF",
    );
    await expect(page.locator('[data-testid="watchlist-compare-tip"]')).toHaveCount(0);

    // „Alle entfernen“ mit Bestätigungsdialog.
    await page.locator('[data-testid="watchlist-clear-trigger"]').click();
    await expect(page.locator('[data-testid="watchlist-clear-dialog"]')).toBeVisible();
    await page.locator('[data-testid="watchlist-clear-confirm"]').click();
    await expect(page.locator('[data-testid="watchlist-empty"]')).toBeVisible();
    await page.reload({ waitUntil: "domcontentloaded" });
    await waitForHydration(page);
    await expect(page.locator('[data-testid="watchlist-empty"]')).toBeVisible();
    await expect(page.locator('[data-testid="watchlist-count"]')).toHaveText("0");
  });
});
