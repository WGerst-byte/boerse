import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ModuleReader } from "@/components/learn/ModuleReader";
import { getLessonModule, lessonModules } from "@/lib/content";

interface LernmodulPageProps {
  params: { modul: string };
  searchParams?: { [key: string]: string | string[] | undefined };
}

export function generateStaticParams() {
  return lessonModules.map((modul) => ({ modul: modul.id }));
}

export function generateMetadata({
  params,
}: {
  params: { modul: string };
}): Metadata {
  const modul = getLessonModule(params.modul);
  if (!modul) {
    return { title: "Modul nicht gefunden" };
  }
  return {
    title: `${modul.titel} – Lernbereich`,
    description: modul.beschreibung,
  };
}

export default function LernmodulPage({
  params,
  searchParams,
}: LernmodulPageProps) {
  const modul = getLessonModule(params.modul);
  if (!modul) {
    notFound();
  }

  // Nur Lektions-IDs akzeptieren, die wirklich zu diesem Modul gehören.
  const gewuenschteLektion = searchParams?.lektion;
  const initialLessonId =
    typeof gewuenschteLektion === "string" &&
    modul.lektionen.some((lektion) => lektion.id === gewuenschteLektion)
      ? gewuenschteLektion
      : undefined;

  return (
    <ModuleReader moduleId={modul.id} initialLessonId={initialLessonId} />
  );
}
