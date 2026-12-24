import { db } from "@/db";
import { categories, recipes } from "@/db/schema";
import { RecipeDto } from "@/shared/types";
import { and, eq, ilike } from "drizzle-orm";
import { NextResponse } from "next/server";

// GET /api/recipes?q=...&categoryId=... – recepti po nazivu, uz pretragu i filter
export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q");
    const categoryId = searchParams.get("categoryId");

    const data: RecipeDto[] = await db
        .select({ id: recipes.id, title: recipes.title, minutes: recipes.minutes, vegan: recipes.vegan, category: categories.name })
        .from(recipes)
        .innerJoin(categories, eq(recipes.categoryId, categories.id))
        .where(and(
            q ? ilike(recipes.title, `%${q}%`) : undefined,
            categoryId ? eq(recipes.categoryId, categoryId) : undefined,
        ))
        .orderBy(recipes.title);

    return NextResponse.json(data);
}

type NewRecipe = { title?: string; minutes?: number; vegan?: boolean; categoryId?: string };

// POST /api/recipes – nov recept: 400 / 404 / 201
export async function POST(req: Request) {
    const { title, minutes, vegan, categoryId } = (await req.json()) as NewRecipe;

    if (!title?.trim() || !Number.isInteger(minutes) || (minutes as number) <= 0 || !categoryId) {
        return NextResponse.json({ error: "Naziv, vreme (pozitivan ceo broj) i kategorija su obavezni" }, { status: 400 });
    }

    const [category] = await db.select().from(categories).where(eq(categories.id, categoryId));
    if (!category) {
        return NextResponse.json({ error: "Kategorija ne postoji" }, { status: 404 });
    }

    const [recipe] = await db
        .insert(recipes)
        .values({ title: title.trim(), minutes: minutes as number, vegan: vegan === true, categoryId })
        .returning();

    return NextResponse.json(recipe, { status: 201 });
}
