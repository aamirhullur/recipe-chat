export interface Recipe {
	name: string;
	description: string;
	cookTime: string;
	servings: number;
	difficulty: "Easy" | "Medium" | "Hard";
	ingredients: string[];
	steps: string[];
	tags: string[];
}

export interface NutritionInfo {
	recipeName: string;
	servings: number;
	calories: number;
	protein: number;
	carbs: number;
	fat: number;
	fiber: number;
}

export interface RecipeVariation {
	baseRecipe: string;
	variationType: string;
	substitutions: Array<{
		original: string;
		substitute: string;
		note: string;
	}>;
}
