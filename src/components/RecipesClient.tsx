"use client";

import RecipeCard from "@/components/RecipeCard";
import RecipeForm from "@/components/RecipeForm";
import { CategoryDto, RecipeDto } from "@/shared/types";
import { useEffect, useState } from "react";

type Props = { categories: CategoryDto[] };

export default function RecipesClient({ categories }: Props) {
    const [recipes, setRecipes] = useState<RecipeDto[]>([]);
    const [q, setQ] = useState("");
    const [categoryId, setCategoryId] = useState("");
    const [reload, setReload] = useState(0);

    useEffect(() => {
        const loadRecipes = async () => {
            const res = await fetch(`/api/recipes?q=${encodeURIComponent(q)}&categoryId=${categoryId}`);
            const data = await res.json();
            setRecipes(data);
        };
        loadRecipes();
    }, [q, categoryId, reload]);

    return (
        <>
            <RecipeForm categories={categories} onCreated={() => setReload(reload + 1)} />

            <div className="mb-4 flex gap-2">
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Pretraga" className="rounded border px-2 py-1" />
                <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="rounded border px-2 py-1">
                    <option value="">Sve kategorije</option>
                    {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                </select>
            </div>

            {recipes.length === 0 ? (
                <p>Nema recepata.</p>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                    {recipes.map((r) => (
                        <RecipeCard key={r.id} title={r.title} minutes={r.minutes} vegan={r.vegan} category={r.category} />
                    ))}
                </div>
            )}
        </>
    );
}
