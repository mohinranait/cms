"use client";
import type { Category } from "@glossyglow/types/category.type";
import type { Settings } from "@glossyglow/types/settings.type";
import React from "react";
import Image from "next/image";
import { Link } from "@/themes/shared/navigation";
import { useAppSelector } from "@glossyglow/store/hooks";
import CategoriesMenuList from "../navigation/header/main-nav/CategoriesMenuList";
import LanguageSelector from "../navigation/header/main-nav/LanguageSelector";
import DrawerLeft from "../elements/DrawerLeft";

interface SidebarMenuProps {
	sidebarToggle?: (open?: boolean) => void;
	isSideBarOpen: boolean;
	categories: Category[];
	settings: Settings;
}

const SidebarMenu = ({
	sidebarToggle = () => {},
	isSideBarOpen,
	categories,
	settings,
}: SidebarMenuProps) => {
	const { translations } = useAppSelector((state) => state.common);

	const drawerHeader = settings?.logo ? (
		<Link href="/" onClick={() => sidebarToggle(false)} className="inline-flex items-center">
			<Image
				src={settings.logo}
				alt={settings?.name || "Menu"}
				width={130}
				height={38}
				className="h-8 w-auto object-contain"
			/>
		</Link>
	) : (
		<span className="text-lg font-title font-bold tracking-tight text-slate-900">
			{settings?.name || "Menu"}
		</span>
	);

	return (
		<DrawerLeft
			title={drawerHeader}
			show={isSideBarOpen}
			setShow={(open) => sidebarToggle(open)}
		>
			<div className="flex min-h-full flex-col justify-between bg-white text-slate-800">
				<div className="px-3 py-4">
					<div className="mb-2 flex items-center justify-between px-2.5">
						<span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
							{translations["category"] || "Categories"}
						</span>
						<Link
							href="/categories"
							onClick={() => sidebarToggle(false)}
							className="text-xs font-semibold text-[var(--color-primary)] hover:underline"
						>
							{translations["all-categories"] || "View All"}
						</Link>
					</div>

					<CategoriesMenuList
						setShow={sidebarToggle}
						categories={categories}
						settings={settings}
					/>
				</div>

				<div className="mt-2 border-t border-slate-100 bg-slate-50/70 px-5 pt-4 pb-16">
					<div className="flex items-center justify-between">
						<span className="text-xs font-medium text-slate-500">Language</span>
						<LanguageSelector isFullName={true} />
					</div>
				</div>
			</div>
		</DrawerLeft>
	);
};

export default SidebarMenu;
