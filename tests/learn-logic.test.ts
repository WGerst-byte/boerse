import test from "node:test";
import assert from "node:assert/strict";

import {
  getLearnOverview,
  getLessonHref,
  getLessonIndex,
  getModuleProgress,
  resolveActiveLessonId,
} from "@/components/learn/learn-logic";
import { getModuleIcon } from "@/components/learn/module-icons";
import { lessonModules, lessons, totalLessons } from "@/lib/content";

test("Modulfortschritt: Bereit, Begonnen und Abgeschlossen", () => {
  const modul = lessonModules[0];
  assert.equal(modul.lektionen.length, 3);

  const leer = getModuleProgress(modul, []);
  assert.equal(leer.completedCount, 0);
  assert.equal(leer.totalCount, 3);
  assert.equal(leer.percent, 0);
  assert.equal(leer.status, "bereit");
  assert.equal(
    leer.totalMinutes,
    modul.lektionen.reduce((summe, lektion) => summe + lektion.dauer_min, 0),
  );

  const erste = getModuleProgress(modul, [modul.lektionen[0].id]);
  assert.equal(erste.completedCount, 1);
  assert.equal(erste.status, "begonnen");
  assert.equal(erste.percent, 33);

  const alle = getModuleProgress(
    modul,
    modul.lektionen.map((lektion) => lektion.id),
  );
  assert.equal(alle.completedCount, 3);
  assert.equal(alle.percent, 100);
  assert.equal(alle.status, "abgeschlossen");
});

test("Modulfortschritt ignoriert fremde und unbekannte Lektions-IDs", () => {
  const modul = lessonModules[0];
  const fremdeLektion = lessonModules[1].lektionen[0].id;
  const fortschritt = getModuleProgress(modul, [
    fremdeLektion,
    "gibt-es-nicht",
    modul.lektionen[1].id,
  ]);
  assert.equal(fortschritt.completedCount, 1);
  assert.equal(fortschritt.status, "begonnen");
});

test("Gesamtfortschritt: Einstieg, Weiterlernen und Quiz", () => {
  const leer = getLearnOverview(lessonModules, []);
  assert.equal(leer.totalCount, totalLessons);
  assert.equal(leer.totalCount, 15);
  assert.equal(leer.completedCount, 0);
  assert.equal(leer.percent, 0);
  assert.equal(leer.totalMinutes, 89);
  assert.equal(leer.cta, "start");
  assert.equal(leer.ctaLabel, "Erste Lektion starten");
  assert.equal(leer.nextLesson?.id, lessons[0].id);
  assert.equal(
    leer.ctaHref,
    getLessonHref(lessons[0].modulId, lessons[0].id),
  );
  assert.match(leer.ctaHref, /^\/lernen\/[a-z0-9-]+\?lektion=[a-z0-9-]+$/);

  // Drei Lektionen erledigt: Die vierte ist die nächste offene.
  const teilweise = getLearnOverview(
    lessonModules,
    lessons.slice(0, 3).map((lektion) => lektion.id),
  );
  assert.equal(teilweise.completedCount, 3);
  assert.equal(teilweise.percent, 20);
  assert.equal(teilweise.cta, "weiter");
  assert.equal(teilweise.ctaLabel, "Weiterlernen");
  assert.equal(teilweise.nextLesson?.id, lessons[3].id);
  assert.equal(teilweise.nextLesson?.position, 1);
  assert.equal(teilweise.nextLesson?.gesamt, 3);
  assert.equal(teilweise.nextLesson?.modulId, lessons[3].modulId);

  // Lücke: erste und dritte erledigt, die zweite bleibt die nächste.
  const luecke = getLearnOverview(lessonModules, [
    lessons[0].id,
    lessons[2].id,
  ]);
  assert.equal(luecke.nextLesson?.id, lessons[1].id);

  const alle = getLearnOverview(
    lessonModules,
    lessons.map((lektion) => lektion.id),
  );
  assert.equal(alle.completedCount, 15);
  assert.equal(alle.percent, 100);
  assert.equal(alle.cta, "quiz");
  assert.equal(alle.ctaLabel, "Quiz starten");
  assert.equal(alle.ctaHref, "/quiz");
  assert.equal(alle.nextLesson, null);
});

test("Gesamtfortschritt ignoriert unbekannte IDs und bleibt stabil", () => {
  const ergebnis = getLearnOverview(lessonModules, [
    "unbekannt",
    "boerse-basics-1",
  ]);
  assert.equal(ergebnis.completedCount, 1);
  assert.equal(ergebnis.cta, "weiter");
  assert.equal(ergebnis.nextLesson?.id, "boerse-basics-2");
});

test("Aktive Lektion: gültiger Deep-Link, erste offene oder erste Lektion", () => {
  const modul = lessonModules[0];
  const [erste, zweite, dritte] = modul.lektionen;

  assert.equal(resolveActiveLessonId(modul, dritte.id, []), dritte.id);
  assert.equal(
    resolveActiveLessonId(modul, dritte.id, [dritte.id]),
    dritte.id,
  );
  assert.equal(
    resolveActiveLessonId(modul, "fremde-lektion", [erste.id]),
    zweite.id,
  );
  assert.equal(resolveActiveLessonId(modul, undefined, []), erste.id);
  assert.equal(
    resolveActiveLessonId(
      modul,
      null,
      modul.lektionen.map((lektion) => lektion.id),
    ),
    erste.id,
  );
  assert.equal(resolveActiveLessonId(undefined, "egal", []), null);
});

test("Lektionsposition und Icon-Zuordnung", () => {
  const modul = lessonModules[0];
  assert.equal(getLessonIndex(modul, modul.lektionen[1].id), 1);
  assert.equal(getLessonIndex(modul, "unbekannt"), -1);

  assert.notEqual(
    getModuleIcon("boerse-basics"),
    getModuleIcon("gibt-es-nicht"),
  );
  assert.equal(
    getModuleIcon("gibt-es-nicht"),
    getModuleIcon("auch-unbekannt"),
  );
});
