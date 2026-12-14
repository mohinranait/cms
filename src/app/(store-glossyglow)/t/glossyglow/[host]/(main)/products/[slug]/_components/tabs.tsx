"use client";

import type { ProductDetails } from "@glossyglow/types/product.type";
import React, { useState } from "react";
import Description from "./Description";
import Specifications from "./Specifications";
import ReturnPolicy from "./ReturnPolicy";

const Tabs = ({ product }: { product?: ProductDetails }) => {
  const [activeTab, setActiveTab] = useState("specifications");
  const tabs = [
    {
      id: "specifications",
      label: "Specifications",
    },
    {
      id: "description",
      label: "Description",
    },
    {
      id: "return",
      label: "Return",
    },
  ];

  return (
    <div className="border">
      <ul className="flex border-b justify-center items-center flex-wrap">
        {tabs.map((tab) => (
          <li key={tab.id} className="">
            <button
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`py-3 uppercase px-4 border-b-2 -mb-[1px] border-transparent transition-colors ${
                activeTab === tab.id
                  ? " text-black border-b-2 !border-black"
                  : "text-gray-500"
              }`}
            >
              {tab.label}
            </button>
          </li>
        ))}
      </ul>

      <div>
        <div className="p-4">
          <div className={activeTab === "specifications" ? "" : "hidden"}>
            <Specifications product={product} />
          </div>
          <div className={activeTab === "description" ? "" : "hidden"}>
            <Description product={product} />
          </div>
          <div className={activeTab === "return" ? "" : "hidden"}>
            <ReturnPolicy product={product} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Tabs;
