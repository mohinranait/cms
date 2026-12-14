import { toast } from "react-toastify";
import { useAppDispatch, useAppSelector } from "@glossyglow/store/hooks";

import { siteConfig } from "@glossyglow/config/site";
import axiosInstance from "@glossyglow/lib/axios-instance";
import { setUser } from "@glossyglow/store/slices/authSlice";
import { useUpdateProfileMutation } from "@glossyglow/store/api/authAPI";
import type { ProfileFormValues } from "@glossyglow/types/user.type";

const useProfileUpdate = () => {
  const dispatch = useAppDispatch();
  const [updateProfile] = useUpdateProfileMutation();
  const { user } = useAppSelector((state) => state.auth);

  const handleUserUpdate = async (data: ProfileFormValues) => {
    try {
      const formData = new FormData();
      if (data?.profileImageFile) {
        formData.append("image", data?.profileImageFile);
      }
      formData.append("name", data.name);
      formData.append("birth_date", data.birth_date);
      formData.append("gender", data.gender);
      formData.append("email", data.email);
      formData.append("phone", user?.phone as string);
      formData.append("alt_phone_no", data?.alt_phone_no as string);
      formData.append("address", data.address);
      formData.append("city", data.city);
      formData.append("country", siteConfig.phone.country);

      await updateProfile(formData).unwrap(); //updating user profile
      // Handle the successful response if necessary
      const updatedUser = await axiosInstance.get(`user`);
      dispatch(setUser(updatedUser.data.data));
      toast.success("Profile updated successfully!");
      return true;
    } catch (error) {
      // Handle the error if necessary
      toast.error("Failed to update profile");
      console.error(error);
      return false;
    }
  };

  return {
    handleUserUpdate,
  };
};

export default useProfileUpdate;

// Example usage:
// const updateUser = async (data: ProfileFormValues) => {
//   const isSuccess = await handleUserUpdate(data, profileImageFile);
//   if (isSuccess) {
//     setEditMode(false);
//   }
// };
