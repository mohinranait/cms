import { getStorefront, themeSetting } from "@/themes/shared/store-config";
import type { Category } from "@glossyglow/types/category.type";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import noImage from "@public/assets/images/no-image.png";

const CategoryCard = async ({ category }: { category: Category }) => {
  const defaultSort = await themeSetting("defaultSort", "new");
  return (
    <div
      className="category flex flex-col justify-center items-center p-1"
     
    >
      <Link
        prefetch={true}
        href={`/categories/${category.slug}?sort_type=${defaultSort}`}
        className=" w-full rounded-full aspect-square border  overflow-hidden"
      >
        <Image
          src={category?.image || noImage}
          alt={ category?.image_alt || category.category_name}
          width={300}
          height={300}
          // style={{ width: "auto", height: "auto" }}
          className=" object-cover object-center aspect-square rounded-full  hover:scale-105 ease-in-out duration-300"
        />
      </Link>
      <Link
        prefetch={true}
        href={`/categories/${category.slug}?sort_type=new`}
        className="block text-sm md:text-lg text-slate-700 pt-1 text-center"
      >
        {category.category_name}
      </Link>
    </div>
  );
};

export default CategoryCard;
