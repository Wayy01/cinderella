import { randomBytes } from "node:crypto";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../src/db/schema";
import { DEFAULT_SETTINGS } from "../src/lib/settings";
import { hashPassword } from "../src/server/password";

const client = postgres(process.env.DATABASE_URL!, { max: 1 });
const db = drizzle(client, { schema });

const catalog = [
  {
    slug: "colore",
    name: "Colore",
    description:
      "Dal riflesso più discreto alla trasformazione completa, ogni colore nasce da una consulenza e rispetta la fibra del capello.",
    services: [
      {
        slug: "balayage-artistico",
        name: "Balayage artistico",
        durationMin: 180,
        description:
          "Schiariture dipinte a mano libera che seguono il movimento naturale del capello. Luce morbida, profondità e una ricrescita che resta armoniosa nel tempo.",
      },
      {
        slug: "gloss-e-tonalizzanti",
        name: "Gloss e tonalizzanti",
        durationMin: 45,
        description:
          "Un velo di colore che ravviva i riflessi e regala brillantezza. Toni caldi, freddi o naturali, scelti per valorizzare l'incarnato senza stressare il capello.",
      },
      {
        slug: "color-contouring",
        name: "Color contouring",
        durationMin: 150,
        description:
          "Luci e ombre disposte attorno al viso per addolcire i lineamenti e dare equilibrio al taglio. Un colore pensato su misura.",
      },
      {
        slug: "copertura-professionale",
        name: "Copertura professionale",
        durationMin: 90,
        description:
          "Colore pieno e uniforme dalla radice alle punte. Per coprire i capelli bianchi o rinnovare la base con un risultato naturale e luminoso.",
      },
      {
        slug: "radiance-blonde",
        name: "Radiance Blonde",
        durationMin: 300,
        description:
          "Sfumature impercettibili per un biondo pieno, luminoso e senza stacchi di ricrescita.",
      },
    ],
  },
  {
    slug: "taglio-e-piega",
    name: "Taglio e piega",
    description: "Forme pulite, facili da portare ogni giorno, e una piega che dura.",
    services: [
      {
        slug: "taglio-su-misura",
        name: "Taglio",
        durationMin: 45,
        description:
          "Che sia un taglio netto o solo una spuntata, daremo forma a ogni tua esigenza.",
      },
      {
        slug: "piega",
        name: "Piega",
        durationMin: 40,
        description:
          "Liscia, mossa o voluminosa. Una piega curata nei dettagli, che rispetta il capello e resta bella anche il giorno dopo.",
      },
      {
        slug: "taglio-e-piega",
        name: "Taglio e piega",
        durationMin: 75,
        description: "Il servizio completo: lavaggio rilassante, taglio su misura e piega di rifinitura.",
      },
      {
        slug: "acconciatura",
        name: "Acconciatura",
        durationMin: 60,
        description:
          "Raccolti e semi raccolti per cerimonie e serate speciali, studiati insieme a te per accompagnare abito e occasione.",
      },
    ],
  },
  {
    slug: "trattamenti",
    name: "Trattamenti",
    description: "Rituali botanici Philip Martin’s: benessere puro per la cute, luce e morbidezza per le lunghezze.",
    services: [
      {
        slug: "rituale-cute",
        name: "Oxygen Hair Spa",
        durationMin: 45,
        description:
          "Trattamento ossigenante su misura per riequilibrare la cute secca, grassa o con forfora. Purifica con delicatezza, lenisce e ridona respiro e vitalità alle radici.",
      },
      {
        slug: "ricostruzione-profonda",
        name: "FILL — Philip Martin’s",
        durationMin: 45,
        description:
          "Trattamento rimpolpante a base di attivi botanici che ridona materia, corpo ed elasticità alla fibra. I capelli ritrovano subito pienezza, forza e una morbidezza setosa dalle radici alle punte.",
      },
      {
        slug: "rituale-lucentezza",
        name: "Rituale lucentezza",
        durationMin: 30,
        description:
          "Idratazione e luce in un solo gesto. Ideale dopo il colore o quando i capelli chiedono una pausa di benessere.",
      },
      {
        slug: "consulenza-cute-e-capelli",
        name: "Consulenza cute e capelli",
        durationMin: 20,
        description:
          "Un momento di ascolto per osservare cute e capelli da vicino e costruire insieme il percorso di cura più adatto.",
      },
    ],
  },
];

for (const [ci, category] of catalog.entries()) {
  const [row] = await db
    .insert(schema.serviceCategories)
    .values({ slug: category.slug, name: category.name, description: category.description, sort: ci })
    .onConflictDoUpdate({ target: schema.serviceCategories.slug, set: { sort: ci } })
    .returning();

  await db
    .insert(schema.services)
    .values(category.services.map((s, si) => ({ ...s, categoryId: row.id, sort: si })))
    .onConflictDoNothing({ target: schema.services.slug });
}

for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
  await db.insert(schema.settings).values({ key, value }).onConflictDoNothing();
}

const existingAdmins = await db.select({ id: schema.admins.id }).from(schema.admins).limit(1);
if (existingAdmins.length === 0) {
  const password = process.env.ADMIN_PASSWORD ?? randomBytes(9).toString("base64url");
  await db.insert(schema.admins).values({
    username: "admin",
    name: "Silva",
    passwordHash: await hashPassword(password),
  });
  console.log(`Admin created. Username: admin  Password: ${password}`);
} else {
  console.log("Admin already exists, left unchanged.");
}

await client.end();
console.log("Seed complete.");
