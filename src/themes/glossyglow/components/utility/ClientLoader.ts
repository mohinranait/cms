"use client";
import type { Translations } from "@glossyglow/types/translation.type";
import type { Settings } from "@glossyglow/types/settings.type";
import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@glossyglow/store/hooks";
import {
	// setLocale,
	setSettings,
	setTranslations,
} from "@glossyglow/store/slices/commonSlice";
// import apiSlice from "@glossyglow/store/features/api/apiSlice";

export default function ClientLoader({
	settings: settingsProp,
	translations: translationsProp,
	// locale: localeProp,
}: {
	settings: Settings;
	translations: Translations;
}): null {
	const dispatch = useAppDispatch();
	// console.log(localeProp);
	// const { locale } = useAppSelector((state) => state.common);
	// console.log(locale, "dsdsd");

	useEffect(() => {
		if (settingsProp) {
			try {
				dispatch(setSettings(settingsProp));
			} catch (error) {
				console.log(error);
			}
		}
		if (translationsProp) {
			try {
				dispatch(setTranslations(translationsProp));
			} catch (error) {
				console.log(error); // translations not found
			}
		}

		// if (localeProp !== locale) {
		//   console.log("checking");
		//   try {
		//     dispatch(setLocale(localeProp));
		//     // dispatch(apiSlice.util.resetApiState());
		//     // dispatch(apiSlice.util.invalidateTags(["wishlist"]));
		//   } catch (error) {
		//     console.log(error);
		//   }
		// }
	}, [dispatch, settingsProp, translationsProp]);
	return null;
}
