"use client";
import { useStoreConfig, useThemeSetting } from "@/themes/shared/store-config-client";
// app/categories/components/MobileCategoryExplorer.jsx

import type { Category } from "@glossyglow/types/category.type";
import type { MouseEvent } from "react";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { MdArrowBack } from "react-icons/md";
import noImage from "@public/assets/images/no-image.png";

const MobileCategoryExplorer = ({ categories }: { categories: Category[] }) => {
  const defaultSort = useThemeSetting("defaultSort", "new");
  const [activeParent, setActiveParent] = useState<Category | null>(null);

  // Jokhon kono child nei tokhon direct navigate hobe, tai check
  const handleParentClick = (e: MouseEvent<HTMLAnchorElement>, category: Category) => {
    if (category?.child_categories?.length) {
      e.preventDefault();
      setActiveParent(category);
    }
    // child na thakle Link normally navigate korbe
  };

  const handleBack = () => setActiveParent(null);

  const list = activeParent ? activeParent.child_categories : categories;

  return (
    <section className="md:hidden pt-3">
      <div className="breadcrumb breadcrumb-2 border-b lg:mt-2.5 py-4 md:py-5 md:pb-3">
				<div className="container">
					<div className="flex">
						<Link
             onClick={handleBack}
							href={`#`}
							className="text-base flex gap-3 text-slate-600 hover:text-secondary"
						>
							
              {activeParent && <MdArrowBack className="mr-2" />}
              All Categories 
						</Link>
            {
              activeParent && 
						<Link
							href={`#`}
							className="text-base text-slate-600 hover:text-secondary"
						>
							<h1>{activeParent?.category_name}</h1>
						</Link>
            }
					</div>
				</div>
			</div>
     
      <div className="container py-4 ">
        <div className="">
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {list?.map((cat) => (
              <Link
                key={cat?.id}
                href={`/categories/${cat.slug}?sort_type=${
                  defaultSort
                }`}
                prefetch={true}
                onClick={(e) => handleParentClick(e, cat)}
                className="flex flex-col items-center gap-1.5 text-center"
              >
                <div className=" rounded-full overflow-hidden bg-slate-100 flex items-center justify-center">
                  {cat?.image && (
                    <Image
                      src={cat?.image || noImage}
                      alt={cat?.image_alt || cat?.category_name}
                      width={200}
                      height={200}
                      className="object-cover"
                    />
                  )}
                </div>
                <span className="text-xs text-slate-700 line-clamp-2">
                  {cat.category_name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default MobileCategoryExplorer;
