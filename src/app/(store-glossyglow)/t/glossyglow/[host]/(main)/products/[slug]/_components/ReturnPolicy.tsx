import type { ProductDetails } from "@glossyglow/types/product.type";
import ViewHTML from "@glossyglow/components/elements/ViewHTML";
import React from "react";

const ReturnPolicy = ({ product }: { product?: ProductDetails }) => {
  return (
    <div>
      <ViewHTML
        className={"tracking-normal text-justify"}
        htmlText={product?.delivery_return}
      />
    </div>
  );
};

export default ReturnPolicy;
