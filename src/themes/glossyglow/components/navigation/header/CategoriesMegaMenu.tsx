"use client";

import { cn } from "@glossyglow/utils";
import { Link } from "@/themes/shared/navigation";
// import { useParams, usePathname } from "next/navigation";
import React, { useRef, useState } from "react";
import noImage from "@public/assets/images/no-image.png";

import { BiSupport } from "react-icons/bi";
import { BsChevronDown, BsChevronUp } from "react-icons/bs";
import { FaAngleRight } from "react-icons/fa";
import { IoListSharp } from "react-icons/io5";
import Image from "next/image";
import { useGetCategoriesQuery } from "@glossyglow/store/api/categoriesAPI";
import type { Category } from "@glossyglow/types/category.type";
import type { Settings } from "@glossyglow/types/settings.type";

interface CategoriesMegaMenuProps {
  settings?: Settings | null;
  categories?: Category[];
}

export default function CategoriesMegaMenu({ settings, categories: initialCategories = [] }: CategoriesMegaMenuProps) {
  const { data } = useGetCategoriesQuery(
    { params: 'no_child=0' },
    { skip: initialCategories.length > 0 }
  );
  const categories = initialCategories?.length > 0 ? initialCategories : (data?.data || []);
  // const { locale } = useParams();
  // const pathname = usePathname();

  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState<Category | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const megaMenuRef = useRef(null);

  // =========================================================
  // CLOSE MENU
  // =========================================================
  const closeMenu = () => {
    setMenuOpen(false);
    setSelectedCategory(null);
    setSelectedSubCategory(null);
  };

  // =========================================================
  // MAIN CATEGORY SELECTION
  // =========================================================
  const handleMainCategorySelection = (category: Category) => {
    if ((category?.child_categories?.length as number) > 0) {
      setSelectedCategory(category);
      setSelectedSubCategory(null);
    } else {
      setSelectedCategory(null);
      setSelectedSubCategory(null);
    }
  };

  // =========================================================
  // SUB CATEGORY SELECTION
  // =========================================================
  const handleSubCategorySelection = (subCategory: Category) => {
    if ((subCategory?.child_categories?.length as number) > 0) {
      setSelectedSubCategory(subCategory);
    } else {
      setSelectedSubCategory(null);
    }
  };
  const className = "py-2 rounded-sm flex items-center gap-1";

  return (
    <div className="hidden lg:block shadow-sm bg-white border border-y overflow-visible">
      <div className="container overflow-visible">
        <div className="flex justify-between items-center overflow-visible">
          {/* =====================================================
              LEFT SIDE
          ====================================================== */}
          <div className="w-full flex items-center gap-5 text-sm font-semibold min-w-0 overflow-visible">
            {/* =================================================
                ALL CATEGORIES
            ================================================== */}
            <div
              className={cn(
                "relative mr-16 w-[190px] lg:w-[260px] text-sm xl:text-base cursor-pointer shrink-0",
                className,
              )}
              // =================================================
              // OPEN MENU ON HOVER
              // =================================================
              onMouseEnter={() => {
                setMenuOpen(true);
              }}
              // =================================================
              // CLOSE MENU WHEN LEAVING ENTIRE CATEGORY AREA
              // =================================================
              onMouseLeave={() => {
                setMenuOpen(false);
                setSelectedCategory(null);
                setSelectedSubCategory(null);
              }}
            >
              {/* =================================================
                  CATEGORY HEADER
              ================================================== */}
              <div
                className="!py-3 bg-[var(--color-primary)] text-[var(--color-primary-text)] font-semibold text-sm px-3 !rounded-lg tracking-tighter flex justify-between items-center w-full"
                // style={{
                //   backgroundColor: settings?.colors?.primary,
                //   color: settings?.colors?.primary_text,
                // }}
              >
                <div className="inline-flex gap-3 items-center">
                  <IoListSharp size={20} />

                  <span className="text-base font-medium">
                    Explore All Categories
                  </span>
                </div>

                {menuOpen ? <BsChevronUp /> : <BsChevronDown />}
              </div>

              {/* =================================================
                  MEGA MENU
              ================================================== */}
              {menuOpen && (
                <div
                  ref={megaMenuRef}
                  className="absolute z-[9999] left-0 top-full flex cursor-default"
                  onMouseLeave={() => {
                    setSelectedCategory(null);
                    setSelectedSubCategory(null);
                  }}
                >
                  {/* =================================================
                      MAIN CATEGORIES
                  ================================================== */}
                  <div className="bg-white min-w-[190px] max-h-[240px] lg:max-h-[512px] lg:w-[260px] overflow-y-auto shadow-md">
                    <div className="h-full py-2 px-4">
                      <div className="divide-y">
                        {categories?.map((category) => {
                          const hasChildren =
                            category?.child_categories?.length > 0;

                          return (
                            <Link
                              key={category.id}
                              href={`/categories/${category.slug}`}
                              onClick={closeMenu}
                              onMouseEnter={() =>
                                handleMainCategorySelection(category)
                              }
                              className={cn(
                                "py-[7px] w-full inline-flex text-gray-700 justify-between hover:bg-gray-100 items-center px-1 hover:text-primary text-sm",

                                selectedCategory?.id === category?.id &&
                                  "text-primary",
                              )}
                            >
                              <span className="truncate inline-flex gap-1 items-center">
                                <Image
                                  className="w-6 h-6 rounded-md"
                                  src={category?.icon || noImage}
                                  width={30}
                                  height={30}
                                  alt={ (category as Category & { icon_alt?: string })?.icon_alt || category?.category_name || "Image"}
                                />
                                {category?.category_name}
                              </span>

                              {hasChildren && (
                                <FaAngleRight className="text-gray-600 shrink-0 ml-2" />
                              )}
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* =================================================
                      SUB CATEGORIES
                  ================================================== */}
                  {selectedCategory && (
                    <div className="bg-white min-w-[190px] lg:min-w-[260px] max-h-[240px] lg:max-h-[512px] overflow-y-auto border border-slate-300 border-l-0 shadow-md">
                      <div className="p-4 pt-2">
                        {/* TITLE */}
                        <div className="border-b border-slate-300 w-full mb-1 pb-1">
                          <h3 className="font-semibold">
                            {selectedCategory.category_name}
                          </h3>
                        </div>

                        <div className="gap-3">
                          {/* ===============================
                              SUB CATEGORIES
                          ================================ */}
                          <div>
                            {/* <h5 className="my-1 font-semibold text-sm text-slate-900">
                              Sub Categories
                            </h5> */}

                            <div className="grid grid-cols-1 gap-0.5">
                              {selectedCategory?.child_categories?.map(
                                (subCategory) => {
                                  const hasChildren =
                                    subCategory?.child_categories?.length > 0;

                                  return (
                                    <Link
                                      key={subCategory.id}
                                      href={`/categories/${subCategory.slug}`}
                                      onClick={closeMenu}
                                      onMouseEnter={() =>
                                        handleSubCategorySelection(subCategory)
                                      }
                                      className={cn(
                                        "py-1.5 hover:bg-gray-100 px-2 text-sm line-clamp-1 flex items-center w-full justify-between",

                                        selectedSubCategory?.id ===
                                          subCategory?.id && "text-primary",
                                      )}
                                    >
                                      <span className="truncate">
                                        {subCategory.category_name}
                                      </span>

                                      {hasChildren && (
                                        <FaAngleRight className="text-gray-500 shrink-0 ml-2" />
                                      )}
                                    </Link>
                                  );
                                },
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* =================================================
                      CHILD CATEGORIES
                  ================================================== */}
                  {selectedSubCategory && (
                    <div className="bg-white min-w-[190px] lg:min-w-[260px] max-h-[240px] lg:max-h-[512px] overflow-y-auto border border-slate-300 border-l-0 shadow-md">
                      <div className="p-4 pt-2">
                        {/* TITLE */}
                        <div className="border-b border-slate-300 w-full mb-1 pb-1">
                          <h3 className="font-semibold">
                            {selectedSubCategory.category_name}
                          </h3>
                        </div>

                        <div className="gap-3">
                          {/* ===============================
                              CHILD CATEGORIES
                          ================================ */}
                          <div>
                            {/* <h5 className="my-1 font-semibold text-sm text-slate-900">
                              Child Categories
                            </h5> */}

                            <div className="grid grid-cols-1 gap-0.5">
                              {selectedSubCategory?.child_categories?.map(
                                (childCategory) => (
                                  <Link
                                    key={childCategory.id}
                                    href={`/categories/${childCategory.slug}`}
                                    onClick={closeMenu}
                                    className="py-1.5 hover:bg-gray-100 px-2 text-sm line-clamp-1"
                                  >
                                    {childCategory.category_name}
                                  </Link>
                                ),
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* =================================================
                HEADER PAGES
            ================================================== */}
            {settings?.header_page?.map((extraPage, idx) => (
              <Link
                href={extraPage.path}
                key={idx}
                title={extraPage.name}
                className="capitalize text-base shrink-0"
              >
                {extraPage.name}
              </Link>
            ))}
          </div>

          {/* =====================================================
              SUPPORT SECTION
          ====================================================== */}
          <div className="group relative hidden lg:flex gap-2 items-center">
            <div>
              <span className="w-12 h-12 rounded-full flex items-center justify-center bg-gray-100/50">
                <BiSupport size={24} />
              </span>
            </div>

            <div className="flex flex-col justify-center">
              <p className="text-left text-gray-700 text-sm">24/7 Support</p>

              <p className="text-sm px-1 whitespace-nowrap text-left">
                {(settings?.phone?.length as number) > 0 ? (
                  <Link href={`tel:${settings!.phone[0]}`}>
                    {settings!.phone[0]}
                  </Link>
                ) : (
                  "--"
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
