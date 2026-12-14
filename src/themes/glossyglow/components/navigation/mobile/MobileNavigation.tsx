"use client";

import React, { useEffect, useState } from "react";
import {
	FaHome,
	FaFacebookMessenger,
  FaWhatsapp,
} from "react-icons/fa";
import { useAppDispatch, useAppSelector } from "@glossyglow/store/hooks";
import { useParams, usePathname, useRouter } from "next/navigation";
import { Link } from "@/themes/shared/navigation";
import { useMediaQuery } from "@glossyglow/hooks/useMediaQuery";
import { IoCartOutline, IoGift, IoGiftOutline, IoGrid, IoGridOutline, IoHomeOutline } from "react-icons/io5";
import { RiAccountCircleLine } from "react-icons/ri";
import { HiOutlineShoppingCart } from "react-icons/hi2";
import { toggleCart } from "@glossyglow/store/slices/cartSlice";
import { setLoginModalOpen } from "@glossyglow/store/slices/authSlice";

export default function MobileNavigationMenu() {
	const { cart } = useAppSelector((state) => state.cart);
		const { user } = useAppSelector((state) => state.auth);
	const { translations, settings } = useAppSelector((state) => state.common);
	const pathArray = usePathname().split("/");
	const isMobile = useMediaQuery("(max-width: 992px)");
	const pathname = usePathname();
	const params = useParams();
	const dispatch = useAppDispatch()
	const router = useRouter();

	const [hasBottomNav, setHasBottomNav] = useState(false);


	useEffect(() => {
		const checkBottomNav = () => {
			if (typeof window !== "undefined") {
				const vh = window.innerHeight;
				const documentHeight = document.documentElement.clientHeight;
				const bottomNavHeight = vh - documentHeight;

				setHasBottomNav(bottomNavHeight > 0);
			}
		};

		window.addEventListener("resize", checkBottomNav);
		checkBottomNav();

		return () => {
			window.removeEventListener("resize", checkBottomNav);
		};
	}, []);

	if (
		!isMobile ||
		pathArray.includes("checkout") ||
		(pathArray.includes("products") && params.slug) ||
		(pathArray.includes("dashboard") &&
			pathArray[pathArray.length - 1] !== "dashboard")
	) {
		return null;
	}


	const handleCart = () => {
		// alert("Hello")
		dispatch(toggleCart())
	}


		const handleModalOpen = () => {
			if (user) {
				router.push("/dashboard");
			} else {
				dispatch(setLoginModalOpen(true));
			}
		};

	const menuList = [
		{
			href: "/",
			name: translations["home"],
			icon: <IoHomeOutline />,
			activeIcon: <FaHome />,
		},
		
    {
			href: "/flash-sale",
			name: translations["navigation-gift"],
			icon: <IoGiftOutline />,
			activeIcon: <IoGift />,
		},
		{
			href: "/categories",
			name: translations["category"],
			icon: <IoGridOutline  />,
			activeIcon: <IoGrid />,
		},
		{
			// href: `cart`,
			name: `Cart (${cart?.length || 0})`,
			icon: <HiOutlineShoppingCart size={22} />,
			activeIcon: <HiOutlineShoppingCart size={22} />,
			onClick: handleCart
		},
		{
			// href: `/dashboard`,
			name: translations["account"],
			icon: <RiAccountCircleLine />,
			activeIcon: <RiAccountCircleLine />,
			onClick: handleModalOpen,
		},
	];

	return (
		<div
			className={` pb-[${
				hasBottomNav
					? "env(safe-area-inset-bottom)"
					: "50px"
			}] bg-white`}
		>
			<div className="fixed bottom-0 left-0 z-20 w-screen bg-white">
				<div className="shadow-top mx-auto grid h-full max-w-lg grid-cols-5 items-center py-2 font-medium">
					{menuList.map((menu, index) => {
						const isActive = pathname === menu.href;

						return (
							<Link
								key={index}
								href={menu.href || "#"}
								onClick={(e) => {
									if (!menu.href) {
										e.preventDefault();
										menu.onClick?.();
									}
								}}
								className="group inline-flex flex-col items-center justify-center px-2"
							>
								{   menu.href === '/categories' ? <>
										<div className="text-slate-400 h-14 w-14 border-4 border-white rounded-full inline-flex justify-center items-center  -mt-7"
										style={{
                      backgroundColor: settings?.colors?.primary,
											color: settings?.colors?.primary_text,
                    }}
										>
											{React.cloneElement(
												menu.icon,
												{
													size: 22,
												}
											)}
										</div>

										<span className=" text-xs/[100%] capitalize text-slate-400"  style={{
                      color: isActive ? settings?.colors?.primary : ''
                    }}  >
											{menu.name}
										</span>
									</> : isActive ? (
									<>
										<div className="" style={{
                      color: settings?.colors?.primary
                    }} >
											{React.cloneElement(
												menu.activeIcon,
												{
													size: 20,
												}
											)}
										</div>

										<span className="mt-2 text-xs/[100%] capitalize "
                     style={{
                      color: settings?.colors?.primary
                    }}  
                    >
											{menu.name}
										</span>
									</>
								) : (
									<>
										<div className="text-slate-400">
											{React.cloneElement(
												menu.icon,
												{
													size: 20,
												}
											)}
										</div>

										<span className="mt-2 text-xs/[100%] capitalize text-slate-400">
											{menu.name}
										</span>
									</>
								)}
							</Link>
						);
					})}
				</div>
			</div>
		</div>
	);
}