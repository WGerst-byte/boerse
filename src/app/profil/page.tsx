import type { Metadata } from "next";

import { ProfileView } from "@/components/profile/ProfileView";

export const metadata: Metadata = {
  title: "Profil & Einstellungen",
  description:
    "Verwalte dein Anlegerprofil, wähle das Farbschema und setze lokale Daten bei Finanzpfad zurück.",
};

export default function ProfilePage() {
  return <ProfileView />;
}
