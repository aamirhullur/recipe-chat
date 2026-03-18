"use client";

import { ChefHat, Clock, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { NutritionInfo, Recipe, RecipeVariation } from "@/types/recipe";

interface ToolPart {
	toolName: string;
	state: string;
	output?: unknown;
	toolCallId: string;
}

interface RecipeToolResultProps {
	part: ToolPart;
}

export function RecipeToolResult({ part }: RecipeToolResultProps) {
	if (part.state !== "output-available") {
		return (
			<p className="text-sm text-muted-foreground italic animate-pulse">
				Looking that up...
			</p>
		);
	}

	if (part.toolName === "presentRecipes") {
		const data = part.output as { recipes: Recipe[]; intro: string };
		return <RecipesDisplay recipes={data.recipes} intro={data.intro} />;
	}

	if (part.toolName === "getNutritionInfo") {
		const data = part.output as NutritionInfo;
		return <NutritionCard data={data} />;
	}

	if (part.toolName === "searchRecipeVariations") {
		const data = part.output as RecipeVariation;
		return <VariationCard data={data} />;
	}

	return null;
}

function RecipesDisplay({
	recipes,
	intro,
}: {
	recipes: Recipe[];
	intro: string;
}) {
	return (
		<div className="space-y-3 my-2">
			{intro && <p className="text-sm text-muted-foreground">{intro}</p>}
			{recipes.map((recipe) => (
				<RecipeCard key={recipe.name} recipe={recipe} />
			))}
		</div>
	);
}

const difficultyColor = {
	Easy: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400",
	Medium:
		"bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400",
	Hard: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400",
};

function RecipeCard({ recipe }: { recipe: Recipe }) {
	return (
		<Card className="border-orange-200 dark:border-orange-900/50 overflow-hidden">
			<CardHeader className="pb-3 bg-orange-50/50 dark:bg-orange-950/20">
				<div className="flex items-start justify-between gap-2">
					<CardTitle className="text-base font-semibold leading-tight">
						{recipe.name}
					</CardTitle>
					<span
						className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 ${difficultyColor[recipe.difficulty]}`}
					>
						{recipe.difficulty}
					</span>
				</div>
				<p className="text-sm text-muted-foreground">{recipe.description}</p>
				<div className="flex items-center gap-4 pt-1">
					<span className="flex items-center gap-1.5 text-xs text-muted-foreground">
						<Clock className="w-3.5 h-3.5" />
						{recipe.cookTime}
					</span>
					<span className="flex items-center gap-1.5 text-xs text-muted-foreground">
						<Users className="w-3.5 h-3.5" />
						{recipe.servings} servings
					</span>
					<span className="flex items-center gap-1.5 text-xs text-muted-foreground">
						<ChefHat className="w-3.5 h-3.5" />
						{recipe.tags.slice(0, 2).join(" · ")}
					</span>
				</div>
			</CardHeader>
			<CardContent className="pt-3 pb-4">
				<Tabs defaultValue="ingredients">
					<TabsList className="h-8 w-full">
						<TabsTrigger value="ingredients" className="flex-1 text-xs">
							Ingredients ({recipe.ingredients.length})
						</TabsTrigger>
						<TabsTrigger value="steps" className="flex-1 text-xs">
							Steps ({recipe.steps.length})
						</TabsTrigger>
					</TabsList>
					<TabsContent value="ingredients" className="mt-3">
						<ul className="space-y-1.5">
							{recipe.ingredients.map((ing, i) => (
								// biome-ignore lint/suspicious/noArrayIndexKey: static list
								<li key={i} className="flex items-start gap-2 text-sm">
									<span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-orange-400 shrink-0" />
									{ing}
								</li>
							))}
						</ul>
					</TabsContent>
					<TabsContent value="steps" className="mt-3">
						<ol className="space-y-3">
							{recipe.steps.map((step, i) => (
								// biome-ignore lint/suspicious/noArrayIndexKey: static list
								<li key={i} className="flex items-start gap-3 text-sm">
									<span className="shrink-0 w-5 h-5 rounded-full bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-400 text-xs font-semibold flex items-center justify-center">
										{i + 1}
									</span>
									{step}
								</li>
							))}
						</ol>
					</TabsContent>
				</Tabs>
			</CardContent>
		</Card>
	);
}

function NutritionCard({ data }: { data: NutritionInfo }) {
	const stats = [
		{ label: "Calories", value: data.calories, unit: "kcal" },
		{ label: "Protein", value: data.protein, unit: "g" },
		{ label: "Carbs", value: data.carbs, unit: "g" },
		{ label: "Fat", value: data.fat, unit: "g" },
		{ label: "Fiber", value: data.fiber, unit: "g" },
	];

	return (
		<Card className="my-3 border-orange-200 dark:border-orange-900">
			<CardHeader className="pb-2">
				<CardTitle className="text-sm font-semibold flex items-center gap-2">
					<span>Nutrition Info &mdash; {data.recipeName}</span>
					<Badge variant="secondary">
						{data.servings} serving{data.servings !== 1 ? "s" : ""}
					</Badge>
				</CardTitle>
			</CardHeader>
			<CardContent>
				<div className="grid grid-cols-5 gap-2">
					{stats.map((stat) => (
						<div
							key={stat.label}
							className="flex flex-col items-center rounded-lg bg-muted p-2 text-center"
						>
							<span className="text-lg font-bold tabular-nums">
								{stat.value}
							</span>
							<span className="text-xs text-muted-foreground">{stat.unit}</span>
							<span className="text-xs font-medium">{stat.label}</span>
						</div>
					))}
				</div>
			</CardContent>
		</Card>
	);
}

function VariationCard({ data }: { data: RecipeVariation }) {
	return (
		<Card className="my-3 border-green-200 dark:border-green-900">
			<CardHeader className="pb-2">
				<CardTitle className="text-sm font-semibold flex items-center gap-2">
					<span>{data.baseRecipe}</span>
					<Badge variant="outline" className="capitalize">
						{data.variationType}
					</Badge>
				</CardTitle>
			</CardHeader>
			<CardContent>
				<p className="text-xs text-muted-foreground mb-3">
					Ingredient substitutions:
				</p>
				<div className="space-y-2">
					{data.substitutions.map((sub, i) => (
						<div
							// biome-ignore lint/suspicious/noArrayIndexKey: static list
							key={i}
							className="flex flex-col gap-0.5 rounded-md bg-muted px-3 py-2 text-sm"
						>
							<div className="flex items-center gap-2">
								<span className="line-through text-muted-foreground text-xs">
									{sub.original}
								</span>
								<span className="text-xs">&rarr;</span>
								<span className="font-medium">{sub.substitute}</span>
							</div>
							<span className="text-xs text-muted-foreground">{sub.note}</span>
						</div>
					))}
				</div>
			</CardContent>
		</Card>
	);
}
