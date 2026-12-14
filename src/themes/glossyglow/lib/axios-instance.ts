import axios from "axios";
import getToken from "@glossyglow/utils/token";
import { getBrowserStoreConfig } from "@/themes/shared/store-config-client";

const axiosInstance = axios.create();

// axiosInstance.defaults.baseURL = 'http://localhost:5000/';

// Add a request interceptor
axiosInstance.interceptors.request.use(
	function (config) {
		// Base URL and public key of the store being viewed
		const store = getBrowserStoreConfig();
		config.baseURL = store?.ams.baseUrl;
		config.headers.AmsPublickey = store?.ams.publicKey;
		if (!config.headers.authorization) {
			config.headers.authorization = `Bearer ${getToken()}`;
		}
		return config;
	},
	function (error) {
		// Do something with request error
		return Promise.reject(error);
	}
);

// Add a response interceptor
axiosInstance.interceptors.response.use(
	function (response) {
		// Any status code that lie within the range of 2xx cause this function to trigger
		// Do something with response data
		return response;
	},
	function (error) {
		// Any status codes that falls outside the range of 2xx cause this function to trigger
		// Do something with response error
		return Promise.reject(error);
	}
);

export default axiosInstance;
