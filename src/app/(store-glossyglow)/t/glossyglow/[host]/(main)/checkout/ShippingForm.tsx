import type { FieldErrors, SubmitHandler, UseFormHandleSubmit, UseFormRegister } from "react-hook-form";
import type { ShippingFormValues } from "@glossyglow/types/order.type";
import type { Translations } from "@glossyglow/types/translation.type";
import type { User } from "@glossyglow/types/user.type";
import FieldsetInput from "@glossyglow/components/elements/FieldsetInput";
import ArticleLoader from "@glossyglow/components/elements/loaders/ArticleLoader";
import { siteConfig } from "@glossyglow/config/site";

interface ShippingFormProps {
  register: UseFormRegister<ShippingFormValues>;
  handleSubmit: UseFormHandleSubmit<ShippingFormValues>;
  handleCheckoutSubmit: SubmitHandler<ShippingFormValues>;
  errors: FieldErrors<ShippingFormValues>;
  user: User | null;
  isLoading: boolean;
  translations: Translations;
}

const ShippingForm = ({
  register,
  handleSubmit,
  handleCheckoutSubmit,
  errors,
  user,
  isLoading,
  translations,
}: ShippingFormProps) => {
  return (
    <div>
      <div className="text-left pb-5">
        <h3 className="text-xl">
          {translations["shipping-address"] || "Shipping Address"}
        </h3>
      </div>

      <form className="w-full" onSubmit={handleSubmit(handleCheckoutSubmit)}>
        {isLoading ? (
          <ArticleLoader />
        ) : (
          <>
            <div className="form-control mb-6">
              <FieldsetInput
                label={`${translations["name"] || "Name"}`}
                name="name"
                defaultValue={user?.name}
                register={register("name", {
                  required: "Name is required.",
                  // minLength: {
                  //   value: 10,
                  //   message: "Name is too small",
                  // },
                  // maxLength: {
                  //   value: 25,
                  //   message: "Name is too long",
                  // },
                })}
              />
              {errors.name && <p className="errorMsg">{errors.name.message}</p>}
            </div>

            <div className="form-control mb-6">
              <FieldsetInput
                label={translations["address"] || "Address"}
                name="address"
                defaultValue={user?.address ?? undefined}
                register={register("address", {
                  required: "Address line is required.",
                })}
              />
              {errors.address && (
                <p className="errorMsg">{errors.address.message}</p>
              )}
            </div>
            {/* <div className="form-control mb-6">
              <FieldsetInput
                label={translations["city"] || "City"}
                name="city"
                defaultValue={user?.city}
                register={register("city", {
                  required: "City is required.",
                })}
              />
              {errors.city && <p className="errorMsg">{errors.city.message}</p>}
            </div> */}
            <div className="form-control mb-6">
              <FieldsetInput
                label={`${translations["phone-number"] || "Phone Number"}`}
                name="phone"
                defaultValue={user?.phone || user?.alt_phone_no || undefined}
                register={register("phone", {
                  required: "Phone number is required.",
                  pattern: {
                    value: siteConfig.phone.patternWithCode,
                    message: "Please enter a valid bangladeshi number",
                  },
                })}
                type="tel"
                // disabled={!settings?.guest_ShippingForm}
              />

              {errors.phone && (
                <p className="errorMsg">{errors.phone.message}</p>
              )}
            </div>

            <div className="form-control mb-6">
              <FieldsetInput
                label={translations["Note"] || "Note"}
                name="note"
                register={register("note")}
              />

              {errors.note && <p className="errorMsg">{errors.note.message}</p>}
            </div>
          </>
        )}
        <div className="form-control my-6">
          <div className="border-b-2 border-slate-300 border-dashed"></div>
        </div>
      </form>
    </div>
  );
};

export default ShippingForm;
