"use client";
import type { AxiosError } from "axios";
import { useEffect } from "react";
import { useAppDispatch } from "@glossyglow/store/hooks";
import { setUser, setUserLoading } from "@glossyglow/store/slices/authSlice";
import axiosInstance from "@glossyglow/lib/axios-instance";
import getToken from "@glossyglow/utils/token";

// The purpose of this component to get the logged user again after page load
const PersistUser = (): null => {
	const dispatch = useAppDispatch();
	useEffect(() => {
		const getUser = async () => {
			if (!getToken()) {
				dispatch(setUser(null));
				return;
			}
			dispatch(setUserLoading(true));
			try {
				const response = await axiosInstance.get(`user`);
				dispatch(setUser(response.data.data));
				dispatch(setUserLoading(false));
			} catch (error) {
				console.log(error);
				// console.log(error);
				dispatch(setUser(null));
				dispatch(setUserLoading(false));
			}
		};
		getUser();
	}, [dispatch]);

	return null;
};

export default PersistUser;
