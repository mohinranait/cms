"use client";
import { useStoreConfig, useThemeSetting } from "@/themes/shared/store-config-client";
import type { Category } from "@glossyglow/types/category.type";
import type { Settings } from "@glossyglow/types/settings.type";
import { Link } from "@/themes/shared/navigation";
import Image from "next/image";
import React, { useState } from "react";
import { useParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { FiChevronDown, FiChevronRight } from "react-icons/fi";
import { cn } from "@glossyglow/utils";

interface CategoriesMenuListProps {
	setShow: (show: boolean) => void;
	categories: Category[];
	settings: Settings;
}

const CategoriesMenuList = ({
	setShow,
	categories,
	settings,
}: CategoriesMenuListProps) => {
	const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
	const [selectedSubCategory, setSelectedSubCategory] = useState<number | null>(null);
	const { category_slug } = useParams<{ category_slug?: string }>();
	const sortType = useThemeSetting("defaultSort", "new");

	const handleToggleCategory = (categoryId: number) => {
		setSelectedCategory((prev) => (prev === categoryId ? null : categoryId));
		setSelectedSubCategory(null);
	};

	const handleToggleSubCategory = (subCategoryId: number) => {
		setSelectedSubCategory((prev) =>
			prev === subCategoryId ? null : subCategoryId
		);
	};

	return (
		<nav aria-label="Mobile categories" className="w-full">
			<ul className="divide-y divide-slate-100">
				{categories?.map((category) => {
					const hasChildren = (category.child_categories?.length || 0) > 0;
					const isExpanded = category.id === selectedCategory;
					const isActive = category.slug === category_slug;

					return (
						<li key={category.id} className="py-0.5">
							<div
								className={cn(
									"flex items-center justify-between gap-2 rounded-xl px-2 py-1.5 transition-colors duration-150",
									isExpanded || isActive
										? "bg-slate-50"
										: "hover:bg-slate-50/80"
								)}
							>
								<Link
									onClick={() => setShow(false)}
									href={`/categories/${category.slug}?sort_type=${sortType}`}
									className="flex min-w-0 flex-1 items-center gap-3 py-1"
								>
									<span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-100 bg-white">
										{category.icon ? (
											<Image
												src={category.icon}
												alt={category.category_name}
												width={32}
												height={32}
												className="h-full w-full object-cover"
											/>
										) : (
											<span className="text-xs font-semibold uppercase text-slate-400">
												{category.category_name?.charAt(0) || "•"}
											</span>
										)}
									</span>
									<span
										className={cn(
											"truncate text-[14px] font-medium transition-colors",
											isActive || isExpanded
												? "font-semibold text-[var(--color-primary)]"
												: "text-slate-800"
										)}
									>
										{category.category_name}
									</span>
								</Link>

								{hasChildren && (
									<button
										type="button"
										onClick={() => handleToggleCategory(category.id)}
										aria-expanded={isExpanded}
										aria-label={`Toggle ${category.category_name} subcategories`}
										className={cn(
											"flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors duration-150",
											isExpanded
												? "bg-white text-[var(--color-primary)]"
												: "text-slate-400 hover:bg-slate-100 hover:text-slate-700"
										)}
									>
										<FiChevronDown
											size={17}
											className={cn(
												"transition-transform duration-200",
												isExpanded && "rotate-180"
											)}
										/>
									</button>
								)}
							</div>

							<AnimatePresence initial={false}>
								{hasChildren && isExpanded && (
									<motion.div
										initial={{ height: 0, opacity: 0 }}
										animate={{ height: "auto", opacity: 1 }}
										exit={{ height: 0, opacity: 0 }}
										transition={{
											duration: 0.24,
											ease: [0.33, 1, 0.68, 1],
										}}
										className="overflow-hidden"
									>
										<ul className="my-1.5 ml-5 space-y-0.5 border-l border-slate-200/80 pl-3">
											{category.child_categories?.map((subCategory) => {
												const hasSubChildren =
													(subCategory.child_categories?.length || 0) > 0;
												const isSubExpanded =
													subCategory.id === selectedSubCategory;
												const isSubActive =
													subCategory.slug === category_slug;

												return (
													<li key={subCategory.id}>
														<div
															className={cn(
																"flex items-center justify-between gap-1 rounded-lg px-2 py-1 transition-colors duration-150",
																isSubExpanded || isSubActive
																	? "bg-slate-50"
																	: "hover:bg-slate-50/80"
															)}
														>
															<Link
																onClick={() => setShow(false)}
																href={`/categories/${subCategory.slug}?sort_type=${sortType}`}
																className={cn(
																	"min-w-0 flex-1 truncate py-1.5 text-[13.5px] font-medium transition-colors",
																	isSubActive || isSubExpanded
																		? "font-semibold text-[var(--color-primary)]"
																		: "text-slate-600 hover:text-slate-900"
																)}
															>
																{subCategory.category_name}
															</Link>

															{hasSubChildren && (
																<button
																	type="button"
																	onClick={() =>
																		handleToggleSubCategory(subCategory.id)
																	}
																	aria-expanded={isSubExpanded}
																	aria-label={`Toggle ${subCategory.category_name} items`}
																	className={cn(
																		"flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors",
																		isSubExpanded
																			? "text-[var(--color-primary)]"
																			: "text-slate-400 hover:bg-slate-100 hover:text-slate-700"
																	)}
																>
																	<FiChevronDown
																		size={15}
																		className={cn(
																			"transition-transform duration-200",
																			isSubExpanded && "rotate-180"
																		)}
																	/>
																</button>
															)}
														</div>

														<AnimatePresence initial={false}>
															{hasSubChildren && isSubExpanded && (
																<motion.div
																	initial={{ height: 0, opacity: 0 }}
																	animate={{ height: "auto", opacity: 1 }}
																	exit={{ height: 0, opacity: 0 }}
																	transition={{
																		duration: 0.2,
																		ease: [0.33, 1, 0.68, 1],
																	}}
																	className="overflow-hidden"
																>
																	<ul className="my-1 ml-2.5 space-y-0.5 border-l border-slate-200/70 pl-3">
																		{subCategory.child_categories?.map(
																			(childCategory) => {
																				const isChildActive =
																					childCategory.slug === category_slug;

																				return (
																					<li key={childCategory.id}>
																						<Link
																							onClick={() => setShow(false)}
																							href={`/categories/${childCategory.slug}?sort_type=${sortType}`}
																							className={cn(
																								"block truncate rounded-md px-2 py-1.5 text-[13px] transition-colors",
																								isChildActive
																									? "bg-slate-50 font-semibold text-[var(--color-primary)]"
																									: "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
																							)}
																						>
																							{childCategory.category_name}
																						</Link>
																					</li>
																				);
																			}
																		)}
																	</ul>
																</motion.div>
															)}
														</AnimatePresence>
													</li>
												);
											})}
										</ul>
									</motion.div>
								)}
							</AnimatePresence>
						</li>
					);
				})}
			</ul>

			{/* Extra pages */}
			{settings?.header_page?.length > 0 && (
				<div className="mt-4 border-t border-slate-100 pt-4">
					<span className="mb-1.5 block px-2.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
						Explore
					</span>
					<ul className="space-y-0.5">
						{settings.header_page.map((extraPage, idx) => (
							<li key={`${extraPage.path}-${idx}`}>
								<Link
									onClick={() => setShow(false)}
									href={extraPage.path}
									title={extraPage.name}
									className="flex items-center justify-between rounded-xl px-2.5 py-2.5 text-[13.5px] font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
								>
									<span className="truncate capitalize">{extraPage.name}</span>
									<FiChevronRight size={15} className="shrink-0 text-slate-400" />
								</Link>
							</li>
						))}
					</ul>
				</div>
			)}
		</nav>
	);
};

export default CategoriesMenuList;
