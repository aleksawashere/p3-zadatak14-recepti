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
        // ZAHTEV 5: recept je iz kategorije categoryId
    );

    // ZAHTEV 5: vratiti recepte sa imenom kategorije, sortirane po nazivu (200)

}

// POST /api/recipes
export async function POST(req: Request) {
    const { title, minutes, vegan, categoryId } = (await req.json()) as { title: string; minutes: number; vegan: boolean; categoryId: string };

    // ZAHTEV 6: neispravni podaci (400)


    const [category] = await db.select().from(categories).where(eq(categories.id, categoryId));
    // ZAHTEV 6: kategorija ne postoji (404)


    // ZAHTEV 6: upisati recept i vratiti ga (201)

}
