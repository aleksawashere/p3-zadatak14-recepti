// oblici podataka koje vraćaju rute – koriste ih i rute i komponente
export type CategoryDto = {
    id: string;
    name: string;
};

export type RecipeDto = {
    id: string;
    title: string;
    minutes: number;
    vegan: boolean;
    category: string;
};
