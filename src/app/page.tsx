import RecipesClient from "@/components/RecipesClient";
import { CategoryDto } from "@/shared/types";

export default async function Home() {
    const res = await fetch(`${process.env.API_URL}/api/categories`, { cache: "no-store" });
    const categories = (await res.json()) as CategoryDto[];

    return (
        <main className="mx-auto max-w-3xl p-6">
            <h1 className="mb-4 text-2xl font-bold">Recepti</h1>
            <RecipesClient categories={categories} />
        </main>
    );
}
