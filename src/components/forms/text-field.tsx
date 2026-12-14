import type { ComponentProps, ReactNode } from "react";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

type TextFieldProps = Omit<ComponentProps<typeof Input>, "name"> & {
  name: string;
  label: ReactNode;
  description?: ReactNode;
  /** Error messages for this field, e.g. from FormState.fieldErrors */
  errors?: string[];
};

/** Label + input + description + errors, wired for accessibility. */
export function TextField({
  name,
  label,
  description,
  errors,
  id = name,
  ...inputProps
}: TextFieldProps) {
  const invalid = !!errors?.length;
  return (
    <Field data-invalid={invalid || undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        name={name}
        aria-invalid={invalid || undefined}
        {...inputProps}
      />
      {description && <FieldDescription>{description}</FieldDescription>}
      <FieldError errors={errors?.map((message) => ({ message }))} />
    </Field>
  );
}
