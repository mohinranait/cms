"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/forms/form-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { TextField } from "@/components/forms/text-field";
import { FieldGroup } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { initialFormState } from "@/lib/form-state";
import { BKASH_LIVE_URL, BKASH_SANDBOX_URL } from "../schemas";
import { saveBkashAction, saveSslczAction } from "../server/actions";
import type { PaymentSettings } from "../server/queries";

function secretPlaceholder(saved: boolean) {
  return saved ? "•••••••• (saved)" : "";
}

export function SslczForm({ slug, settings }: { slug: string; settings: PaymentSettings }) {
  const [state, action] = useActionState(saveSslczAction.bind(null, slug), initialFormState);
  return (
    <form action={action} noValidate key={state.success ?? "form"}>
      <FieldGroup>
        <FormMessage state={state} />
        <TextField
          name="sslczStoreId"
          label="Store ID"
          autoComplete="off"
          defaultValue={state.values?.sslczStoreId ?? settings.sslczStoreId}
          description="Leave empty to turn SSLCommerz off."
          errors={state.fieldErrors?.sslczStoreId}
        />
        <TextField
          name="sslczStorePassword"
          type="password"
          label="Store password"
          autoComplete="new-password"
          placeholder={secretPlaceholder(settings.hasSslczPassword)}
          description={settings.hasSslczPassword ? "Leave blank to keep the saved password." : undefined}
          errors={state.fieldErrors?.sslczStorePassword}
        />
        <div className="flex items-center gap-3">
          <Switch id="sslczLive" name="sslczLive" value="on" defaultChecked={settings.sslczLive} />
          <Label htmlFor="sslczLive">Live mode (off uses the sandbox)</Label>
        </div>
        <div>
          <SubmitButton>Save SSLCommerz</SubmitButton>
        </div>
      </FieldGroup>
    </form>
  );
}

export function BkashForm({ slug, settings }: { slug: string; settings: PaymentSettings }) {
  const [state, action] = useActionState(saveBkashAction.bind(null, slug), initialFormState);
  return (
    <form action={action} noValidate key={state.success ?? "form"}>
      <FieldGroup>
        <FormMessage state={state} />
        <TextField
          name="bkashBaseUrl"
          type="url"
          label="API URL"
          defaultValue={state.values?.bkashBaseUrl ?? (settings.bkashBaseUrl || BKASH_SANDBOX_URL)}
          description={`Sandbox: ${BKASH_SANDBOX_URL} · Live: ${BKASH_LIVE_URL}`}
          errors={state.fieldErrors?.bkashBaseUrl}
        />
        <TextField
          name="bkashAppKey"
          label="App key"
          autoComplete="off"
          defaultValue={state.values?.bkashAppKey ?? settings.bkashAppKey}
          description="Leave empty to turn bKash off."
          errors={state.fieldErrors?.bkashAppKey}
        />
        <TextField
          name="bkashAppSecret"
          type="password"
          label="App secret"
          autoComplete="new-password"
          placeholder={secretPlaceholder(settings.hasBkashAppSecret)}
          errors={state.fieldErrors?.bkashAppSecret}
        />
        <TextField
          name="bkashUsername"
          label="Username"
          autoComplete="off"
          defaultValue={state.values?.bkashUsername ?? settings.bkashUsername}
          errors={state.fieldErrors?.bkashUsername}
        />
        <TextField
          name="bkashPassword"
          type="password"
          label="Password"
          autoComplete="new-password"
          placeholder={secretPlaceholder(settings.hasBkashPassword)}
          errors={state.fieldErrors?.bkashPassword}
        />
        <div>
          <SubmitButton>Save bKash</SubmitButton>
        </div>
      </FieldGroup>
    </form>
  );
}
