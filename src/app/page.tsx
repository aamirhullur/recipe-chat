import { ChefHat } from "lucide-react";
import { RecipeChat } from "@/components/recipe-chat";

export default function Home() {
	return (
		<main className="h-screen flex flex-col bg-background overflow-hidden">
			<header className="border-b shrink-0">
				<div className="max-w-5xl mx-auto px-4 py-4 flex items-center gap-3">
					<div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center">
						<ChefHat className="w-4 h-4 text-white" />
					</div>
					<div>
						<h1 className="font-semibold text-sm">Recipe Chef</h1>
						<p className="text-xs text-muted-foreground">Powered by Claude</p>
					</div>
				</div>
			</header>
			<div className="flex-1 overflow-hidden max-w-5xl w-full mx-auto px-4 py-6">
				<RecipeChat />
			</div>
		</main>
	);
}
