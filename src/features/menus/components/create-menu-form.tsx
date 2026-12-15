"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { FormMessage } from "@/components/forms/form-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { TextField } from "@/components/forms/text-field";
import { initialFormState, type FormState } from "@/lib/form-state";
import { createMenuAction } from "../server/actions";

export function CreateMenuForm({ slug }: { slug: string }) {
  const router = useRouter();
  const [state, action] = useActionState(createMenuAction.bind(null, slug), initialFormState as FormState & { menuId?: string });
  const opened = useRef<string | null>(null);
  useEffect(() => {
    if (state.menuId && opened.current !== state.menuId) {
      opened.current = state.menuId;
      router.push(`/admin/${slug}/menus/${state.menuId}`);
    }
  }, [state.menuId, router, slug]);
  return (
    <form action={action} noValidate className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-start">
      <div className="sm:col-span-3">
        <FormMessage state={state.menuId ? {} : state} />
      </div>
      <TextField name="name" label="Name" placeholder="Top bar menu" defaultValue={state.values?.name} errors={state.fieldErrors?.name} />
      <TextField name="handle" label="Handle" placeholder="top-bar" description="Used to pick the menu in widgets" defaultValue={state.values?.handle} errors={state.fieldErrors?.handle} />
      <SubmitButton className="sm:mt-6">Create menu</SubmitButton>
    </form>
  );
}
