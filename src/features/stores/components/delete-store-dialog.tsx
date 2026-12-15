"use client";

import { useActionState, useState } from "react";
import { Trash2 } from "lucide-react";
import { FormMessage } from "@/components/forms/form-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { TextField } from "@/components/forms/text-field";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { initialFormState } from "@/lib/form-state";
import { deleteStoreAction } from "../server/actions";

export function DeleteStoreDialog({ slug, name }: { slug: string; name: string }) {
  const [state, action] = useActionState(deleteStoreAction.bind(null, slug), initialFormState);
  const [confirm, setConfirm] = useState("");

  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="destructive" />}>
        <Trash2 />
        Delete store
      </AlertDialogTrigger>
      <AlertDialogContent>
        <form action={action} noValidate className="grid gap-4">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {name}?</AlertDialogTitle>
            <AlertDialogDescription>
              The storefront goes offline and its theme, sliders, images, domains and settings are deleted
              for good. Products and orders in AMS are not touched.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <FormMessage state={state} />
          <TextField
            name="confirm"
            label={
              <>
                Type <span className="font-mono">{slug}</span> to confirm
              </>
            }
            autoComplete="off"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            errors={state.fieldErrors?.confirm}
          />
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <SubmitButton variant="destructive" disabled={confirm.trim() !== slug}>
              Delete store
            </SubmitButton>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
