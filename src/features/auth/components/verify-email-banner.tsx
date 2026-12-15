"use client";

import { useActionState } from "react";
import { MailWarning } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { FormState } from "@/lib/form-state";
import { initialFormState } from "@/lib/form-state";
import { resendVerificationAction } from "../server/actions";

/** Reminder shown in the admin until the user verifies their email. */
export function VerifyEmailBanner({ email }: { email: string }) {
  const [state, action, pending] = useActionState<FormState>(resendVerificationAction, initialFormState);

  return (
    <div className="flex flex-col gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-950 sm:flex-row sm:items-center sm:justify-between md:px-6 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-100">
      <p className="flex items-start gap-2">
        <MailWarning className="mt-0.5 size-4 shrink-0" />
        <span>
          {state.success ?? state.error ?? (
            <>
              Please verify your email <span className="font-medium break-all">{email}</span>. Check your inbox
              for the link.
            </>
          )}
        </span>
      </p>
      {!state.success && (
        <form action={action}>
          <Button type="submit" size="sm" variant="outline" disabled={pending} className="w-full bg-transparent sm:w-auto">
            Resend email
          </Button>
        </form>
      )}
    </div>
  );
}
