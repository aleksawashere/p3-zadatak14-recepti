import { db } from "@/db";
import { categories, recipes } from "@/db/schema";
import { and, eq, ilike } from "drizzle-orm";
import { NextResponse } from "next/server";

// GET /api/recipes?q=...&categoryId=...
export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q");
    const categoryId = searchParams.get("categoryId");

    // uslovi za pretragu i filter; bez parametra se uslov preskače
    const where = and(
        // ZAHTEV 5: naziv sadrži tekst q
        q ? ilike(recipes.title, `%${q}%`) : undefined,
        // ZAHTEV 5: recept je iz kategorije categoryId
        categoryId ? eq(recipes.categoryId, categoryId) : undefined,
    );

    // ZAHTEV 5: vratiti recepte sa imenom kategorije, sortirane po nazivu (200)
    const data = await db
        .select({ id: recipes.id, title: recipes.title, minutes: recipes.minutes, vegan: recipes.vegan, category: categories.name })
        .from(recipes)
        .innerJoin(categories, eq(recipes.categoryId, categories.id))
        .where(where)
        .orderBy(recipes.title);

    return NextResponse.json(data);
}

// POST /api/recipes
export async function POST(req: Request) {
    const { title, minutes, vegan, categoryId } = (await req.json()) as { title: string; minutes: number; vegan: boolean; categoryId: string };

    // ZAHTEV 6: neispravni podaci (400)
    if (!title || !Number.isInteger(minutes) || minutes <= 0 || !categoryId) {
        return NextResponse.json({ error: "Naziv, vreme (pozitivan ceo broj) i kategorija su obavezni" }, { status: 400 });
    }

    const [category] = await db.select().from(categories).where(eq(categories.id, categoryId));
    // ZAHTEV 6: kategorija ne postoji (404)
    if (!category) {
        return NextResponse.json({ error: "Kategorija ne postoji" }, { status: 404 });
    }

    // ZAHTEV 6: upisati recept i vratiti ga (201)
    const [recipe] = await db
        .insert(recipes)
        .values({ title, minutes, vegan, categoryId })
        .returning();

    return NextResponse.json(recipe, { status: 201 });
}
