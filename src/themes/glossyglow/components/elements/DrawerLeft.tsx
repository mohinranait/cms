"use client";

import type { ReactNode } from "react";
import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import useHydrated from "@glossyglow/hooks/useHydrated";
import useLockedBody from "@glossyglow/hooks/useLockedBody";
import { AiOutlineClose } from "react-icons/ai";

interface DrawerLeftProps {
	title?: ReactNode;
	children?: ReactNode;
	show: boolean;
	setShow: (show: boolean) => void;
}

const DrawerLeft = ({ title, children, show, setShow }: DrawerLeftProps) => {
	const mounted = useHydrated();

	useLockedBody(show);

	useEffect(() => {
		if (!show) return;
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") setShow(false);
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [show, setShow]);

	if (!mounted) return null;

	return createPortal(
		<AnimatePresence>
			{show && (
				<div className="fixed inset-0 z-[999] flex">
					{/* Backdrop */}
					<motion.div
						key="drawer-left-backdrop"
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						transition={{ duration: 0.25, ease: "easeOut" }}
						className="fixed inset-0 bg-slate-950/40 backdrop-blur-[2px]"
						onClick={() => setShow(false)}
						aria-hidden="true"
					/>

					{/* Drawer */}
					<motion.aside
						key="drawer-left-panel"
						role="dialog"
						aria-modal="true"
						initial={{ x: "-100%" }}
						animate={{ x: 0 }}
						exit={{ x: "-100%" }}
						transition={{ duration: 0.32, ease: [0.32, 0.72, 0, 1] }}
						className="relative z-10 flex h-[100dvh] w-[86vw] max-w-[360px] lg:max-w-[440px] flex-col bg-white border-r border-slate-200/80"
						tabIndex={-1}
					>
						{/* Header */}
						<div className="flex shrink-0 items-center justify-between px-5 py-3.5 text-slate-900 border-b border-slate-100 bg-white">
							<div className="flex items-center min-w-0">
								{typeof title === "string" ? (
									<h3 className="text-lg font-title font-semibold tracking-tight capitalize truncate">
										{title}
									</h3>
								) : (
									title
								)}
							</div>
							<button
								type="button"
								aria-label="Close drawer"
								className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900 active:scale-95 transition-all duration-150"
								onClick={() => setShow(false)}
							>
								<AiOutlineClose size={16} />
							</button>
						</div>

						{/* Body */}
						<div className="flex-1 overflow-y-auto overscroll-contain">
							{children || (
								<p className="p-5 text-slate-500 text-sm leading-relaxed">
									This is a regular left side drawer
								</p>
							)}
						</div>
					</motion.aside>
				</div>
			)}
		</AnimatePresence>,
		document.body
	);
};

export default DrawerLeft;
