import type { HTMLAttributes } from "react";
import React from "react";
import { twMerge } from "tailwind-merge";

interface ViewHTMLProps extends HTMLAttributes<HTMLDivElement> {
	htmlText?: string | null;
	className?: string;
}

const ViewHTML = ({ htmlText, className, ...props }: ViewHTMLProps) => {
	return htmlText ? (
		<div
			className={twMerge("view-html prose max-w-none", className)}
			dangerouslySetInnerHTML={{ __html: htmlText }}
			{...props}
		/>
	) : null;
};

export default ViewHTML;
