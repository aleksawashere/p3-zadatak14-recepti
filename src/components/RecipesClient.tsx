"use client";

import { CategoryDto } from "@/shared/types";

type Props = { categories: CategoryDto[] };

// ZAHTEV 7: pretraga, izbor kategorije i lista recepata
// ZAHTEV 8: forma RecipeForm i kartica RecipeCard
export default function RecipesClient({ categories }: Props) {
    return <p>Kategorije: {categories.map((c) => c.name).join(", ")}</p>;
}
