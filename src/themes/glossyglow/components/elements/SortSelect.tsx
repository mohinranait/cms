"use client";
import useSelectURLQuery from "@glossyglow/hooks/useSelectURLQuery";

const SortSelect = ({ selectedParams }: { selectedParams?: string }) => {
  const { handleSelectChange, getCurrentValue } = useSelectURLQuery();
  const currentValue = selectedParams ?? getCurrentValue("sort_type") ?? "";

  return (
    <>
      <div className="sort-by-product-wrap flex items-center gap-x-4 gap-y-4">
        <div className="sort-by">
          <span className="">Sort:</span>
        </div>
        <div className="sort-by-dropdown-wrap">
          <select
            className="w-40 md:w-48 text-base text-slate-900 bg-white border border-slate-300 px-3 py-1 focus:outline-0"
            value={currentValue}
            onChange={(e) => handleSelectChange("sort_type", e.target.value)}
          >
            <option value="">Select an option</option>
            <option value="stock_high_low">Stock (High to Low)</option>
            <option value="stock_low_high">Stock (Low to High)</option>
            <option value="new">New</option>
            <option value="best_selling">Best Sell</option>
            <option value="randomly">Random</option>
            <option value="low_high">Price (Low to High)</option>
            <option value="high_low">Price (High to Low)</option>
          </select>
        </div>
      </div>
    </>
  );
};

export default SortSelect;
