'use client'
import React from "react";
import ProductCard from "../cards/ProductCard";
import { cn } from "@glossyglow/utils";
import { siteConfig } from "@glossyglow/config/site";
import type { Product } from "@glossyglow/types/product.type";

interface ProductListProps {
  products: Product[];
  isFlashSale?: boolean;
  customSearchParams?: Record<string, unknown>;
  fixedItems?: number;
  className?: string;
  cardBorder?: boolean;
}

export default function ProductList({ products, isFlashSale, customSearchParams, fixedItems,className, cardBorder=true }: ProductListProps) {



  const columns = Number(customSearchParams?.col) ;
  
  
  
  return (
    <>
    <h1 className="sr-only">Detail category</h1>
    
    {
      columns ? <div  className={cn(
        "products-wpr w-full grid gap-3 md:gap-5 mb-3 md:mb-12 h-fit",
        columns === 2 && "grid-cols-2",
        columns === 3 && "grid-cols-3",
        columns === 4 && "grid-cols-4",
        columns === 5 && "grid-cols-5"
      )} >
        {products?.map((product, i) => (
          <div
            className={cn(
              "col-span-1",
              fixedItems && i > fixedItems && "hidden 2xl:block"
            )}
            key={i}
          >
            <ProductCard
              product={product}
              isFlashSale={isFlashSale}
              className={ cardBorder ? "border border-gray-200 shadow-none": '' }
              
            />
          </div>
        ))}
      </div> : <div className={cn("products-wpr w-full grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5  gap-3 md:gap-5 mb-3 md:mb-6 h-fit", className)}>
        {products?.map((product, i) => (
          <div
            className={cn(
              "col-span-1",
              fixedItems && i > fixedItems && "hidden 2xl:block"
            )}
            key={i}
          >
            <ProductCard
              product={product}
              isFlashSale={isFlashSale}
               className={ cardBorder ? "border border-gray-200 shadow-none": '' }
            />
          </div>
        ))}
      </div>
    }
    
    
    </>
  );
}
