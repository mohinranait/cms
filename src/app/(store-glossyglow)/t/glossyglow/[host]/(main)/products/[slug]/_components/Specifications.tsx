"use client";

import type { ProductDetails } from "@glossyglow/types/product.type";
import ViewHTML from "@glossyglow/components/elements/ViewHTML";
import { truncateHTML } from "@glossyglow/utils/helpers";
import React, { useMemo, useState } from "react";

const CHAR_LIMIT = 500;



const Specifications = ({ product }: { product?: ProductDetails }) => {
  const [expanded, setExpanded] = useState(false);

  const fullHtml = product?.specification || "";

  const { truncated, isTruncated } = useMemo(
    () => truncateHTML(fullHtml, CHAR_LIMIT),
    [fullHtml]
  );

  if (!fullHtml) return null;

  return (
    <div>
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out`}
      >
        <ViewHTML
          className={"tracking-normal text-justify"}
          htmlText={expanded ? fullHtml : truncated}
        />
        {!expanded && isTruncated && (
          <span className="text-gray-500">...</span>
        )}
      </div>

      {isTruncated && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="mt-2 text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline focus:outline-none transition-colors"
        >
          {expanded ? "Show less" : "Show more"}
        </button>
      )}
    </div>
  );
};

export default Specifications;