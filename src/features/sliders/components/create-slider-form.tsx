"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/forms/submit-button";
import { TextField } from "@/components/forms/text-field";
import { initialFormState } from "@/lib/form-state";
import { createSliderAction } from "../server/actions";

export function CreateSliderForm({ slug }: { slug: string }) {
  const [state, action] = useActionState(createSliderAction.bind(null, slug), initialFormState);
  return (
    <form action={action} noValidate className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <div className="flex-1">
        <TextField
          name="name"
          label="Name"
          placeholder="Home page hero"
          defaultValue={state.values?.name}
          errors={state.fieldErrors?.name}
          required
        />
      </div>
      <SubmitButton className="sm:mt-6">Create slider</SubmitButton>
    </form>
  );
}
