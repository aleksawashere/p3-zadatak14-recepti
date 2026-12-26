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
    title: varchar({ length: 150 }).notNull(),
    minutes: integer().notNull(),
    vegan: boolean().default(false).notNull(),
    categoryId: uuid("category_id").references(() => categories.id).notNull(),
    createdAt: timestamp("created_at").defaultNow(),
});
