"use client";

import { useActionState, useState } from "react";
import { FormMessage } from "@/components/forms/form-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { TextField } from "@/components/forms/text-field";
import { FieldGroup } from "@/components/ui/field";
import { initialFormState } from "@/lib/form-state";
import { createStoreAction } from "../server/actions";

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export function CreateStoreForm() {
  const [state, action] = useActionState(createStoreAction, initialFormState);
  const [name, setName] = useState(state.values?.name ?? "");
  const [slug, setSlug] = useState(state.values?.slug ?? "");
  // Keep suggesting a slug from the name until the user edits it by hand.
  const [slugTouched, setSlugTouched] = useState(!!state.values?.slug);

  return (
    <form action={action} noValidate>
      <FieldGroup>
        <FormMessage state={state} />
        <TextField
          name="name"
          label="Store name"
          placeholder="Glossy Glow"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (!slugTouched) setSlug(slugify(e.target.value));
          }}
          errors={state.fieldErrors?.name}
          required
        />
        <TextField
          name="slug"
          label="Store URL"
          placeholder="glossyglow"
          value={slug}
          onChange={(e) => {
            setSlugTouched(true);
            setSlug(e.target.value.toLowerCase());
          }}
          description="Lowercase letters, numbers and hyphens. Used for your free subdomain and can't be changed later."
          errors={state.fieldErrors?.slug}
          required
        />
        <SubmitButton>Create store</SubmitButton>
      </FieldGroup>
    </form>
  );
}
