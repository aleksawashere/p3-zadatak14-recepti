import { boolean, integer, pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

// kategorije – postoje u pripremi
export const categories = pgTable("categories", {
    id: uuid().primaryKey().defaultRandom(),
    name: varchar({ length: 100 }).notNull(),
    createdAt: timestamp("created_at").defaultNow(),
});

// recipes: tabela za zahtev 4
export const recipes = pgTable("recipes", {
    id: uuid().primaryKey().defaultRandom(),
    // ZAHTEV 4: kolone title, minutes, vegan, categoryId i createdAt
});
