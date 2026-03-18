import { tool } from "ai";
import { z } from "zod";
import type { NutritionInfo, Recipe, RecipeVariation } from "@/types/recipe";

const recipeSchema = z.object({
	name: z.string().describe("Recipe name"),
	description: z.string().describe("One-sentence description"),
	cookTime: z.string().describe("Total time e.g. '30 minutes'"),
	servings: z.number().describe("Number of servings"),
	difficulty: z.enum(["Easy", "Medium", "Hard"]),
	ingredients: z
		.array(z.string())
		.describe(
			"Each ingredient as a string with quantity, e.g. '2 cloves garlic, minced'",
		),
	steps: z
		.array(z.string())
		.describe("Each step as a clear instruction sentence"),
	tags: z
		.array(z.string())
		.describe("Short tags like 'Italian', 'High Protein', 'One Pan'"),
});

export const recipeTools = {
	presentRecipes: tool({
		description:
			"Present recipe recommendations to the user. Always call this tool when recommending recipes based on ingredients.",
		inputSchema: z.object({
			recipes: z.array(recipeSchema).min(1).max(3),
			intro: z
				.string()
				.describe("A brief friendly intro sentence before the recipes"),
		}),
		execute: async ({
			recipes,
			intro,
		}: {
			recipes: Recipe[];
			intro: string;
		}) => {
			return { recipes, intro };
		},
	}),
	getNutritionInfo: tool({
		description:
			"Get nutrition information for a recipe per serving. Use this when the user asks about calories, macros, or nutritional content.",
		inputSchema: z.object({
			recipeName: z.string().describe("The name of the recipe"),
			servings: z.number().describe("Number of servings"),
		}),
		execute: async ({
			recipeName,
			servings,
		}: {
			recipeName: string;
			servings: number;
		}): Promise<NutritionInfo> => {
			// Mock nutrition data based on recipe name
			const baseCalories = Math.floor(Math.random() * 300) + 250;
			return {
				recipeName,
				servings,
				calories: baseCalories,
				protein: Math.floor(Math.random() * 20) + 15,
				carbs: Math.floor(Math.random() * 40) + 20,
				fat: Math.floor(Math.random() * 15) + 8,
				fiber: Math.floor(Math.random() * 5) + 2,
			};
		},
	}),

	searchRecipeVariations: tool({
		description:
			"Search for recipe variations and substitutions for dietary adaptations like vegan, gluten-free, dairy-free, etc.",
		inputSchema: z.object({
			baseRecipe: z.string().describe("The original recipe name"),
			variation: z
				.string()
				.describe(
					"The type of dietary variation (e.g., 'vegan', 'gluten-free', 'dairy-free')",
				),
		}),
		execute: async ({
			baseRecipe,
			variation,
		}: {
			baseRecipe: string;
			variation: string;
		}): Promise<RecipeVariation> => {
			const substitutionMap: Record<
				string,
				Array<{ original: string; substitute: string; note: string }>
			> = {
				vegan: [
					{
						original: "chicken",
						substitute: "chickpeas or tofu",
						note: "Press tofu for better texture",
					},
					{
						original: "butter",
						substitute: "olive oil or vegan butter",
						note: "Use equal amounts",
					},
					{
						original: "cream",
						substitute: "coconut cream",
						note: "Full-fat for richness",
					},
					{
						original: "parmesan",
						substitute: "nutritional yeast",
						note: "2 tbsp per serving",
					},
					{
						original: "eggs",
						substitute: "flax eggs (1 tbsp ground flax + 3 tbsp water)",
						note: "Let sit 5 minutes",
					},
				],
				"gluten-free": [
					{
						original: "all-purpose flour",
						substitute: "rice flour or almond flour",
						note: "Add xanthan gum if needed",
					},
					{
						original: "pasta",
						substitute: "rice pasta or chickpea pasta",
						note: "Cook 1-2 min less",
					},
					{
						original: "breadcrumbs",
						substitute: "gluten-free breadcrumbs or crushed rice crackers",
						note: "Toast for better texture",
					},
					{
						original: "soy sauce",
						substitute: "tamari or coconut aminos",
						note: "Same ratio",
					},
				],
				"dairy-free": [
					{
						original: "milk",
						substitute: "oat milk or almond milk",
						note: "Oat milk best for cooking",
					},
					{
						original: "cheese",
						substitute: "cashew cheese or vegan cheese",
						note: "Soak cashews overnight",
					},
					{
						original: "butter",
						substitute: "coconut oil or vegan butter",
						note: "Use equal amounts",
					},
					{
						original: "yogurt",
						substitute: "coconut yogurt",
						note: "Full-fat version recommended",
					},
				],
			};

			const variationKey = variation.toLowerCase();
			const substitutions =
				substitutionMap[variationKey] ||
				substitutionMap.vegan.slice(0, 3).map((s) => ({
					...s,
					note: `Adapted for ${variation}`,
				}));

			return {
				baseRecipe,
				variationType: variation,
				substitutions: substitutions.slice(0, 4),
			};
		},
	}),
};
