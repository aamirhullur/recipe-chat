"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface RecipeMessageProps {
	content: string;
}

export function RecipeMessage({ content }: RecipeMessageProps) {
	return (
		<div className="prose prose-neutral dark:prose-invert max-w-none prose-headings:font-semibold prose-h2:text-lg prose-h3:text-base">
			<ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
		</div>
	);
}
