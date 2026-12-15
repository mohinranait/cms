"use client";

import { useActionState, useState } from "react";
import { FormMessage } from "@/components/forms/form-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { TextField } from "@/components/forms/text-field";
import { FieldGroup, FieldSeparator } from "@/components/ui/field";
import { initialFormState } from "@/lib/form-state";
import type { RegionOptions } from "@/lib/regions";
import { slugify } from "../schemas";
import { createStoreAction } from "../server/actions";
import { DEFAULT_STORE_PROFILE, StoreDetailsFields } from "./store-details-fields";

export function CreateStoreForm({ regions, rootDomain }: { regions: RegionOptions; rootDomain: string }) {
  const [state, action] = useActionState(createStoreAction, initialFormState);
  const [name, setName] = useState(state.values?.name ?? "");
  const [slug, setSlug] = useState(state.values?.slug ?? "");
  // Follow the name until the user edits the URL by hand.
  const [slugTouched, setSlugTouched] = useState(!!state.values?.slug);
  const shownSlug = slugTouched ? slug : slugify(name);

  return (
    <form action={action} noValidate>
      <FieldGroup>
        <FormMessage state={state} />
        <TextField
          name="name"
          label="Store name"
          placeholder="My Fashion Store"
          value={name}
          onChange={(e) => setName(e.target.value)}
          errors={state.fieldErrors?.name}
          autoFocus
          required
        />
        {/* Untouched: submit blank so the server picks a free slug from the name. */}
        {!slugTouched && <input type="hidden" name="slug" value="" />}
        <TextField
          name={slugTouched ? "slug" : "slugPreview"}
          id="slug"
          label="Store URL"
          placeholder="my-fashion-store"
          value={shownSlug}
          onChange={(e) => {
            setSlugTouched(true);
            setSlug(e.target.value.toLowerCase());
          }}
          description={
            <>
              Your free address:{" "}
              <span className="font-medium break-all text-foreground">
                {shownSlug || "your-store"}.{rootDomain}
              </span>
              . If it&apos;s taken we add a number. It can&apos;t be changed later.
            </>
          }
          errors={state.fieldErrors?.slug}
        />
        <FieldSeparator>Store details</FieldSeparator>
        <StoreDetailsFields state={state} defaults={DEFAULT_STORE_PROFILE} regions={regions} />
        <SubmitButton className="w-full sm:w-auto">Create store</SubmitButton>
      </FieldGroup>
    </form>
  );
}
