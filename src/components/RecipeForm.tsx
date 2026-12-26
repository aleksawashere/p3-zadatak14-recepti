"use client";

import { CategoryDto } from "@/shared/types";
import { SyntheticEvent, useState } from "react";

type Props = {
    categories: CategoryDto[];
    onCreated: () => void;
};

export default function RecipeForm({ categories, onCreated }: Props) {
    const [title, setTitle] = useState("");
    const [minutes, setMinutes] = useState("");
    const [vegan, setVegan] = useState(false);
    const [categoryId, setCategoryId] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e: SyntheticEvent) => {
        e.preventDefault();
        setError("");

        // ZAHTEV 8: poslati POST sa title, minutes (kao broj), vegan i categoryId
        const res = await fetch("/api/recipes", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title, minutes: Number(minutes), vegan, categoryId }),
        });

        // ZAHTEV 8: neuspeh, upisati poruku iz odgovora u error
        if (!res.ok) {
            const data = await res.json();
            setError(data.error);
            return;
        }

        // ZAHTEV 8: uspeh, isprazniti naziv i vreme i pozvati onCreated
        setTitle("");
        setMinutes("");
        onCreated();
    };

    return (
        <form onSubmit={handleSubmit} className="mb-6 flex flex-wrap items-center gap-2">
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Naziv" className="rounded border px-2 py-1" />
            <input value={minutes} onChange={(e) => setMinutes(e.target.value)} placeholder="Minuta" className="w-24 rounded border px-2 py-1" />
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="rounded border px-2 py-1">
                <option value="">Kategorija</option>
                {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                ))}
            </select>
            <label><input type="checkbox" checked={vegan} onChange={(e) => setVegan(e.target.checked)} /> Vegan</label>
            <button type="submit" className="rounded bg-indigo-600 px-3 py-1 text-white">Dodaj recept</button>
            {error && <p className="w-full text-sm text-red-600">{error}</p>}
        </form>
    );
}
