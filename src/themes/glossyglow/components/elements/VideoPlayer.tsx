"use client";
import type { ReactPlayerProps } from "react-player";
import dynamic from "next/dynamic";
import { cn } from "@glossyglow/utils";
const ReactPlayer = dynamic(() => import("react-player"), { ssr: false });

interface VideoPlayerProps extends Omit<ReactPlayerProps, "url"> {
	url?: string;
	className?: string;
}

const VideoPlayer = ({ url, className, ...props }: VideoPlayerProps) => {
	return (
		<div className={cn("video-player", className)}>
			<ReactPlayer
				url={url}
				className="overflow-hidden"
				// playing={true}
				{...props}
				width="100%"
				height="100%"
			/>
		</div>
	);
};

export default VideoPlayer;
