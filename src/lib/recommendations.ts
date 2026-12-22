import { etfs } from "@/lib/content";
import type {
  Etf,
  InvestorProfile,
  Recommendation,
  Risikoprofil,
} from "@/lib/types";
import { clamp, formatProzent } from "@/lib/utils";

/**
 * Regelbasierte, nachvollziehbare ETF-Empfehlungen.
 *
 * Wichtig:
 * - Das ist Bildungslogik, keine Anlageberatung und kein Renditeversprechen.
 * - Niedriges Risiko heißt hier strikt: nur Anleihen-ETFs mit Risikostufe 1–2.
 * - Alle anderen Faktoren verändern nur die Gewichtung, nie die Datenbasis.
 * - Es werden keine echten Marktdaten oder Kurse verwendet.
 *
 * ANNAHME: Es gibt genau fünf Anleihen-ETFs mit Risikostufe <= 2. Dadurch
 * erhält auch ein sehr vorsichtiges Profil fünf sinnvolle Empfehlungen.
 */

interface Weights {
  risiko: number;
  rendite: number;
  kosten: number;
  streuung: number;
  nachhaltigkeit: number;
  ausschuettung: number;
  schwellenlaender: number;
}

interface ReasonCandidate {
  score: number;
  text: string;
}

const ZIEL_RISIKO: Record<Risikoprofil, number> = {
  niedrig: 1.5,
  mittel: 3.5,
  hoch: 4,
};

function istAnleihe(etf: Etf) {
  return etf.sektor === "Anleihen";
}

function istBreiterWeltETF(etf: Etf) {
  return (
    !istAnleihe(etf) &&
    etf.sektor === "Breit gestreut" &&
    etf.region.startsWith("Welt")
  );
}

function istSchwellenlaender(etf: Etf) {
  return etf.region.includes("Schwellenländer");
}

function getWeights(profile: InvestorProfile): Weights {
  const prio = new Set(profile.prioritaeten);
  const weights: Weights = {
    risiko: 30,
    rendite:
      profile.horizont === "lang" ? 32 : profile.horizont === "mittel" ? 21 : 7,
    kosten: 12,
    streuung: 14,
    nachhaltigkeit: 0,
    ausschuettung: 3,
    schwellenlaender: 2,
  };

  // Kurzer Horizont: Risiko und ruhigere Bausteine stärker gewichten.
  if (profile.horizont === "kurz") {
    weights.risiko = 36;
    weights.streuung = 16;
    weights.kosten = 14;
  }

  if (prio.has("kosten")) weights.kosten = 38;
  if (prio.has("nachhaltigkeit")) weights.nachhaltigkeit = 40;
  if (prio.has("ausschuettungen")) weights.ausschuettung = 30;
  if (prio.has("weltweit")) weights.streuung = Math.max(weights.streuung, 34);
  if (prio.has("schwellenlaender")) weights.schwellenlaender = 28;

  switch (profile.ziel) {
    case "nachhaltig":
      weights.nachhaltigkeit = Math.max(weights.nachhaltigkeit, 38);
      break;
    case "dividenden":
      weights.ausschuettung = Math.max(weights.ausschuettung, 32);
      break;
    case "breite_streuung":
      weights.streuung = Math.max(weights.streuung, 32);
      break;
    case "altersvorsorge":
      weights.streuung += 6;
      weights.kosten += 4;
      weights.rendite += 2;
      break;
    case "vermoegen":
      weights.rendite += 4;
      break;
    case "einzelaktien":
      weights.streuung += 8;
      break;
  }

  return weights;
}

function getRiskFit(etf: Etf, profile: InvestorProfile) {
  let target = ZIEL_RISIKO[profile.risiko];
  if (profile.horizont === "kurz") target -= 0.7;
  if (profile.horizont === "lang") target += 0.15;
  return clamp(1 - Math.abs(etf.risiko - target) / 3, 0, 1);
}

function getRenditeScore(etf: Etf) {
  // 17,2 % historische Rendite p. a. ist der obere Rand des Beispieldatensatzes.
  return clamp((etf.rendite_5j_pa + 1) / 18, 0, 1);
}

function getKostenScore(etf: Etf) {
  return clamp((0.3 - etf.ter) / 0.23, 0, 1);
}

function getStreuungScore(etf: Etf) {
  if (istAnleihe(etf)) {
    if (etf.region.startsWith("Welt")) return 0.95;
    if (etf.region.includes("Eurozone")) return 0.65;
    return 0.55;
  }
  if (etf.sektor === "Technologie") return 0.25;
  if (etf.region.startsWith("Welt")) return 1;
  return 0.55;
}

function baueGrund(
  etf: Etf,
  profile: InvestorProfile,
  weights: Weights,
): string {
  const prio = new Set(profile.prioritaeten);
  const candidates: ReasonCandidate[] = [];
  const riskFit = getRiskFit(etf, profile);
  const renditeScore = getRenditeScore(etf);
  const kostenScore = getKostenScore(etf);
  const streuungScore = getStreuungScore(etf);

  // 1) Risikoprofil
  let riskText = "";
  if (profile.risiko === "niedrig") {
    riskText =
      etf.risiko === 1
        ? "Mit Risikostufe 1 und seinem Anleihen-Fokus ist dieser ETF besonders ruhig und passt zu deinem niedrigen Risikoprofil."
        : "Mit Risikostufe 2 und seinem Anleihen-Fokus ist dieser ETF deutlich ruhiger als ein Aktien-ETF und passt zu deinem niedrigen Risikoprofil.";
  } else if (profile.risiko === "mittel") {
    riskText = istAnleihe(etf)
      ? "Als Anleihen-ETF mit Risikostufe 2 bringt er ruhigere Schwankungen in dein Portfolio und ergänzt dein mittleres Risikoprofil."
      : etf.risiko >= 5
        ? "Mit Risikostufe 5 liegt er am oberen Rand deines mittleren Risikoprofils – nur mit ausreichend Verlustpuffer wählen."
        : "Mit Risikostufe 4 liegt er im Rahmen deines mittleren Risikoprofils – zwischenzeitliche Kursrückgänge musst du aushalten können.";
  } else {
    riskText =
      etf.risiko >= 5
        ? "Mit Risikostufe 5 passt er zu deiner hohen Risikobereitschaft – stärkere zwischenzeitliche Verluste musst du aushalten können."
        : "Mit Risikostufe 4 passt er zu deiner hohen Risikobereitschaft – auch hier sind deutliche Zwischenverluste möglich.";
  }
  candidates.push({ score: riskFit * weights.risiko, text: riskText });

  // 2) Nachhaltigkeit
  if (etf.nachhaltig && weights.nachhaltigkeit > 0) {
    candidates.push({
      score: weights.nachhaltigkeit + 10,
      text: prio.has("nachhaltigkeit")
        ? "Er berücksichtigt Nachhaltigkeitskriterien und passt direkt zu deinem Wunsch, ökologische und soziale Aspekte zu gewichten."
        : "Nachhaltigkeit ist dein Anlageziel – dieser ETF wählt Unternehmen und Anleihen nach ökologischen und sozialen Kriterien aus.",
    });
  }

  // 3) Kosten
  const kostenKandidat = weights.kosten * kostenScore;
  if (weights.kosten >= 30 && etf.ter < 0.25) {
    candidates.push({
      score: kostenKandidat + 8,
      text: `Mit nur ${formatProzent(etf.ter, 2)} laufenden Kosten pro Jahr gehört er zu den günstigsten ETFs im Vergleich und passt zu deinem Wunsch nach geringen Kosten.`,
    });
  } else if (weights.kosten < 30) {
    candidates.push({ score: kostenKandidat, text: "" });
  }

  // 4) Ausschüttungen
  if (etf.ausschuettung === "ausschuettend" && weights.ausschuettung >= 20) {
    candidates.push({
      score: weights.ausschuettung + 6,
      text: prio.has("ausschuettungen")
        ? "Er schüttet Erträge regelmäßig aus und passt zu deinem Wunsch nach laufenden Ausschüttungen."
        : "Er schüttet einen Teil der Erträge aus und passt zu deinem Ziel, regelmäßige Ausschüttungen zu nutzen.",
    });
  }

  // 5) Streuung
  candidates.push({
    score: streuungScore * weights.streuung,
    text: istAnleihe(etf)
      ? "Er verteilt dein Geld auf viele Anleihen und Schuldner und senkt so das Risiko einzelner Ausfälle."
      : istBreiterWeltETF(etf)
        ? "Er streut dein Geld über viele Länder und Unternehmen und passt zu deinem Wunsch nach breiter Streuung."
        : "Er bildet einen klar abgegrenzten Markt ab – sinnvoll als Ergänzung, nicht als einziger Baustein.",
  });

  // 6) Schwellenländer
  if (istSchwellenlaender(etf) && weights.schwellenlaender >= 20) {
    candidates.push({
      score: weights.schwellenlaender + 8,
      text: "Er enthält Schwellenländer und ergänzt damit deinen Wunsch nach Märkten wie Indien, Brasilien oder China – bei höheren Schwankungen.",
    });
  }

  // 7) Historische Wertentwicklung – nur bei mittlerem oder langem Horizont.
  if (
    profile.horizont !== "kurz" &&
    weights.rendite >= 20 &&
    renditeScore >= 0.45
  ) {
    candidates.push({
      score: weights.rendite * renditeScore,
      text:
        profile.horizont === "lang"
          ? "Über deinen langen Anlagehorizont von mehr als zehn Jahren zählt vor allem das Wachstum – die historische Wertentwicklung war stark, was aber keine Garantie für die Zukunft ist."
          : "Seine starke historische Wertentwicklung über fünf Jahre passt zu deinem mittelfristigen Horizont – vergangene Werte sind jedoch keine Garantie.",
    });
  } else if (profile.horizont === "lang") {
    candidates.push({ score: weights.rendite * renditeScore, text: "" });
  }

  // 8) Ziel „Einzelaktien verstehen“: Aktien-ETFs als breites Fundament.
  if (profile.ziel === "einzelaktien" && istBreiterWeltETF(etf)) {
    candidates.push({
      score: 64 + streuungScore * 10,
      text: "Als breites Fundament passt er zu deinem Interesse an Einzelaktien – die Analyse einzelner Unternehmen folgt in einer späteren Phase.",
    });
  }

  // 9) Ziel „Breite Streuung“: Weltspezifische Begründung hervorheben.
  if (profile.ziel === "breite_streuung" && istBreiterWeltETF(etf)) {
    candidates.push({
      score: 62 + streuungScore * 8,
      text: istSchwellenlaender(etf)
        ? "Er deckt entwickelte Märkte und Schwellenländer in einem Fonds ab und passt zu deinem Ziel einer möglichst breiten Streuung."
        : "Er verteilt dein Geld über tausende Unternehmen aus vielen Ländern und passt zu deinem Ziel einer möglichst breiten Streuung.",
    });
  }

  candidates.sort((a, b) => b.score - a.score);
  return candidates.find((candidate) => candidate.text)?.text ?? "";
}

function scoreEtf(etf: Etf, profile: InvestorProfile) {
  const weights = getWeights(profile);
  const riskFit = getRiskFit(etf, profile);
  const renditeScore = getRenditeScore(etf);
  const kostenScore = getKostenScore(etf);
  const streuungScore = getStreuungScore(etf);

  let score = 0;
  score += riskFit * weights.risiko;
  score += renditeScore * weights.rendite;
  score += kostenScore * weights.kosten;
  score += streuungScore * weights.streuung;
  if (etf.nachhaltig) score += weights.nachhaltigkeit;
  if (etf.ausschuettung === "ausschuettend") score += weights.ausschuettung;
  if (istSchwellenlaender(etf)) score += weights.schwellenlaender;

  // Die gleichen Ziel-Boni wie in der Begründung, damit Score und Text zusammenpassen.
  if (profile.ziel === "einzelaktien" && istBreiterWeltETF(etf)) {
    score += 12;
  }
  if (profile.ziel === "breite_streuung" && istBreiterWeltETF(etf)) {
    score += 8;
  }

  return Math.round(score * 10) / 10;
}

/**
 * Liefert die besten ETFs für ein Profil.
 * Bei niedrigem Risiko werden ausschließlich Anleihen-ETFs mit Risikostufe <= 2
 * berücksichtigt. Die Sortierung ist deterministisch.
 */
export function getRecommendations(
  profile: InvestorProfile,
  limit = 5,
): Recommendation[] {
  const prio = new Set(profile.prioritaeten);
  const normalisiertesProfil: InvestorProfile = {
    ...profile,
    prioritaeten: Array.from(prio),
  };

  const kandidaten = etfs.filter((etf) => {
    if (profile.risiko === "niedrig") {
      return etf.risiko <= 2 && istAnleihe(etf);
    }
    return true;
  });

  return kandidaten
    .map((etf) => ({
      etf,
      score: scoreEtf(etf, normalisiertesProfil),
      grund: baueGrund(etf, normalisiertesProfil, getWeights(normalisiertesProfil)),
    }))
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.etf.ter - b.etf.ter ||
        a.etf.name.localeCompare(b.etf.name, "de"),
    )
    .slice(0, limit);
}

/**
 * Erklärt die wichtigsten Stellschrauben für das Dashboard („So entstehen
 * deine Empfehlungen“). Die Reihenfolge folgt der Bedeutung im Profil.
 */
export function describeRecommendationLogic(
  profile: InvestorProfile,
): string[] {
  const prio = new Set(profile.prioritaeten);
  const regeln: string[] = [];

  if (profile.risiko === "niedrig") {
    regeln.push(
      "Niedriges Risiko: Es werden nur Anleihen-ETFs mit Risikostufe 1 oder 2 berücksichtigt – ruhigere Schwankungen, aber auch geringere Ertragschancen.",
    );
  } else if (profile.risiko === "mittel") {
    regeln.push(
      "Mittleres Risiko: ETFs mit einer Risikostufe nahe 3 bis 4 werden bevorzugt; risikoärmere Bausteine können zur Stabilisierung dazukommen.",
    );
  } else {
    regeln.push(
      "Hohes Risiko: Auch schwankungsreichere Aktien-ETFs mit Risikostufe 4 oder 5 sind möglich – Verluste bis zum Totalverlust bleiben möglich.",
    );
  }

  if (prio.has("nachhaltigkeit") || profile.ziel === "nachhaltig") {
    regeln.push(
      "Nachhaltigkeit: ETFs mit Nachhaltigkeitskriterien werden deutlich stärker gewichtet.",
    );
  }
  if (prio.has("kosten")) {
    regeln.push(
      "Geringe Kosten: Die laufenden Kosten pro Jahr (TER) zählen stark; ETFs unter 0,25 % werden besonders bevorzugt.",
    );
  }
  if (profile.horizont === "lang") {
    regeln.push(
      "Horizont 10+ Jahre: Die historische Wertentwicklung der letzten fünf Jahre wird höher gewichtet – als Orientierung, nicht als Prognose.",
    );
  } else if (profile.horizont === "kurz") {
    regeln.push(
      "Kurzer Horizont: Risiko und ruhigere Anleihen-Bausteine werden stärker gewichtet; ein Totalverlust bleibt grundsätzlich möglich.",
    );
  } else {
    regeln.push(
      "Horizont 3 bis 10 Jahre: Chance und Risiko werden ausgewogen gewichtet.",
    );
  }
  if (prio.has("ausschuettungen") || profile.ziel === "dividenden") {
    regeln.push(
      "Ausschüttungen: ETFs, die Erträge auszahlen, werden bevorzugt.",
    );
  }
  if (prio.has("weltweit") || profile.ziel === "breite_streuung") {
    regeln.push(
      "Breite Streuung: Weltweit anlegende Aktien-ETFs werden stärker gewichtet.",
    );
  }
  if (prio.has("schwellenlaender")) {
    regeln.push(
      "Schwellenländer: ETFs mit Schwellenländern werden stärker berücksichtigt – sie schwanken meist stärker.",
    );
  }
  if (profile.ziel === "einzelaktien") {
    regeln.push(
      "Ziel Einzelaktien: Breite Aktien-ETFs dienen als Fundament; eine Analyse einzelner Aktien ist nicht Teil dieser Version.",
    );
  }
  if (regeln.length < 2) {
    regeln.push(
      "Zusätzlich zählen breite Streuung, niedrige Kosten und ein Risikoniveau, das zu deinen Angaben passt.",
    );
  }

  return regeln;
}
