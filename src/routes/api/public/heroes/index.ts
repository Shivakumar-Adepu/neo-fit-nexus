import { createFileRoute } from "@tanstack/react-router";
import { HEROES } from "@/lib/heroes";
import { heroSummary } from "@/lib/hero-api";

export const Route = createFileRoute("/api/public/heroes/")({
  server: {
    handlers: {
      GET: async () => Response.json({ heroes: HEROES.map(heroSummary) }),
    },
  },
});
