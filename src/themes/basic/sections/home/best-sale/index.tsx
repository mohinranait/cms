
import BestSellSlider from "./BestSellSlider";
import { fetchData } from "@basic/lib/fetch-data";
import type { ApiResponse, Product } from "@basic/types";

const BestSell = async () => {
	const data = await fetchData<ApiResponse<Product[]>>({ api: "product-bestsale" });
	const bestProducts = data?.data || [];

	return <BestSellSlider bestProducts={bestProducts} />;
};

export default BestSell;
