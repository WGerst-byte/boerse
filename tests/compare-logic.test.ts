import test from "node:test";
import assert from "node:assert/strict";

import { etfs } from "@/lib/content";
import {
  COMPARE_DATA_NOTE,
  COMPARE_LEGEND,
  COMPARE_ROWS,
  DEFAULT_ETF_FILTERS,
  DETAIL_KENNZAHLEN_HILFE,
  KENNZAHLEN_HILFE,
  MAX_COMPARE,
  MIN_COMPARE,
  buildCompareHref,
  countActiveFilters,
  filterEtfs,
  getAnlageklasse,
  getAnlageklasseLabel,
  getAusschuettungLabel,
  getChancenUndRisiken,
  getRegionGroup,
  getReplikationLabel,
  getRisikoLabel,
  getShortEtfName,
  getSimilarEtfs,
  isBondEtf,
  normalizeSearchText,
  parseIdsParam,
  sortEtfs,
  type RegionGroup,
} from "@/lib/etfs";

const ETF_IDS = etfs.map((etf) => etf.id);
const WORLD_ID = "ishares-core-msci-world";
const SPDR_WORLD_ID = "spdr-msci-world";
const SRI_ID = "ishares-msci-world-sri";
const ACWI_ID = "ishares-core-msci-acwi";
const TECH_ID = "invesco-eqqq-nasdaq-100";
const EM_ID = "ishares-core-msci-em-imi";
const GREEN_BOND_ID = "ishares-euro-green-bond";
const TREASURY_ID = "ishares-us-treasury-bond-0-1yr";

test("Konstanten: Vergleich nur mit 2 bis 4 ETFs", () => {
  assert.equal(MIN_COMPARE, 2);
  assert.equal(MAX_COMPARE, 4);
});

test("isBondEtf / getAnlageklasse / Labels", () => {
  const anleihen = etfs.filter(isBondEtf);
  assert.equal(anleihen.length, 5);
  assert.equal(etfs.length - anleihen.length, 10);

  for (const etf of etfs) {
    assert.equal(isBondEtf(etf), etf.sektor === "Anleihen");
    assert.equal(getAnlageklasseLabel(etf), isBondEtf(etf) ? "Anleihen-ETF" : "Aktien-ETF");
    assert.equal(getAnlageklasse(etf), isBondEtf(etf) ? "anleihen" : "aktien");
  }

  assert.equal(getReplikationLabel("physisch"), "Physisch");
  assert.equal(getReplikationLabel("synthetisch"), "Synthetisch");
  assert.equal(getAusschuettungLabel("thesaurierend"), "Thesaurierend");
  assert.equal(getAusschuettungLabel("ausschuettend"), "Ausschüttend");
  assert.equal(getRisikoLabel(1), "niedrig");
  assert.equal(getRisikoLabel(5), "hoch");
});

test("getRegionGroup: sieben sinnvolle Gruppen, alle 15 ETFs abgedeckt", () => {
  const verteilung = new Map<RegionGroup, number>();
  for (const etf of etfs) {
    const gruppe = getRegionGroup(etf);
    verteilung.set(gruppe, (verteilung.get(gruppe) ?? 0) + 1);
  }

  assert.deepEqual(Object.fromEntries(verteilung), {
    Welt: 5,
    USA: 2,
    Europa: 1,
    Deutschland: 1,
    Schwellenländer: 1,
    Anleihen: 5,
  });

  for (const etf of etfs.filter(isBondEtf)) {
    assert.equal(getRegionGroup(etf), "Anleihen");
  }
  assert.equal(getRegionGroup(etfs.find((etf) => etf.id === TECH_ID)!), "USA");
  assert.equal(getRegionGroup(etfs.find((etf) => etf.id === EM_ID)!), "Schwellenländer");
  assert.equal(getRegionGroup(etfs.find((etf) => etf.id === "ishares-core-dax")!), "Deutschland");
});

test("normalizeSearchText: Groß-/Kleinschreibung, Umlaute, ß und Leerraum", () => {
  assert.equal(normalizeSearchText("  Schwellenländer  "), "schwellenlander");
  assert.equal(normalizeSearchText("Ausschüttung"), "ausschuttung");
  assert.equal(normalizeSearchText("iShares  MSCI\tWorld"), "ishares msci world");
  assert.equal(normalizeSearchText("Straße"), "strasse");
});

test("Textsuche: Name, Anbieter, ISIN, WKN und Region", () => {
  assert.equal(filterEtfs(etfs, { query: "ishares" }).length, 12);
  assert.equal(filterEtfs(etfs, { query: "vanguard" }).length, 1);
  assert.deepEqual(
    filterEtfs(etfs, { query: "IE00B4L5Y983" }).map((etf) => etf.id),
    [WORLD_ID],
  );
  assert.deepEqual(
    filterEtfs(etfs, { query: "a0rpwh" }).map((etf) => etf.id),
    [WORLD_ID],
  );
  // Region "Welt" steckt in 5 Aktien-ETFs und im Global Aggregate Bond.
  assert.equal(filterEtfs(etfs, { query: "welt" }).length, 6);
  // Schwellenländer: ACWI, All-World und EM IMI – mit und ohne Umlaut.
  assert.equal(filterEtfs(etfs, { query: "schwellenländer" }).length, 3);
  assert.equal(filterEtfs(etfs, { query: "schwellenlander" }).length, 3);
  // Sektor als Bonus: Technologie findet den Nasdaq-100-ETF.
  assert.deepEqual(
    filterEtfs(etfs, { query: "technologie" }).map((etf) => etf.id),
    [TECH_ID],
  );
});

test("Textsuche: mehrere Wörter wirken zusammen (UND), leere Suche liefert alle", () => {
  assert.deepEqual(
    filterEtfs(etfs, { query: "ishares world" }).map((etf) => etf.id).sort(),
    [SRI_ID, WORLD_ID].sort(),
  );
  assert.equal(filterEtfs(etfs, { query: "ishares nasdaq" }).length, 0);
  assert.equal(filterEtfs(etfs, { query: "   " }).length, etfs.length);
  assert.equal(filterEtfs(etfs).length, etfs.length);
});

test("Filter einzeln: Anlageklasse, Region, Ausschüttung, Nachhaltigkeit", () => {
  assert.equal(filterEtfs(etfs, { anlageklasse: "aktien" }).length, 10);
  assert.equal(filterEtfs(etfs, { anlageklasse: "anleihen" }).length, 5);
  assert.equal(filterEtfs(etfs, { anlageklasse: "alle" }).length, 15);

  assert.equal(filterEtfs(etfs, { region: "Welt" }).length, 5);
  assert.equal(filterEtfs(etfs, { region: "USA" }).length, 2);
  assert.equal(filterEtfs(etfs, { region: "Europa" }).length, 1);
  assert.equal(filterEtfs(etfs, { region: "Deutschland" }).length, 1);
  assert.equal(filterEtfs(etfs, { region: "Schwellenländer" }).length, 1);
  assert.equal(filterEtfs(etfs, { region: "Anleihen" }).length, 5);

  assert.equal(filterEtfs(etfs, { ausschuettung: "thesaurierend" }).length, 8);
  assert.equal(filterEtfs(etfs, { ausschuettung: "ausschuettend" }).length, 7);

  assert.deepEqual(
    filterEtfs(etfs, { nurNachhaltig: true }).map((etf) => etf.id).sort(),
    [GREEN_BOND_ID, SRI_ID].sort(),
  );
});

test("Filter max. TER: Schwellen sind sinnvoll gestaffelt", () => {
  assert.equal(filterEtfs(etfs, { maxTer: 0.1 }).length, 4);
  assert.equal(filterEtfs(etfs, { maxTer: 0.15 }).length, 6);
  assert.equal(filterEtfs(etfs, { maxTer: 0.2 }).length, 13);
  assert.equal(filterEtfs(etfs, { maxTer: 0.25 }).length, 14);
  assert.equal(filterEtfs(etfs, { maxTer: 0.3 }).length, 15);
  assert.equal(filterEtfs(etfs, { maxTer: null }).length, 15);
  assert.deepEqual(
    filterEtfs(etfs, { maxTer: 0.1 }).map((etf) => etf.id).sort(),
    [
      "ishares-core-euro-government-bond",
      "ishares-core-global-aggregate-bond",
      "ishares-core-sp-500",
      TREASURY_ID,
    ].sort(),
  );
});

test("Filter wirken zusammen und liefern bei Widerspruch eine leere Liste", () => {
  // Anleihen + Schwellenländer gibt es in den Beispieldaten nicht.
  assert.equal(
    filterEtfs(etfs, { anlageklasse: "anleihen", region: "Schwellenländer" }).length,
    0,
  );
  assert.equal(
    filterEtfs(etfs, { anlageklasse: "aktien", region: "Anleihen" }).length,
    0,
  );

  const nachhaltigAktien = filterEtfs(etfs, {
    anlageklasse: "aktien",
    nurNachhaltig: true,
    ausschuettung: "thesaurierend",
    maxTer: 0.2,
  });
  assert.deepEqual(nachhaltigAktien.map((etf) => etf.id), [SRI_ID]);

  const isharesWeltGuenstig = filterEtfs(etfs, {
    query: "ishares",
    anlageklasse: "aktien",
    region: "Welt",
    ausschuettung: "thesaurierend",
    maxTer: 0.2,
    nurNachhaltig: false,
  });
  // Der nachhaltige MSCI World SRI bleibt dabei, weil nicht "nur nachhaltig"
  // gefiltert wird – Nachhaltigkeit ist ein Einschluss-, kein Ausschlussfilter.
  assert.deepEqual(
    isharesWeltGuenstig.map((etf) => etf.id).sort(),
    [ACWI_ID, SRI_ID, WORLD_ID].sort(),
  );

  // Kompletter UI-Zustand (inkl. Sortierung) ist als Filter-Option nutzbar.
  assert.equal(
    filterEtfs(etfs, {
      ...DEFAULT_ETF_FILTERS,
      query: "green",
    }).length,
    1,
  );
});

test("sortEtfs: vier Sortierungen, stabil und ohne Mutation", () => {
  const original = [...etfs].map((etf) => etf.id);

  const nachName = sortEtfs(etfs, "name");
  assert.equal(nachName.length, 15);
  for (let i = 1; i < nachName.length; i += 1) {
    assert.ok(
      nachName[i - 1].name.localeCompare(nachName[i].name, "de", {
        sensitivity: "base",
      }) <= 0,
    );
  }

  const nachTer = sortEtfs(etfs, "ter-aufsteigend");
  assert.deepEqual(
    nachTer.map((etf) => etf.ter),
    [0.07, 0.07, 0.09, 0.1, 0.12, 0.12, 0.16, 0.18, 0.2, 0.2, 0.2, 0.2, 0.2, 0.22, 0.3],
  );

  const nachRendite = sortEtfs(etfs, "rendite-absteigend");
  assert.equal(nachRendite[0].id, TECH_ID);
  assert.equal(nachRendite[0].rendite_5j_pa, 17.2);
  assert.equal(nachRendite[nachRendite.length - 1].id, "ishares-core-euro-government-bond");
  for (let i = 1; i < nachRendite.length; i += 1) {
    assert.ok(nachRendite[i - 1].rendite_5j_pa >= nachRendite[i].rendite_5j_pa);
  }

  const nachVolumen = sortEtfs(etfs, "volumen-absteigend");
  assert.equal(nachVolumen[0].id, WORLD_ID);
  assert.equal(nachVolumen[1].id, "ishares-core-sp-500");
  assert.equal(nachVolumen[nachVolumen.length - 1].id, GREEN_BOND_ID);
  for (let i = 1; i < nachVolumen.length; i += 1) {
    assert.ok(nachVolumen[i - 1].fondsvolumen_mio >= nachVolumen[i].fondsvolumen_mio);
  }

  // Standard ist Name; Eingabe wurde nicht verändert.
  assert.deepEqual(sortEtfs(etfs).map((etf) => etf.id), nachName.map((etf) => etf.id));
  assert.deepEqual(etfs.map((etf) => etf.id), original);
});

test("countActiveFilters zählt Filter inklusive Sortierung", () => {
  assert.equal(countActiveFilters(DEFAULT_ETF_FILTERS), 0);

  assert.equal(countActiveFilters({ ...DEFAULT_ETF_FILTERS, query: "welt" }), 1);
  assert.equal(countActiveFilters({ ...DEFAULT_ETF_FILTERS, query: "   " }), 0);
  assert.equal(countActiveFilters({ ...DEFAULT_ETF_FILTERS, anlageklasse: "aktien" }), 1);
  assert.equal(countActiveFilters({ ...DEFAULT_ETF_FILTERS, region: "USA" }), 1);
  assert.equal(countActiveFilters({ ...DEFAULT_ETF_FILTERS, ausschuettung: "thesaurierend" }), 1);
  assert.equal(countActiveFilters({ ...DEFAULT_ETF_FILTERS, nurNachhaltig: true }), 1);
  assert.equal(countActiveFilters({ ...DEFAULT_ETF_FILTERS, maxTer: 0.2 }), 1);
  assert.equal(countActiveFilters({ ...DEFAULT_ETF_FILTERS, sortierung: "ter-aufsteigend" }), 1);
  assert.equal(
    countActiveFilters({
      query: "i",
      anlageklasse: "aktien",
      region: "Welt",
      ausschuettung: "thesaurierend",
      nurNachhaltig: true,
      maxTer: 0.2,
      sortierung: "rendite-absteigend",
    }),
    7,
  );
});

test("parseIdsParam: gültige IDs, Reihenfolge, Dedupe, max. 4, Unbekanntes raus", () => {
  assert.deepEqual(parseIdsParam(null), []);
  assert.deepEqual(parseIdsParam(undefined), []);
  assert.deepEqual(parseIdsParam(""), []);
  assert.deepEqual(parseIdsParam(", ,"), []);

  assert.deepEqual(parseIdsParam(`${WORLD_ID},${SPDR_WORLD_ID}`), [
    WORLD_ID,
    SPDR_WORLD_ID,
  ]);
  assert.deepEqual(
    parseIdsParam(` ${SPDR_WORLD_ID} , unbekannt, ${SPDR_WORLD_ID}, ${WORLD_ID}`),
    [SPDR_WORLD_ID, WORLD_ID],
  );
  assert.deepEqual(parseIdsParam("unbekannt,foo"), []);

  // Reihenfolge bleibt erhalten, nicht die Datenreihenfolge.
  assert.deepEqual(parseIdsParam(`${TECH_ID},${WORLD_ID},${EM_ID}`), [
    TECH_ID,
    WORLD_ID,
    EM_ID,
  ]);

  // Mehr als vier gültige IDs werden auf die ersten vier begrenzt.
  assert.deepEqual(
    parseIdsParam([TECH_ID, WORLD_ID, EM_ID, SPDR_WORLD_ID, SRI_ID, ACWI_ID].join(",")),
    [TECH_ID, WORLD_ID, EM_ID, SPDR_WORLD_ID],
  );

  // Eigene Gültigkeitsliste und eigenes Limit sind möglich.
  assert.deepEqual(parseIdsParam("a,b,c", ["a", "b", "c"], 2), ["a", "b"]);
  assert.deepEqual(parseIdsParam("a,b,c", [], 2), []);
});

test("buildCompareHref: Deep-Link bauen, Dedupe und Limit", () => {
  assert.equal(buildCompareHref([]), "/vergleichen");
  assert.equal(buildCompareHref(["", "  "]), "/vergleichen");
  assert.equal(
    buildCompareHref([WORLD_ID, SPDR_WORLD_ID]),
    `/vergleichen?ids=${WORLD_ID},${SPDR_WORLD_ID}`,
  );
  assert.equal(
    buildCompareHref([WORLD_ID, WORLD_ID, SPDR_WORLD_ID]),
    `/vergleichen?ids=${WORLD_ID},${SPDR_WORLD_ID}`,
  );
  assert.equal(
    buildCompareHref([TECH_ID, WORLD_ID, EM_ID, SPDR_WORLD_ID, SRI_ID]),
    `/vergleichen?ids=${TECH_ID},${WORLD_ID},${EM_ID},${SPDR_WORLD_ID}`,
  );
  // Roundtrip mit parseIdsParam.
  const href = buildCompareHref([EM_ID, SRI_ID]);
  const idsParam = href.split("ids=")[1];
  assert.deepEqual(parseIdsParam(idsParam), [EM_ID, SRI_ID]);
});

test("getShortEtfName kürzt nur den ETF-Zusatz", () => {
  assert.equal(
    getShortEtfName("iShares Core MSCI World UCITS ETF"),
    "iShares Core MSCI World",
  );
  assert.equal(
    getShortEtfName("iShares Core DAX UCITS ETF (DE)"),
    "iShares Core DAX",
  );
  assert.equal(
    getShortEtfName("iShares Core S&P 500 UCITS ETF (Acc)"),
    "iShares Core S&P 500",
  );
  assert.equal(getShortEtfName("SPDR MSCI World UCITS ETF"), "SPDR MSCI World");
  assert.equal(getShortEtfName("Musterfonds"), "Musterfonds");
});

test("getSimilarEtfs: genau 3, nie derselbe, gleiche Anlageklasse, deterministisch", () => {
  for (const etf of etfs) {
    const erste = getSimilarEtfs(etf);
    const zweite = getSimilarEtfs(etf);

    assert.equal(erste.length, 3, `${etf.id}: drei ähnliche ETFs erwartet`);
    assert.deepEqual(erste.map((item) => item.id), zweite.map((item) => item.id));
    assert.equal(new Set(erste.map((item) => item.id)).size, 3);
    assert.ok(erste.every((item) => item.id !== etf.id));
    assert.ok(erste.every((item) => item.id !== undefined));
    assert.ok(
      erste.every((item) => getAnlageklasse(item) === getAnlageklasse(etf)),
      `${etf.id}: ähnliche ETFs sollen zur selben Anlageklasse gehören`,
    );
    assert.deepEqual(
      erste.map((item) => item.id),
      getSimilarEtfs(etf, etfs, 3).map((item) => item.id),
    );
  }

  // MSCI World: SPDR World (gleiche Region/Sektor), SRI World (nah), ACWI.
  assert.deepEqual(getSimilarEtfs(etfs.find((etf) => etf.id === WORLD_ID)!).map((etf) => etf.id), [
    SPDR_WORLD_ID,
    SRI_ID,
    ACWI_ID,
  ]);

  // DAX: zuerst der europäische Nachbar, danach entwickelte Welt-ETFs.
  const daxAehnlich = getSimilarEtfs(
    etfs.find((etf) => etf.id === "ishares-core-dax")!,
  );
  assert.equal(daxAehnlich[0].id, "ishares-stoxx-europe-600");

  // Schwellenländer-ETF: tendenziell weltweit gestreute Aktien-ETFs.
  const emAehnlich = getSimilarEtfs(etfs.find((etf) => etf.id === EM_ID)!);
  assert.ok(emAehnlich.every((etf) => !isBondEtf(etf)));
  assert.ok(emAehnlich.some((etf) => etf.id === ACWI_ID));

  // Anleihen-ETF: nur Anleihen, z. B. bleibt der Global Aggregate unter sich.
  const bondAehnlich = getSimilarEtfs(
    etfs.find((etf) => etf.id === "ishares-core-global-aggregate-bond")!,
  );
  assert.ok(bondAehnlich.every(isBondEtf));

  // Limit 0 und 1 werden respektiert.
  assert.deepEqual(getSimilarEtfs(etfs[0], etfs, 0), []);
  assert.equal(getSimilarEtfs(etfs[0], etfs, 1).length, 1);
});

test("COMPARE_ROWS deckt alle 16 geforderten Kennzahlen für alle ETFs ab", () => {
  const labels = COMPARE_ROWS.map((row) => row.label);
  assert.equal(COMPARE_ROWS.length, 16);

  for (const pflicht of [
    "Anbieter",
    "ISIN / WKN",
    "Anlageklasse",
    "Region",
    "Sektor",
    "Kosten pro Jahr (TER)",
    "Fondsvolumen",
    "Alter",
    "Replikation",
    "Ausschüttung",
    "Nachhaltigkeit",
    "Sparplanfähig",
    "Währung",
    "Risiko",
    "Rendite 5 Jahre",
    "Tracking-Differenz",
  ]) {
    assert.ok(labels.includes(pflicht), `Kennzahl fehlt: ${pflicht}`);
  }

  assert.equal(new Set(COMPARE_ROWS.map((row) => row.key)).size, 16);
  assert.equal(new Set(labels).size, 16);

  for (const etf of etfs) {
    for (const row of COMPARE_ROWS) {
      const wert = row.value(etf);
      assert.equal(typeof wert, "string");
      assert.ok(wert.trim().length > 0, `${row.key} fehlt bei ${etf.id}`);
    }
  }

  const world = etfs.find((etf) => etf.id === WORLD_ID)!;
  const wert = (key: string) => COMPARE_ROWS.find((row) => row.key === key)!.value(world);
  assert.equal(wert("ter"), "0,20 %");
  assert.equal(wert("rendite"), "+11,8 % pro Jahr");
  assert.equal(wert("risiko"), "4 / 5");
  assert.equal(wert("tracking"), "0,15 %");
  assert.equal(wert("replikation"), "Physisch");
  assert.equal(wert("ausschuettung"), "Thesaurierend");
  assert.equal(wert("volumen"), "79,5 Mrd. €");
  assert.equal(wert("kennnummern"), "IE00B4L5Y983 · A0RPWH");
  assert.equal(wert("nachhaltigkeit"), "Nein");
});

test("Erklärtexte sind vorhanden, verständlich und ohne Renditeversprechen", () => {
  assert.ok(KENNZAHLEN_HILFE.ter.erklaerung.includes("Gebühren"));
  assert.ok(KENNZAHLEN_HILFE.rendite.erklaerung.includes("keine Prognose"));
  assert.ok(KENNZAHLEN_HILFE.risiko.erklaerung.includes("1 = niedrig"));
  assert.ok(KENNZAHLEN_HILFE.risiko.erklaerung.includes("5 = hoch"));
  assert.ok(KENNZAHLEN_HILFE.risiko.erklaerung.includes("Volatilität"));
  assert.ok(KENNZAHLEN_HILFE.tracking.erklaerung.includes("Index"));
  assert.ok(KENNZAHLEN_HILFE.tracking.erklaerung.includes("Je kleiner"));
  assert.ok(KENNZAHLEN_HILFE.replikation.erklaerung.includes("echten Wertpapiere"));
  assert.ok(KENNZAHLEN_HILFE.replikation.erklaerung.includes("Tauschgeschäfte"));
  assert.ok(KENNZAHLEN_HILFE.ausschuettung.erklaerung.includes("aus"));
  assert.ok(KENNZAHLEN_HILFE.ausschuettung.erklaerung.includes("wieder im Fonds an"));
  assert.ok(KENNZAHLEN_HILFE.volatilitaet.erklaerung.toLowerCase().includes("schwank"));

  assert.ok(DETAIL_KENNZAHLEN_HILFE.length >= 10);
  for (const eintrag of [...DETAIL_KENNZAHLEN_HILFE, ...COMPARE_LEGEND]) {
    assert.ok(eintrag.begriff.trim().length > 0);
    assert.ok(eintrag.erklaerung.trim().length > 20);
  }

  // Die Vergleichslegende erklärt die wichtigsten Kennzahlen sichtbar.
  const legende = COMPARE_LEGEND.map((eintrag) => eintrag.begriff);
  assert.ok(legende.includes("Kosten pro Jahr (TER)"));
  assert.ok(legende.includes("Rendite 5 Jahre"));
  assert.ok(legende.includes("Risiko"));
  assert.ok(legende.includes("Tracking-Differenz"));
  assert.ok(legende.includes("Replikation"));
  assert.ok(legende.includes("Ausschüttung"));

  assert.ok(COMPARE_DATA_NOTE.includes("Beispieldaten"));
  assert.ok(COMPARE_DATA_NOTE.includes("keine Anlageberatung"));
  assert.ok(COMPARE_DATA_NOTE.includes("Renditen sind historisch"));
  assert.ok(COMPARE_DATA_NOTE.includes("Totalverlust"));
});

test("getChancenUndRisiken: Aktien, Technologie, Schwellenländer, Anleihen, Nachhaltigkeit", () => {
  const nachId = (id: string) => etfs.find((etf) => etf.id === id)!;

  for (const etf of etfs) {
    const { chancen, risiken } = getChancenUndRisiken(etf);
    assert.ok(chancen.length >= 1, `${etf.id}: Chancen fehlen`);
    assert.ok(risiken.length >= 2, `${etf.id}: Risiken fehlen`);
    assert.ok(
      risiken.some((text) => text.includes("Totalverlust")),
      `${etf.id}: Totalverlust-Hinweis fehlt`,
    );
    assert.equal(new Set(chancen).size, chancen.length);
    assert.equal(new Set(risiken).size, risiken.length);
    assert.ok(chancen.every((text) => !/garantiert|sicher(?:e|er)? Rendite|verspricht/i.test(text)));
  }

  // Breit gestreuter Welt-ETF: Streuung als Chance, Kursrückgänge als Risiko.
  const world = getChancenUndRisiken(nachId(WORLD_ID));
  assert.ok(world.chancen.some((text) => /Streuung|verteilen das Risiko/.test(text)));
  assert.ok(world.risiken.some((text) => text.includes("Aktienkurse können stark schwanken")));
  assert.ok(world.risiken.some((text) => text.includes("US-Dollar")));
  assert.ok(world.chancen.some((text) => text.includes("entwickelte Märkte")));

  // Technologie: Klumpenrisiko.
  const tech = getChancenUndRisiken(nachId(TECH_ID));
  assert.ok(tech.risiken.some((text) => text.includes("Klumpenrisiko")));
  assert.ok(tech.risiken.some((text) => text.includes("Technologiebranche")));

  // USA: Einzelmarkt-Risiko; Schwellenländer: höhere Schwankungen.
  const usa = getChancenUndRisiken(nachId("ishares-core-sp-500"));
  assert.ok(usa.risiken.some((text) => text.includes("konzentriert sich auf einen Markt")));

  const em = getChancenUndRisiken(nachId(EM_ID));
  assert.ok(em.chancen.some((text) => text.includes("Schwellenländer")));
  assert.ok(em.risiken.some((text) => text.includes("Schwellenländer")));
  assert.ok(em.risiken.some((text) => text.includes("schwanken")));

  // Anleihen: Zins- und Kreditrisiko, Unternehmensanleihen mit Kreditrisiko.
  const bond = getChancenUndRisiken(nachId("ishares-core-global-aggregate-bond"));
  assert.ok(bond.risiken.some((text) => text.includes("Zinsänderungen")));
  assert.ok(bond.risiken.some((text) => text.includes("Kreditrisiko")));

  const corp = getChancenUndRisiken(nachId("ishares-core-euro-corporate-bond"));
  assert.ok(corp.risiken.some((text) => text.includes("Unternehmensanleihen")));
  assert.ok(corp.risiken.some((text) => text.includes("Kreditrisiko")));

  // Nachhaltigkeit: eingeschränktes Anlageuniversum als Risiko.
  const sri = getChancenUndRisiken(nachId(SRI_ID));
  assert.ok(sri.chancen.some((text) => text.includes("Nachhaltigkeitskriterien")));
  assert.ok(sri.risiken.some((text) => text.includes("Anlageuniversum")));

  const green = getChancenUndRisiken(nachId(GREEN_BOND_ID));
  assert.ok(green.chancen.some((text) => text.includes("Grüne Anleihen")));
  assert.ok(green.risiken.some((text) => text.includes("Anlageuniversum")));

  // Schwellenländer-ETF wird nicht fälschlich als Technologie eingeordnet.
  assert.ok(!em.risiken.some((text) => text.includes("Klumpenrisiko")));
});

test("getChancenUndRisiken ist deterministisch und verändert die Daten nicht", () => {
  const vorher = JSON.stringify(etfs);
  for (const etf of etfs) {
    assert.deepEqual(getChancenUndRisiken(etf), getChancenUndRisiken(etf));
  }
  assert.equal(JSON.stringify(etfs), vorher);
});
