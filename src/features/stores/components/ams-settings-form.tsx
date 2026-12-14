"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/forms/form-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { TextField } from "@/components/forms/text-field";
import { FieldGroup } from "@/components/ui/field";
import { initialFormState } from "@/lib/form-state";
import { saveAmsSettingsAction } from "../server/actions";
import type { StoreDetails } from "../types";

export function AmsSettingsForm({ store }: { store: StoreDetails }) {
  const [state, action] = useActionState(
    saveAmsSettingsAction.bind(null, store.slug),
    initialFormState,
  );
  const settings = store.settings;

  return (
    // key resets the inputs to the saved values after a successful save
    <form action={action} noValidate key={state.success ?? "form"}>
      <FieldGroup>
        <FormMessage state={state} />
        <TextField
          name="amsBaseUrl"
          type="url"
          label="AMS API URL"
          defaultValue={state.values?.amsBaseUrl ?? settings?.amsBaseUrl}
          description="Usually https://software.akaarserver.xyz/api/v5"
          errors={state.fieldErrors?.amsBaseUrl}
          required
        />
        <TextField
          name="amsPublicKey"
          label="Public key"
          autoComplete="off"
          defaultValue={state.values?.amsPublicKey ?? settings?.amsPublicKey ?? ""}
          errors={state.fieldErrors?.amsPublicKey}
          required
        />
        <TextField
          name="amsPrivateKey"
          type="password"
          label="Private key"
          autoComplete="new-password"
          placeholder={settings?.hasAmsPrivateKey ? "•••••••• (saved)" : ""}
          description={
            settings?.hasAmsPrivateKey
              ? "Leave blank to keep the saved key. Stored encrypted."
              : "Needed for orders and payments. Stored encrypted."
          }
          errors={state.fieldErrors?.amsPrivateKey}
        />
        <div>
          <SubmitButton>Save and test connection</SubmitButton>
        </div>
      </FieldGroup>
    </form>
  );
}
