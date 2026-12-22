import type { Metadata } from "next";

import { WatchlistView } from "@/components/watchlist/WatchlistView";

export const metadata: Metadata = {
  title: "Watchlist",
  description:
    "Deine gemerkten ETFs – lokal auf diesem Gerät gespeichert. Behalte Favoriten im Blick und vergleiche bis zu vier ETFs direkt nebeneinander.",
};

export default function WatchlistPage() {
  return <WatchlistView />;
}
