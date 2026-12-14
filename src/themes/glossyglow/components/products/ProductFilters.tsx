"use client";
import type { Category } from "@glossyglow/types/category.type";
import React from "react";
import { useAppSelector } from "@glossyglow/store/hooks";
import Filter from "../filters/Filter";

interface ProductFiltersProps {
  category?: Category | null;
}

export default function ProductFilters({ category }: ProductFiltersProps) {
	const { isFilterPanelOpen } = useAppSelector((state) => state.common);
	if (!isFilterPanelOpen) return null;
	return <Filter category={category} />;
}
