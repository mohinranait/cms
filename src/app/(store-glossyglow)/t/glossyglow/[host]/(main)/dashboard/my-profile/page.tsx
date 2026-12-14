"use client";
import type { ProfileFormValues } from "@glossyglow/types/user.type";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { useAppDispatch, useAppSelector } from "@glossyglow/store/hooks";

import { siteConfig } from "@glossyglow/config/site";
import { getFormattedDate } from "@glossyglow/utils/format-date";
import { logoutUser } from "@glossyglow/store/slices/authSlice";
import useProfileUpdate from "@glossyglow/hooks/useProfileUpdate";
import ProfileImageUpload from "../_components/ProfileImageUpload";

import { IoLogOut } from "react-icons/io5";
import { Link } from "@/themes/shared/navigation";

const MyProfile = () => {
  const { user } = useAppSelector((state) => state.auth);
  const { translations } = useAppSelector((state) => state.common);
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const { settings } = useAppSelector((state) => state.common);
  const { handleUserUpdate } = useProfileUpdate();
  const [editMode, setEditMode] = useState(false);
  const dispatch = useAppDispatch();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileFormValues>();

  const updateUser = async (data: ProfileFormValues) => {
    const updatedProfileData = {
      ...data,
      profileImageFile,
    };
    const isSuccess = await handleUserUpdate(updatedProfileData);
    if (isSuccess) {
      setEditMode(false);
    }
  };

  // if (isLoading) return <p className="text-2xl text-red-500">Loading.....</p>;

  return (
    <div className="md:px-10 px-3 md:pt-6 pb-8">
      <div className="grid grid-cols-2 md:grid-cols-3">
        <div className="hidden md:block"></div>
        <div className="text col-span-1 px-3 py-3 md:py-0">
          <h3 className="md:text-center text-2xl lg:text-3xl md:pt-8">
            {translations["my-profile"] || "My Profile"}
          </h3>
          <div className="text-sm text-slate-600">
            <p className="md:text-center">
              {translations["welcome-to-your-account"] ||
                "Welcome to your account"}
            </p>
          </div>
        </div>

        <div className="justify-self-end flex items-center mr-3">
          <Link
            href={"/products?sort_type=new"}
            className="px-2 py-3 bg text-center rounded shadow-around"
            style={{
              // border: `1px solid ${settings?.colors?.primary_text}`,
              color: settings?.colors?.primary_text,
              backgroundColor: settings?.colors?.primary,
            }}
          >
            {translations["go-to-shopping"] || "Go to shopping"}
          </Link>
        </div>
      </div>
      <form className="basis-3/5" onSubmit={handleSubmit(updateUser)}>
        <ProfileImageUpload
          profileImageFile={profileImageFile}
          setProfileImageFile={setProfileImageFile}
          editMode={editMode}
          user={user}
        />
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="form-control border border-gray-100 rounded p-2">
            <label className="block text-base text-slate-500 mb-2">
              {translations["name"] || "Name"}
            </label>
            {!editMode ? (
              <p className="text-slate-800">
                {user?.name || (
                  <span className="text-slate-300">
                    {translations["your-name"] || "Your Name"}
                  </span>
                )}
              </p>
            ) : (
              <>
                <input
                  type="text"
                  defaultValue={user?.name}
                  placeholder={
                    translations["type-your-name"] || "Type your name"
                  }
                  {...register("name", {
                    required: "Name is required.",
                    maxLength: {
                      value: 25,
                      message: "Name is too large",
                    },
                    // minLength: {
                    //   value: 10,
                    //   message: "Name is too small",
                    // },
                  })}
                />
                {errors.name && (
                  <p className="errorMsg">{errors.name.message}</p>
                )}
              </>
            )}
          </div>
          <div className="form-control border border-gray-100 rounded p-2">
            <label className="block text-base text-slate-500 mb-2">
              {translations["date-of-birth"] || "Date of Birth"}
            </label>
            {!editMode ? (
              <p>
                {user?.birth_date && user?.birth_date !== "0000-00-00" ? (
                  getFormattedDate(user?.birth_date)
                ) : (
                  <span className="text-slate-300">
                    {translations["day-month-year"] || "Day/Month/Year"}
                  </span>
                )}
              </p>
            ) : (
              <>
                <input
                  type="date"
                  defaultValue={user?.birth_date ?? undefined}
                  {...register("birth_date")}
                />
                {errors.birth_date && (
                  <p className="errorMsg">{errors.birth_date.message}</p>
                )}
              </>
            )}
          </div>
          <div className="form-control border border-gray-100 rounded p-2">
            <label className="block text-base text-slate-500 mb-2">
              {translations["gender"] || "Gender"}
            </label>
            {!editMode ? (
              <p className="text-slate-800">
                {user?.gender && user?.gender !== "Unknown" ? (
                  user?.gender
                ) : (
                  <span className="text-slate-300">
                    {translations["your-gender"] || "Your Gender"}
                  </span>
                )}
              </p>
            ) : (
              <>
                <select
                  className="select w-full h-12 text-base font-title font-normal px-2 border border-gray-300 focus:outline-none focus:border-primary"
                  {...register("gender", { required: "Gender is Required" })}
                  defaultValue={user?.gender ?? undefined}
                >
                  <option disabled>
                    {translations["select-your-gender"] || "Select Your Gender"}
                  </option>
                  <option key="Male" value="Male">
                    {translations["male"] || "Male"}
                  </option>
                  <option key="Female" value="Female">
                    {translations["female"] || "Female"}
                  </option>
                  <option key="Others" value="Other">
                    {translations["others"] || "Others"}
                  </option>
                </select>
                {errors.gender && (
                  <p className="errorMsg">{errors.gender.message}</p>
                )}
              </>
            )}
          </div>
          <div className="form-control border border-gray-100 rounded p-2">
            <label className="block text-base text-slate-500 mb-2">
              {translations["email"] || "Email"}
            </label>
            {!editMode ? (
              <p className="text-slate-800">
                {user?.email || (
                  <span className="text-slate-300">
                    {translations["your-email-(if-any)"] || "Your Email"}
                  </span>
                )}
              </p>
            ) : (
              <>
                <input
                  type="email"
                  defaultValue={user?.email ?? undefined}
                  placeholder={
                    translations["type-your-email"] || "Type your email"
                  }
                  {...register("email", {
                    pattern: {
                      value: /^[^@ ]+@[^@ ]+\.[^@ .]{2,}$/,
                      message: "Email is not valid.",
                    },
                  })}
                />
                {errors.email && (
                  <p className="errorMsg">{errors.email.message}</p>
                )}
              </>
            )}
          </div>
          <div className="border border-gray-100 rounded p-2">
            <label className="block text-slate-500 mb-2">
              {translations["phone-number"] || "Phone Number"}
            </label>
            {!editMode ? (
              <p className="text-slate-800">
                {(user?.phone && siteConfig.phone.countryCode + user.phone) || (
                  <span className="text-slate-300">
                    {translations["your-phone"] || "Your Phone"}
                  </span>
                )}
              </p>
            ) : (
              <>
                <input
                  type="text"
                  className="w-full border bg-slate-100 border-gray-300 focus:outline-none cursor-not-allowed"
                  name="phone"
                  disabled={true}
                  defaultValue={siteConfig.phone.countryCode + user?.phone}
                />
                {/* </div> */}
                {errors.phone && (
                  <p className="errorMsg">{errors.phone.message}</p>
                )}
              </>
            )}
          </div>
          <div className="border border-gray-100 rounded p-2">
            <label className="block text-slate-500 mb-2">
              {translations["alternate-phone-number"] ||
                "Alternate Phone Number"}
            </label>
            {!editMode ? (
              <p className="text-slate-800">
                {(user?.alt_phone_no &&
                  siteConfig.phone.countryCode + user.alt_phone_no) || (
                  <span className="text-slate-300">
                    {translations["your-alternate-phone-number"] ||
                      "Your Alternate Phone Number"}
                  </span>
                )}
              </p>
            ) : (
              <>
                <div className="flex items-center group">
                  <div className="h-12 py-2.5 min-w-fit text-base font-title font-normal px-2 border bg-slate-100 border-gray-300 group-focus-within:border-primary group-focus-within:border-r-gray-300">
                    <p>{siteConfig.phone.prefix}</p>
                  </div>
                  <input
                    type="tel"
                    className="w-full border !pl-2 border-l-0 border-gray-300 focus:outline-none focus:border-primary"
                    placeholder={
                      translations["type-your-alternative-phone"] ||
                      "Type your alternate phone "
                    }
                    defaultValue={user?.alt_phone_no ?? undefined}
                    {...register("alt_phone_no", {
                      pattern: {
                        value: siteConfig.phone.pattern,
                        message: "Invalid phone number",
                      },
                    })}
                  />
                </div>
                {errors.alt_phone_no && (
                  <p className="errorMsg">{errors.alt_phone_no.message}</p>
                )}
              </>
            )}
          </div>
          {/* Address  */}
          <div className="form-control border border-gray-100 rounded p-2">
            <label className="block text-base text-slate-500 mb-2">
              {translations["address"] || "Address"}
            </label>
            {!editMode ? (
              <p className="text-slate-800">
                {user?.address || (
                  <span className="text-slate-300">
                    {translations["your-address"] || "Your Address"}
                  </span>
                )}
              </p>
            ) : (
              <>
                <input
                  type="text"
                  defaultValue={user?.address ?? undefined}
                  placeholder={
                    translations["type-your-address"] || "Type your address"
                  }
                  {...register("address", {
                    // required: "Address line required",
                  })}
                />
                {errors.address && (
                  <p className="errorMsg">{errors.address.message}</p>
                )}
              </>
            )}
          </div>
          <div className="form-control border border-gray-100 rounded p-2">
            <label className="block text-base text-slate-500 mb-2">
              {translations["city"] || "City"}
            </label>
            {!editMode ? (
              <p className="text-slate-800">
                {user?.city || (
                  <span className="text-slate-300">
                    {translations["your-city"] || "Your City"}
                  </span>
                )}
              </p>
            ) : (
              <>
                <input
                  type="text"
                  defaultValue={user?.city ?? undefined}
                  placeholder={
                    translations["type-your-city"] || "Type your city"
                  }
                  {...register("city", {
                    // required: "City required",
                  })}
                />
                {errors.city && (
                  <p className="errorMsg">{errors.city.message}</p>
                )}
              </>
            )}
          </div>
          <div className="form-control border border-gray-100 rounded p-2">
            <label className="block text-base text-slate-500 mb-2">
              {translations["country"] || "Country"}
            </label>
            {!editMode ? (
              <p className="text-slate-800">{siteConfig.phone.country}</p>
            ) : (
              <>
                <input
                  type="text"
                  defaultValue={siteConfig.phone.country}
                  placeholder={
                    translations["type-your-country"] || "Type your country"
                  }
                  disabled={true}
                  {...register("country")}
                />
                {errors.country && (
                  <p className="errorMsg">{errors.country.message}</p>
                )}
              </>
            )}
          </div>
        </div>
        <div className="flex items-center gap-4 mt-10">
          <div className="form-control">
            <label></label>
            <button
              type="button"
              onClick={() => setEditMode((prevMode) => !prevMode)}
              className="py-2 px-4 active:scale-95 rounded shadow-around"
              style={{
                backgroundColor: settings?.colors?.primary,
                color: settings?.colors?.primary_text,
                // border: `1px solid ${settings?.colors?.primary_text}`,
              }}
            >
              {editMode
                ? `${translations["cancel"] || "Cancel"}`
                : `${translations["edit"] || "Edit"}`}
            </button>
          </div>
          {!editMode && (
            <div className="form-control">
              <button
                className="flex items-center space-x-3 py-2 px-4 active:scale-95 rounded shadow-around"
                onClick={() => dispatch(logoutUser())}
                style={{
                  backgroundColor: settings?.colors?.primary,
                  color: settings?.colors?.primary_text,
                  // border: `1px solid ${settings?.colors?.primary_text}`,
                }}
              >
                <IoLogOut /> {translations["logout"] || "Logout"}
              </button>
            </div>
          )}
          {editMode ? (
            <div className="form-control">
              <label></label>
              <button
                type="submit"
                className="py-2  px-4 active:scale-95 rounded shadow-around"
                style={{
                  backgroundColor: settings?.colors?.primary,
                  color: settings?.colors?.primary_text,
                  // border: `1px solid ${settings?.colors?.primary_text}`,
                }}
              >
                {translations["update-now"] || "Update Now"}
              </button>
            </div>
          ) : null}
        </div>
      </form>
    </div>
  );
};

export default MyProfile;
