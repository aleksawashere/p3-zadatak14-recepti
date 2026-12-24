import { db } from "@/db";
import { categories } from "@/db/schema";
import { CategoryDto } from "@/shared/types";
import { NextResponse } from "next/server";

// GET /api/categories – sve kategorije, po imenu
export async function GET() {
    const data: CategoryDto[] = await db
        .select({ id: categories.id, name: categories.name })
        .from(categories)
        .orderBy(categories.name);

    return NextResponse.json(data);
}
