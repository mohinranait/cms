"use client";
import { useEffect } from "react";
import { useAppDispatch } from "@glossyglow/store/hooks";
import { setPromotionFlags } from "@glossyglow/store/slices/cartSlice";
import usePromotionFlags from "@glossyglow/hooks/usePromotionFlags";

// Keeps the cart in step with the promotion features that are on for this business
const PromotionSync = (): null => {
	const dispatch = useAppDispatch();
	const flags = usePromotionFlags();

	useEffect(() => {
		dispatch(setPromotionFlags(flags));
	}, [flags, dispatch]);

	return null;
};

export default PromotionSync;
