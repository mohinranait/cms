import type { ScriptProps } from "next/script";
import React from "react";
import Script from "next/script";

interface ScriptLoaderProps extends ScriptProps {
	scriptBody?: string | null;
	scriptId?: string;
}

const ScriptLoader = ({ scriptBody, scriptId, ...props }: ScriptLoaderProps) => {
	return scriptBody ? (
		<Script
			id={scriptId || "custom-script"}
			dangerouslySetInnerHTML={{ __html: scriptBody }}
			// strategy="beforeInteractive"
			{...props}
		/>
	) : null;
};

export default ScriptLoader;
