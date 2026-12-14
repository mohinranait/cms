"use client";
import type { Settings } from "@glossyglow/types/settings.type";
import type { Translations } from "@glossyglow/types/translation.type";
import type { Category } from "@glossyglow/types/category.type";
import React from "react";
import SocialIcon from "../elements/SocialIcon";
import {
  FaEnvelope,
  FaFacebookF,
  FaInstagram,
  FaMapMarkerAlt,
  FaWhatsapp,
  FaYoutube,
} from "react-icons/fa";
import Link from "next/link";
import Image from "next/image";
import AppleAppDownload from "../elements/svg/AppleAppDownload";
import AndroidAppDownload from "../elements/svg/AndroidAppDownload";

import { BsFillTelephoneFill } from "react-icons/bs";
import { MdKeyboardArrowRight } from "react-icons/md";
import Accordion from "../ui/Accordion";

interface FooterSectionProps {
  settings: Settings;
  translations: Translations;
  categories: Category[];
}

const FooterSection = ({ settings, translations, categories }: FooterSectionProps) => {
  const footerPage = settings?.footer_page || [];
  const helpPage = settings?.help_page || [];

  // Reusable content blocks
  const businessInfoContent = (
    <div className="lg:order-3 xl:order-first footer-business-info">
      <Link
        href="/"
        className="logo w-full flex justify-center lg:justify-start mb-3"
      >
        {settings?.footer_logo ? (
          <Image
            src={settings?.footer_logo}
            alt={settings?.name}
            width={200}
            height={48}
            className="h-auto max-h-[48px] w-auto object-contain lg:-mt-2"
          />
        ) : (
          <span className="text-3xl font-bold inline-block">
            {settings?.name}
          </span>
        )}
      </Link>

      <p className="text-center lg:text-start">{settings?.offer_massage}</p>
      <div className="social-links">
        <div className="text-center py-4 flex gap-3 justify-center lg:justify-start items-center">
          {settings.facebook_link && settings.facebook_link !== "#" && (
            <SocialIcon href={settings.facebook_link} name="Facebook" icon={<FaFacebookF />} />
          )}
          {settings.whatsapp_link && settings.whatsapp_link !== "#" && (
            <SocialIcon href={settings.whatsapp_link} name="WhatsApp" icon={<FaWhatsapp />} />
          )}
          {settings.instagram_link && settings.instagram_link !== "#" && (
            <SocialIcon href={settings.instagram_link} name="Instagram" icon={<FaInstagram />} />
          )}
          {settings.youtube_link && settings.youtube_link !== "#" && (
            <SocialIcon href={settings.youtube_link} name="YouTube" icon={<FaYoutube />} />
          )}
        </div>
      </div>

      {settings?.ios_app_link || settings?.android_app_link ? (
        <div className="footer-app">
          <p>Download our app now from stores</p>
          <div className="py-4 flex max-xl:items-center gap-4 xl:flex-col">
            {settings?.ios_app_link && (
              <a
                href={settings?.ios_app_link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Download on Apple App Store"
                className="flex justify-center lg:justify-start group w-max"
              >
                <AppleAppDownload />
              </a>
            )}
            {settings?.android_app_link && (
              <a
                href={settings?.android_app_link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Download on Google Play Store"
                className="flex justify-center lg:justify-start group w-max"
              >
                <AndroidAppDownload />
              </a>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );

  const customerServiceItems = (
    <ul className="widget-list space-y-2">
      <li>
        <Link
          className="group flex items-center gap-1 font-semibold transition-all duration-300 ease-out hover:translate-x-2"
          href={"/help/contact-us"}
        >
          <MdKeyboardArrowRight />
          {translations["contact"] || "Contact Us"}
        </Link>
      </li>
      <li>
        <Link
          className="group flex items-center gap-1 font-semibold transition-all duration-300 ease-out hover:translate-x-2"
          href={"/help/qna"}
        >
          <MdKeyboardArrowRight />
          {translations["questions-and-queries"] || "Questions and Answer"}
        </Link>
      </li>
      <li>
        <Link
          className="group flex items-center gap-1 font-semibold transition-all duration-300 ease-out hover:translate-x-2"
          href={"/blogs"}
        >
          <MdKeyboardArrowRight />
          {translations["Blogs"] || "Blogs"}
        </Link>
      </li>
      {helpPage.map((page) => (
        <li key={page?.path}>
          <Link
            className="group flex items-center gap-1 font-semibold transition-all duration-300 ease-out hover:translate-x-2"
            href={page?.path}
          >
            <MdKeyboardArrowRight />
            {page?.name}
          </Link>
        </li>
      ))}
    </ul>
  );

  const companyItems = (
    <ul className="widget-list space-y-2">
      {footerPage.map((page) => (
        <li key={page?.path}>
          <Link
            className="group flex items-center gap-1 font-semibold transition-all duration-300 ease-out hover:translate-x-2"
            href={page?.path}
          >
            <MdKeyboardArrowRight />
            {page?.name}
          </Link>
        </li>
      ))}
    </ul>
  );

  const categoriesItems = (
    <ul className="widget-list space-y-2">
      {categories?.slice(0, 5).map((cat) => (
        <li key={cat?.id}>
          <Link
            href={`/categories/${cat?.slug}`}
            className="group flex items-center gap-1 font-semibold transition-all duration-300 ease-out hover:translate-x-2"
          >
            <MdKeyboardArrowRight className="transition-transform duration-300 ease-out group-hover:translate-x-1" />
            <span>{cat?.category_name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );

  const contactItems = (
    <ul className="info-list pr-4 space-y-2">
      {settings?.addresses?.map((addr, index) => (
        <li key={index} className="flex items-start font-semibold gap-2">
          <div>
            <span className="bg-white/30 text-white w-8 h-8 rounded-full flex items-center justify-center">
              <FaMapMarkerAlt size={16} />
            </span>
          </div>
          <p className="leading-snug">{addr}</p>
        </li>
      ))}

      <li className="flex font-semibold items-center flex-wrap gap-2">
        <div>
          <span className="bg-white/30 text-white w-8 h-8 rounded-full flex items-center justify-center">
            <BsFillTelephoneFill size={16} />
          </span>
        </div>
        <span className="rtl:text-right" dir="ltr">
          {settings?.phone?.map((e, index) => (
            <Link key={index} href={`tel:${e}`}>
              {`${e}${index + 1 < settings.phone.length ? "," : ""}`}
            </Link>
          ))}
        </span>
      </li>

      <li className="flex font-semibold items-center gap-2 w-full max-w-full lg:flex-nowrap">
        <div>
          <span className="bg-white/30 text-white w-8 h-8 rounded-full flex items-center justify-center">
            <FaEnvelope size={16} className="shrink-0" />
          </span>
        </div>
        <div className="flex flex-wrap gap-x-1 gap-y-0.5 min-w-0">
          {settings?.email?.map((e, index) => (
            <Link key={index} href={`mailto:${e}`}>
              {`${e}${index + 1 < settings.email.length ? "," : ""}`}
            </Link>
          ))}
        </div>
      </li>

      {settings?.trade_licence_no && (
        <li className="flex items-center flex-wrap gap-2">
          <span className="font-semibold">Trade license No:</span>
          {settings?.trade_licence_no}
        </li>
      )}
    </ul>
  );

  return (
    <>
      {/* DESKTOP / TABLET */}
      <div className="hidden lg:grid md:grid-cols-2 xl:grid-cols-4 justify-between gap-5 lg:gap-12 mt-8">
        {businessInfoContent}

        <div className="col-span-2 grid md:grid-cols-3 gap-8 md:gap-5">
          <div className="text-lg font-light">
            <h6 className="mb-4 font-title uppercase font-bold">
              {translations["customer-service"] || "CUSTOMER SERVICE"}
            </h6>
            {customerServiceItems}
          </div>
          <div className="text-lg font-light">
            <h6 className="mb-4 font-title uppercase font-bold">
              {translations["company"] || "COMPANY"}
            </h6>
            {companyItems}
          </div>
          <div className="text-lg font-light">
            <h6 className="mb-4 font-title uppercase font-bold">Categories</h6>
            {categoriesItems}
          </div>
        </div>

        <div>
          <h6 className="mb-4 font-title uppercase font-bold">
            Contact Informations
          </h6>
          {contactItems}
        </div>
      </div>

      {/* MOBILE */}
      <div className="lg:hidden space-y-2 mt-8">
        <Accordion
          defaultOpen={true}
          title={translations["customer-service"] || "Customer Service"}
        >
          {customerServiceItems}
        </Accordion>

        <Accordion title={translations["company"] || "Company"}>
          {companyItems}
        </Accordion>

        <Accordion title="Categories">{categoriesItems}</Accordion>

        <Accordion title="Contact Informations">{contactItems}</Accordion>
        <div className="pt-6">{businessInfoContent}</div>
      </div>
    </>
  );
};

export default FooterSection;
