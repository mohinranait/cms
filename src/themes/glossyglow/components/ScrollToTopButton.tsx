"use client";
import type { Settings } from "@glossyglow/types/settings.type";
import React, { useState, useEffect } from "react";
import { BiArrowToTop } from "react-icons/bi";

interface ScrollToTopButtonProps {
  settings: Settings;
}

const ScrollToTopButton = ({ settings }: ScrollToTopButtonProps) => {
	const [isVisible, setIsVisible] = useState(false);

	const handleScroll = () => {
		const scrollY = window.scrollY;
		setIsVisible(scrollY > 100);
	};

	const scrollToTop = () => {
		window.scrollTo({
			top: 0,
			behavior: "smooth",
		});
	};

	useEffect(() => {
		window.addEventListener("scroll", handleScroll);
		return () => {
			window.removeEventListener("scroll", handleScroll);
		};
	}, []);

	return (
		<>
			{isVisible && (
				<button
					type="button"
					aria-label="Scroll to top"
					className="scroll-to-top-button z-50 fixed right-5 bottom-[140px] lg:bottom-5 rounded-full shadow-lg h-[43px] w-[43px] inline-flex justify-center items-center cursor-pointer border-0 p-0"
					onClick={scrollToTop}
					style={{
						backgroundColor: settings?.colors?.primary,
						color: settings?.colors?.primary_text,
					}}
				>
					<BiArrowToTop size={20} />
				</button>
			)}
		</>
	);
};

export default ScrollToTopButton;
