"use client";
import type { Category } from "@glossyglow/types/category.type";
import React from "react";
import { useAppDispatch, useAppSelector } from "@glossyglow/store/hooks";
import DrawerLeft from "../elements/DrawerLeft";
import { toggleFilterPanel } from "@glossyglow/store/slices/commonSlice";
import Filter from "../filters/Filter";
import { useMediaQuery } from "@glossyglow/hooks/useMediaQuery";

interface FilterPanelProps {
	category?: Category | null;
}

const FilterPanel = ({ category }: FilterPanelProps) => {
	const isMobile = useMediaQuery("(max-width: 768px)"); // checking for mobile
	//Drawer logics
	const { isFilterPanelOpen, translations } = useAppSelector(
		(state) => state.common
	);
	const dispatch = useAppDispatch();
	const isMobileFilterPanelOpen = !isFilterPanelOpen; // reverse the state for mobile

	if (!isMobile) return null; // will work on mobile only

	return (
		<DrawerLeft
			title={translations["filter"] || "Filter"}
			show={isMobileFilterPanelOpen}
			setShow={() => dispatch(toggleFilterPanel())}
		>
			<div className="p-4 flex flex-col h-[77%]">
				{isMobileFilterPanelOpen && <Filter category={category} />}
			</div>
		</DrawerLeft>
	);
};

export default FilterPanel;
