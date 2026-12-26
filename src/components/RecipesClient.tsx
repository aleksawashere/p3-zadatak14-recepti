"use client";

import RecipeCard from "@/components/RecipeCard";
import RecipeForm from "@/components/RecipeForm";
import { CategoryDto, RecipeDto } from "@/shared/types";
import { useEffect, useState } from "react";

type Props = { categories: CategoryDto[] };

export default function RecipesClient({ categories }: Props) {
    const [q, setQ] = useState("");
    const [categoryId, setCategoryId] = useState("");
    // ZAHTEV 7: stanje recipes

    const handleLoad = async () => {
        // ZAHTEV 7: učitati recepte, uz parametre q i categoryId

    };

    // poziva se na početku i svaki put kada se promeni pretraga ili kategorija
    useEffect(() => {
        // ZAHTEV 7: pozvati handleLoad

    }, [q, categoryId]);

    return (
        <>
            {/* ZAHTEV 8: forma RecipeForm; posle dodavanja ponovo učitati recepte */}
            <div className="mb-4 flex gap-2">
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Pretraga" className="rounded border px-2 py-1" />
                <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="rounded border px-2 py-1">
                    <option value="">Sve kategorije</option>
                    {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                </select>
            </div>
            {/* ZAHTEV 7: tekst kada nema recepata */}
            <div className="grid gap-4 sm:grid-cols-2">
                {/* ZAHTEV 8: prikazati svaki recept komponentom RecipeCard */}
            </div>
        </>
    );
}
