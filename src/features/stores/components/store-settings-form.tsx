"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/forms/form-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { TextField } from "@/components/forms/text-field";
import { FieldGroup } from "@/components/ui/field";
import { initialFormState } from "@/lib/form-state";
import type { RegionOptions } from "@/lib/regions";
import { updateStoreAction } from "../server/actions";
import type { StoreDetails } from "../types";
import { StoreDetailsFields } from "./store-details-fields";

export function StoreSettingsForm({
  store,
  regions,
  readOnly,
}: {
  store: StoreDetails;
  regions: RegionOptions;
  /** Staff can see but not change store details */
  readOnly: boolean;
}) {
  const [state, action] = useActionState(updateStoreAction.bind(null, store.slug), initialFormState);

  return (
    <form action={action} noValidate>
      <fieldset disabled={readOnly} className="contents">
        <FieldGroup>
          <FormMessage state={state} />
          <TextField
            name="name"
            label="Store name"
            defaultValue={state.values?.name ?? store.name}
            errors={state.fieldErrors?.name}
            required
          />
          <StoreDetailsFields state={state} defaults={store} regions={regions} />
          {!readOnly && (
            <div className="flex justify-end">
              <SubmitButton className="w-full sm:w-auto">Save changes</SubmitButton>
            </div>
          )}
        </FieldGroup>
      </fieldset>
    </form>
  );
}
