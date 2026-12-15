import type { ComponentProps, ReactNode } from "react";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";

type TextareaFieldProps = Omit<ComponentProps<typeof Textarea>, "name"> & {
  name: string;
  label: ReactNode;
  description?: ReactNode;
  errors?: string[];
};

/** Label + textarea + description + errors. */
export function TextareaField({ name, label, description, errors, id = name, ...props }: TextareaFieldProps) {
  const invalid = !!errors?.length;
  return (
    <Field data-invalid={invalid || undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Textarea id={id} name={name} aria-invalid={invalid || undefined} {...props} />
      {description && <FieldDescription>{description}</FieldDescription>}
      <FieldError errors={errors?.map((message) => ({ message }))} />
    </Field>
  );
}
