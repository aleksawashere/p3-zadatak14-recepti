type Props = {
    // ZAHTEV 8: props title, minutes, vegan i category
    title: string;
    minutes: number;
    vegan: boolean;
    category: string;
};

export default function RecipeCard(props: Props) {
    return (
        <div className="rounded-lg border p-4 shadow-sm">
            {/* ZAHTEV 8: naziv, kategorija, minuti i oznaka za veganske recepte */}
            <h2 className="text-lg font-semibold">{props.title}</h2>
            <p>{props.category}</p>
            <p>{props.minutes} min</p>
            {props.vegan && <p>Vegan</p>}
        </div>
    );
}
