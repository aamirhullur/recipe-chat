"use client";

import { useChat } from "@ai-sdk/react";
import { isStaticToolUIPart, isTextUIPart, type UIMessage } from "ai";
import { ChefHat, Send, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { RecipeMessage } from "./recipe-message";
import { RecipeToolResult } from "./recipe-tool-result";

const SUGGESTIONS = [
	"I have chicken, garlic, lemon, and rosemary",
	"I have pasta, tomatoes, basil, and mozzarella",
	"I have salmon, ginger, soy sauce, and sesame",
	"I have eggs, spinach, feta, and onions",
];

export function RecipeChat() {
	const { messages, status, sendMessage, stop } = useChat();
	const [input, setInput] = useState("");

	const isLoading = status === "streaming" || status === "submitted";
	const scrollRef = useRef<HTMLDivElement>(null);

	// biome-ignore lint/correctness/useExhaustiveDependencies: scroll on message changes
	useEffect(() => {
		if (scrollRef.current) {
			scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
		}
	}, [messages]);

	const handleSend = () => {
		if (!input.trim() || isLoading) return;
		sendMessage({ text: input });
		setInput("");
	};

	const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
		if (e.key === "Enter" && !e.shiftKey) {
			e.preventDefault();
			handleSend();
		}
	};

	const handleSuggestion = (suggestion: string) => {
		sendMessage({ text: suggestion });
	};

	return (
		<div className="flex flex-col h-full">
			{/* Messages area */}
			<div ref={scrollRef} className="flex-1 overflow-y-auto pr-4">
				{messages.length === 0 ? (
					<EmptyState onSuggestion={handleSuggestion} />
				) : (
					<div className="space-y-6 py-4">
						{messages.map((message) => (
							<MessageItem key={message.id} message={message} />
						))}
						{isLoading && messages[messages.length - 1]?.role === "user" && (
							<div className="flex gap-3">
								<div className="w-8 h-8 rounded-full bg-orange-100 dark:bg-orange-900 flex items-center justify-center flex-shrink-0">
									<ChefHat className="w-4 h-4 text-orange-600 dark:text-orange-400" />
								</div>
								<div className="flex-1 pt-1">
									<p className="text-sm text-muted-foreground animate-pulse">
										Chef is thinking...
									</p>
								</div>
							</div>
						)}
					</div>
				)}
			</div>

			<Separator className="my-4" />

			{/* Input area */}
			<div className="flex gap-2 items-end">
				<textarea
					className="flex-1 min-h-[80px] max-h-[200px] resize-none rounded-xl border border-input bg-background px-4 py-3 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
					placeholder="List your ingredients (e.g., chicken, garlic, lemon...)"
					value={input}
					onChange={(e) => setInput(e.target.value)}
					onKeyDown={handleKeyDown}
					disabled={isLoading}
				/>
				{isLoading ? (
					<Button
						size="icon"
						variant="outline"
						onClick={stop}
						className="h-[80px] w-12 rounded-xl"
						aria-label="Stop generating"
					>
						<Square className="w-4 h-4" />
					</Button>
				) : (
					<Button
						size="icon"
						onClick={handleSend}
						disabled={!input.trim()}
						className="h-[80px] w-12 rounded-xl bg-orange-500 hover:bg-orange-600 text-white"
						aria-label="Send message"
					>
						<Send className="w-4 h-4" />
					</Button>
				)}
			</div>
		</div>
	);
}

function MessageItem({ message }: { message: UIMessage }) {
	const isUser = message.role === "user";

	// Extract text content from parts
	const textParts = message.parts.filter(isTextUIPart);
	const toolParts = message.parts.filter(isStaticToolUIPart);

	return (
		<div className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
			{!isUser && (
				<div className="w-8 h-8 rounded-full bg-orange-100 dark:bg-orange-900 flex items-center justify-center flex-shrink-0 mt-1">
					<ChefHat className="w-4 h-4 text-orange-600 dark:text-orange-400" />
				</div>
			)}
			<div className={`flex-1 max-w-[85%] ${isUser ? "flex justify-end" : ""}`}>
				{isUser ? (
					<div className="rounded-2xl rounded-tr-sm bg-orange-500 text-white px-4 py-3 text-sm">
						{textParts.map((p, i) => (
							// biome-ignore lint/suspicious/noArrayIndexKey: static list
							<span key={i}>{p.text}</span>
						))}
					</div>
				) : (
					<div className="space-y-2">
						{textParts.map((p, i) =>
							p.text ? (
								// biome-ignore lint/suspicious/noArrayIndexKey: static list
								<RecipeMessage key={i} content={p.text} />
							) : null,
						)}
						{toolParts.map((part) => (
							<RecipeToolResult
								key={part.toolCallId}
								part={{
									toolName: part.type.replace("tool-", ""),
									state: part.state,
									output: "output" in part ? part.output : undefined,
									toolCallId: part.toolCallId,
								}}
							/>
						))}
					</div>
				)}
			</div>
			{isUser && (
				<div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0 mt-1">
					<span className="text-xs font-medium">You</span>
				</div>
			)}
		</div>
	);
}

function EmptyState({
	onSuggestion,
}: {
	onSuggestion: (suggestion: string) => void;
}) {
	return (
		<div className="flex flex-col items-center justify-center h-full min-h-[400px] gap-6 text-center py-12">
			<div className="w-16 h-16 rounded-2xl bg-orange-100 dark:bg-orange-900 flex items-center justify-center">
				<ChefHat className="w-8 h-8 text-orange-600 dark:text-orange-400" />
			</div>
			<div>
				<h2 className="text-xl font-semibold mb-2">
					What&apos;s in your kitchen?
				</h2>
				<p className="text-muted-foreground text-sm max-w-md">
					Tell me what ingredients you have and I&apos;ll suggest delicious
					recipes you can make right now.
				</p>
			</div>
			<div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-lg">
				{SUGGESTIONS.map((suggestion) => (
					<button
						key={suggestion}
						type="button"
						onClick={() => onSuggestion(suggestion)}
						className="text-left rounded-xl border border-border bg-card px-4 py-3 text-sm hover:bg-accent hover:border-orange-300 transition-colors cursor-pointer"
					>
						{suggestion}
					</button>
				))}
			</div>
		</div>
	);
}
