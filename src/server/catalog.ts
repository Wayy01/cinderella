import "server-only";
import { asc, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db, schema } from "@/db";
import { DEFAULT_SETTINGS, type SalonSettings } from "@/lib/settings";

export const TAGS = {
  settings: "settings",
  catalog: "catalog",
  closures: "closures",
} as const;

export type CatalogService = {
  id: number;
  slug: string;
  name: string;
  description: string;
  durationMin: number;
  priceCents: number | null;
  priceFrom: boolean;
};

export type CatalogCategory = {
  id: number;
  slug: string;
  name: string;
  description: string;
  services: CatalogService[];
};

export async function getSettings(): Promise<SalonSettings> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.settings);

  const rows = await db.select().from(schema.settings);
  const stored = Object.fromEntries(rows.map((r) => [r.key, r.value])) as Partial<SalonSettings>;
  return {
    hours: stored.hours ?? DEFAULT_SETTINGS.hours,
    booking: {
      slotInterval: stored.booking?.slotInterval ?? DEFAULT_SETTINGS.booking.slotInterval,
      capacity: stored.booking?.capacity ?? DEFAULT_SETTINGS.booking.capacity,
    },
    contact: { ...DEFAULT_SETTINGS.contact, ...stored.contact },
  };
}

/** Active services grouped by category, in the order set in the dashboard. */
export async function getCatalog(): Promise<CatalogCategory[]> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.catalog);

  const [categories, services] = await Promise.all([
    db.select().from(schema.serviceCategories).orderBy(asc(schema.serviceCategories.sort)),
    db
      .select()
      .from(schema.services)
      .where(eq(schema.services.active, true))
      .orderBy(asc(schema.services.sort), asc(schema.services.id)),
  ]);

  return categories
    .map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      description: c.description,
      services: services
        .filter((s) => s.categoryId === c.id)
        .map((s) => ({
          id: s.id,
          slug: s.slug,
          name: s.name,
          description: s.description,
          durationMin: s.durationMin,
          priceCents: s.priceCents,
          priceFrom: s.priceFrom,
        })),
    }))
    .filter((c) => c.services.length > 0);
}

export async function getClosures(): Promise<
  { id: number; startDate: string; endDate: string; reason: string }[]
> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.closures);

  return db.select().from(schema.closures).orderBy(asc(schema.closures.startDate));
}
