import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { Category } from "@glossyglow/types/category.type";
import type { Settings } from "@glossyglow/types/settings.type";
import type { Translations } from "@glossyglow/types/translation.type";

export interface VideoPlayerConfig {
	url: string;
	className?: string;
	title?: string;
	playing?: boolean;
	controls?: boolean;
}

export interface CommonState {
	isGlobalLoading: boolean;
	locale: string;
	isFilterPanelOpen: boolean;
	settings: Settings | null;
	translations: Translations;
	activeCategory: Category | null;
	videoPlayerConfig: VideoPlayerConfig | undefined;
	isFbPixelInitialized: boolean;
}

export const initialState: CommonState = {
	isGlobalLoading: false,
	locale: "en",
	isFilterPanelOpen: true,
	settings: null,
	translations: {},
	activeCategory: null, //subcategories for navbar
	videoPlayerConfig: { url: "", className: "" }, //All react player config is supported
	isFbPixelInitialized: false,
};

const commonSlice = createSlice({
	name: "common",
	initialState,
	reducers: {
		setGlobalLoader: (state, action: PayloadAction<boolean>) => {
			state.isGlobalLoading = action.payload;
		},
		toggleFilterPanel: (state) => {
			state.isFilterPanelOpen = !state.isFilterPanelOpen;
		},
		setSettings: (state, action: PayloadAction<Settings>) => {
			state.settings = action.payload;
		},
		setTranslations: (state, action: PayloadAction<Translations>) => {
			state.translations = action.payload;
		},
		setLocale: (state, action: PayloadAction<string>) => {
			state.locale = action.payload;
		},
		setFbPixelInitialized: (state, action: PayloadAction<boolean>) => {
			state.isFbPixelInitialized = action.payload;
		},
		setActiveCategory: (state, action: PayloadAction<Category | null>) => {
			state.activeCategory = action.payload;
		},
		startVideoPlayer: (state, action: PayloadAction<VideoPlayerConfig>) => {
			state.videoPlayerConfig = action.payload;
		},
		closeVideoPlayer: (state, action: PayloadAction<VideoPlayerConfig | undefined>) => {
			state.videoPlayerConfig = action.payload;
		},
	},
});

export const {
	setGlobalLoader,
	toggleFilterPanel,
	setSettings,
	setTranslations,
	setLocale,
	setActiveCategory,
	setFbPixelInitialized,
	startVideoPlayer,
	closeVideoPlayer,
} = commonSlice.actions;

export default commonSlice.reducer;
