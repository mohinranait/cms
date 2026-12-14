"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/forms/form-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { TextField } from "@/components/forms/text-field";
import { FieldGroup } from "@/components/ui/field";
import { initialFormState } from "@/lib/form-state";
import { addDomainAction } from "../server/actions";

export function AddDomainForm({ slug }: { slug: string }) {
  const [state, action] = useActionState(addDomainAction.bind(null, slug), initialFormState);

  return (
    <form action={action} noValidate key={state.success ?? "form"}>
      <FieldGroup>
        <FormMessage state={state} />
        <TextField
          name="hostname"
          label="Domain"
          placeholder="shop.example.com"
          autoComplete="off"
          defaultValue={state.values?.hostname}
          errors={state.fieldErrors?.hostname}
          required
        />
        <div>
          <SubmitButton>Add domain</SubmitButton>
        </div>
      </FieldGroup>
    </form>
  );
}
