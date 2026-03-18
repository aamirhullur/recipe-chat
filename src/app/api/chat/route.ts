import { createOpenRouter } from "@openrouter/ai-sdk-provider";

const openrouter = createOpenRouter({
	apiKey: process.env.OPENROUTER_API_KEY,
});

import {
	convertToModelMessages,
	stepCountIs,
	streamText,
	type UIMessage,
} from "ai";
import { recipeTools } from "@/lib/recipe-tools";

export const maxDuration = 30;

export async function POST(req: Request) {
	const { messages }: { messages: UIMessage[] } = await req.json();

	const result = streamText({
		model: openrouter.chat("minimax/minimax-m2.5:free"),
		system: `You are a friendly and knowledgeable chef assistant.

When users provide ingredients, you MUST call the presentRecipes tool with 2-3 recipe suggestions. Do not write recipes as plain text — always use the tool so they render as cards.

For follow-up questions:
- Calories/nutrition → call getNutritionInfo
- Dietary adaptations (vegan, gluten-free, etc.) → call searchRecipeVariations
- General questions → reply conversationally as text

Keep intros short and warm.`,
		messages: await convertToModelMessages(messages),
		tools: recipeTools,
		stopWhen: stepCountIs(5),
	});

	return result.toUIMessageStreamResponse();
}
