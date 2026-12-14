"use client";
import type { Translations } from "@glossyglow/types/translation.type";
import type { Category } from "@glossyglow/types/category.type";
import type { Settings } from "@glossyglow/types/settings.type";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { useAppDispatch, useAppSelector } from "@glossyglow/store/hooks";
import { toggleCart } from "@glossyglow/store/slices/cartSlice";
import { setLoginModalOpen } from "@glossyglow/store/slices/authSlice";
import ResponsiveSearch from "./ResponsiveSearch";
import useWishList from "@glossyglow/hooks/useWishList";
import SidebarMenu from "@glossyglow/components/side-drawers/SidebarMenu";
import { useRouter } from "@/themes/shared/navigation";
const LoginModal = dynamic(() => import("../../../modals/login/LoginModal"), {
  ssr: false,
});

// ** Import Icons
import {
  HiOutlineHeart,
  HiOutlineShoppingCart,
  HiOutlineUser,
} from "react-icons/hi2";
import { cn } from "@glossyglow/utils";
import { HiMenuAlt1 } from "react-icons/hi";
import Search from "@glossyglow/components/elements/Search";
import { MdLocalShipping } from "react-icons/md";

export default function MainNav({
  settings,
  categories,
}: {
  settings: Settings;
  categories: Category[];
}) {
  const { cart } = useAppSelector((state) => state.cart);
  const { user, isLoginModalOpen } = useAppSelector((state) => state.auth);

  const { getWishlistCount } = useWishList();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [sideMenuOpen, setSideMenuOpen] = useState(false);

  const handleModalOpen = () => {
    if (user) {
      router.push("/dashboard");
    } else {
      dispatch(setLoginModalOpen(true));
    }
  };


  const handleWishlist  = () => {
    if(user){
      router.push("/dashboard/my-wishlist")
    }else{
      dispatch(setLoginModalOpen(true));
    }
  }
  // console.log({ user });

  const wishlistCount = getWishlistCount();

  return (
    <div
      className={cn(`relative py-1.5 shadow-sm md:shadow-none bg-white`)}
      // style={{
      //   backgroundColor: settings?.colors?.primary,
      //   color: settings?.colors?.primary_text,
      // }}
    >
      <div className="main-nav container">
        <div className="flex items-center justify-between gap-x-2">
          <button
            type="button"
            onClick={() => setSideMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={sideMenuOpen}
            className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-800 hover:bg-slate-100 active:scale-95 transition-all duration-150"
          >
            <HiMenuAlt1 size={23} />
          </button>
          <Link
            href="/"
            className={`logo h-[45px] lg:h-[68px] max-w-[150px] lg:max-w-[250px] ${
              !settings?.guest_checkout ? "-mr-10 sm:-mr-12 md:mr-0" : ""
            }`}
          >
            {settings?.logo ? (
              <Image
                src={settings?.logo}
                alt={settings?.name || "Not Found"}
                width={200}
                height={68}
                className="h-full w-auto object-contain"
              />
            ) : (
              <span className="text-3xl font-bold inline-block text-white pt-4">
                {settings?.name}
              </span>
            )}
          </Link>
          
          <div className="hidden lg:flex w-full items-center gap-10">
            <Search />
          </div>

          <div className="header-actions items-center flex gap-2 lg:gap-4 xl:gap-8">
            <ResponsiveSearch settings={settings} />

            {settings?.guest_checkout !== 1 ? (
              <>
                <button
                  onClick={handleWishlist}
                  className="group relative   hidden lg:flex gap-2 items-center"
                >
                  <span
                    className="w-10 h-10 rounded-full flex items-center justify-center  "
                    style={{
                      backgroundColor: settings?.colors?.primary,
                      color: settings?.colors?.primary_text,
                    }}
                  >
                    <HiOutlineHeart size={24} />
                  </span>
                  <div className="flex flex-col justify-center ">
                    <p className="text-left">Wishlist</p>
                    <p className=" text-sm px-1 whitespace-nowrap text-left text-gray-700">
                      {wishlistCount} - Items
                    </p>
                  </div>
                </button>

                <button onClick={handleModalOpen} className="single-action">
                  {user?.id ? (
                    <>
                      {user?.image ? (
                        <Image
                          src={user?.image || '/assets/images/profile_avatar.png'}
                          alt="Profile"
                          height={32}
                          width={32}
                          className="h-10 w-10 rounded-full"
                        />
                      ) : (
                        <span className="group relative   hidden lg:flex gap-2 items-center">
                          <span
                            className="w-10 h-10 rounded-full flex items-center justify-center  "
                            style={{
                              backgroundColor: settings?.colors?.primary,
                              color: settings?.colors?.primary_text,
                            }}
                          >
                            <HiOutlineUser size={24} />
                          </span>
                          <div className="flex flex-col justify-center ">
                            <p className="text-left">{user?.first_name || 'User'}</p>
                            <p className=" text-sm px-1 text-left text-gray-700">
                            Dashboard
                            </p>
                          </div>
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="group relative   hidden lg:flex gap-2 items-center">
                      <span
                        className="w-10 h-10 rounded-full flex items-center justify-center  "
                        style={{
                          backgroundColor: settings?.colors?.primary,
                          color: settings?.colors?.primary_text,
                        }}
                      >
                        <HiOutlineUser size={24} />
                      </span>
                      <div className="flex flex-col justify-center ">
                        <p className="text-left">Account</p>
                        <p className=" text-sm px-1 text-left text-gray-700">
                          Login
                        </p>
                      </div>
                    </span>
                  )}
                </button>
              </>
            ) : null}

            <button
              onClick={() => dispatch(toggleCart())}
              aria-label="View shopping cart"
              className="group relative hidden lg:flex gap-2 items-center"
            >
              {/* Cart Icon */}
              <motion.span
                className="relative w-10 h-10 rounded-full flex items-center justify-center"
                style={{
                  backgroundColor: settings?.colors?.primary,
                  color: settings?.colors?.primary_text,
                }}
                animate={
                  cart?.length > 0
                    ? {
                        boxShadow: [
                          "0 0 0 0 rgba(0,0,0,0)",
                          "0 0 0 5px rgba(0,0,0,0.08)",
                          "0 0 0 0 rgba(0,0,0,0)",
                        ],
                      }
                    : {
                        boxShadow: "0 0 0 0 rgba(0,0,0,0)",
                      }
                }
                transition={{
                  duration: 1.8,
                  repeat: cart?.length > 0 ? Infinity : 0,
                  ease: "easeInOut",
                }}
              >
                <HiOutlineShoppingCart size={20} />

                {/* Quantity Badge */}
                {cart?.length > 0 && (
                  <motion.span
                    className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white"
                    animate={{
                      scale: [1, 1.15, 1],
                    }}
                    transition={{
                      duration: 1.2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    {cart?.length}
                  </motion.span>
                )}
              </motion.span>

              {/* Text — completely static */}
              <div className="flex flex-col justify-center">
                <p className="text-left">Cart</p>

                <p className="text-sm px-1 whitespace-nowrap text-left text-gray-700">
                  {cart?.length} - Items
                </p>
              </div>
            </button>
            <Link
                href="/track-order"
                aria-label="Track your order"
                className=" inline-flex lg:hidden gap-2 items-center"
              >
                <MdLocalShipping size={20} />
              </Link>
            {/* <span className="hidden md:block">
              <LanguageSelector />
            </span> */}
          </div>
        </div>
      </div>
      {isLoginModalOpen && (
        <LoginModal
          showModal={isLoginModalOpen}
          setShowModal={(show: boolean) => dispatch(setLoginModalOpen(show))}
          title={"welcome"}
        />
      )}
      <SidebarMenu
        categories={categories}
        sidebarToggle={(open?: boolean) =>
          setSideMenuOpen((prev) => (typeof open === "boolean" ? open : !prev))
        }
        isSideBarOpen={sideMenuOpen}
        settings={settings}
      />
    </div>
  );
}
