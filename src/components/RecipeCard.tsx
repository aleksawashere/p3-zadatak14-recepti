type Props = {
    title: string;
    minutes: number;
    vegan: boolean;
    category: string;
};

export default function RecipeCard({ title, minutes, vegan, category }: Props) {
    return (
        <div className="rounded-lg border p-4 shadow-sm">
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="text-sm text-gray-500">{category}</p>
            <p className="mt-2">{minutes} min</p>
            {vegan && <span className="mt-2 inline-block rounded bg-green-100 px-2 py-1 text-sm text-green-700">Vegan</span>}
        </div>
    );
}
