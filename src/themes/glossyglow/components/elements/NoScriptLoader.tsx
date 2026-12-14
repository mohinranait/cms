import type { HTMLAttributes } from "react";
import React from "react";
import Script from "next/script";

interface NoScriptLoaderProps extends HTMLAttributes<HTMLElement> {
	scriptBody?: string | null;
	scriptId?: string;
}

const NoScriptLoader = ({ scriptBody, scriptId, ...props }: NoScriptLoaderProps) => {
	return scriptBody ? (
		<noscript
			id={scriptId || "custom-no-script"}
			dangerouslySetInnerHTML={{ __html: scriptBody }}
			// strategy="beforeInteractive"
			{...props}
		/>
	) : null;
};

export default NoScriptLoader;
