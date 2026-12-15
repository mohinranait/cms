"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/forms/form-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { TextField } from "@/components/forms/text-field";
import { FieldGroup } from "@/components/ui/field";
import { type FormState, initialFormState } from "@/lib/form-state";
import {
  changeEmailAction,
  changePasswordAction,
  signOutOtherSessionsAction,
  updateProfileAction,
} from "../server/actions";

export function ProfileForm({ name }: { name: string }) {
  const [state, action] = useActionState(updateProfileAction, initialFormState);
  return (
    <form action={action} noValidate>
      <FieldGroup>
        <FormMessage state={state} />
        <TextField
          name="name"
          label="Name"
          autoComplete="name"
          defaultValue={state.values?.name ?? name}
          errors={state.fieldErrors?.name}
          required
        />
        <div>
          <SubmitButton>Save</SubmitButton>
        </div>
      </FieldGroup>
    </form>
  );
}

export function ChangeEmailForm({ email }: { email: string }) {
  const [state, action] = useActionState(changeEmailAction, initialFormState);
  return (
    // Remount after success so the password field is cleared.
    <form action={action} noValidate key={state.success ?? "email"}>
      <FieldGroup>
        <FormMessage state={state} />
        <TextField
          name="email"
          type="email"
          label="Email"
          autoComplete="email"
          defaultValue={state.success ? email : (state.values?.email ?? email)}
          errors={state.fieldErrors?.email}
          required
        />
        <TextField
          name="currentPassword"
          id="email-current-password"
          type="password"
          label="Current password"
          autoComplete="current-password"
          errors={state.fieldErrors?.currentPassword}
          required
        />
        <div>
          <SubmitButton>Change email</SubmitButton>
        </div>
      </FieldGroup>
    </form>
  );
}

export function ChangePasswordForm() {
  const [state, action] = useActionState(changePasswordAction, initialFormState);
  return (
    <form action={action} noValidate key={state.success ?? "password"}>
      <FieldGroup>
        <FormMessage state={state} />
        <TextField
          name="currentPassword"
          type="password"
          label="Current password"
          autoComplete="current-password"
          errors={state.fieldErrors?.currentPassword}
          required
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            name="password"
            type="password"
            label="New password"
            autoComplete="new-password"
            description="At least 8 characters"
            errors={state.fieldErrors?.password}
            required
          />
          <TextField
            name="confirmPassword"
            type="password"
            label="Confirm new password"
            autoComplete="new-password"
            errors={state.fieldErrors?.confirmPassword}
            required
          />
        </div>
        <div>
          <SubmitButton>Change password</SubmitButton>
        </div>
      </FieldGroup>
    </form>
  );
}

export function SignOutOthersForm({ otherSessions }: { otherSessions: number }) {
  const [state, action] = useActionState<FormState>(signOutOtherSessionsAction, initialFormState);
  return (
    <form action={action} className="space-y-4">
      <FormMessage state={state} />
      <p className="text-sm text-muted-foreground">
        {otherSessions === 0
          ? "You're only signed in on this device."
          : `You're signed in on ${otherSessions} other ${otherSessions === 1 ? "device" : "devices"}.`}
      </p>
      <SubmitButton variant="outline" disabled={otherSessions === 0}>
        Sign out other devices
      </SubmitButton>
    </form>
  );
}
