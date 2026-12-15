"use client";

import { SelectField } from "@/components/forms/select-field";
import { TextField } from "@/components/forms/text-field";
import { TextareaField } from "@/components/forms/textarea-field";
import type { FormState } from "@/lib/form-state";
import type { RegionOptions } from "@/lib/regions";
import type { StoreProfile } from "../types";

/**
 * Description, contact and region fields, shared by the create and the
 * settings form. Values come from the last submit, else from `defaults`.
 */
export function StoreDetailsFields({
  state,
  defaults,
  regions,
}: {
  state: FormState;
  defaults: StoreProfile;
  regions: RegionOptions;
}) {
  const value = (key: keyof StoreProfile) => state.values?.[key] ?? defaults[key];

  return (
    <>
      <TextareaField
        name="description"
        label="Description"
        rows={3}
        placeholder="What does your store sell?"
        defaultValue={value("description")}
        description="Used as the default SEO description. Up to 500 characters."
        errors={state.fieldErrors?.description}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          name="contactEmail"
          type="email"
          label="Contact email"
          autoComplete="email"
          placeholder="hello@yourstore.com"
          defaultValue={value("contactEmail")}
          errors={state.fieldErrors?.contactEmail}
        />
        <TextField
          name="contactPhone"
          type="tel"
          label="Contact phone"
          autoComplete="tel"
          placeholder="+880 1XXX-XXXXXX"
          defaultValue={value("contactPhone")}
          errors={state.fieldErrors?.contactPhone}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          name="country"
          label="Country"
          options={regions.countries}
          defaultValue={value("country")}
          errors={state.fieldErrors?.country}
        />
        <SelectField
          name="currency"
          label="Currency"
          options={regions.currencies}
          defaultValue={value("currency")}
          errors={state.fieldErrors?.currency}
        />
      </div>
      <SelectField
        name="timezone"
        label="Time zone"
        options={regions.timeZones}
        defaultValue={value("timezone")}
        description="Used for order times and scheduled content."
        errors={state.fieldErrors?.timezone}
      />
    </>
  );
}

export const DEFAULT_STORE_PROFILE: StoreProfile = {
  description: "",
  contactEmail: "",
  contactPhone: "",
  country: "BD",
  currency: "BDT",
  timezone: "Asia/Dhaka",
};
