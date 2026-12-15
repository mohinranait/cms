import type { ComponentProps, ReactNode } from "react";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";

type SelectFieldProps = Omit<ComponentProps<typeof NativeSelect>, "name" | "children"> & {
  name: string;
  label: ReactNode;
  options: { value: string; label: string }[];
  description?: ReactNode;
  errors?: string[];
  /** Adds an empty first option */
  placeholder?: string;
};

/**
 * Label + native select + description + errors. A native select keeps long
 * lists (countries, time zones) searchable by typing and easy on phones.
 */
export function SelectField({
  name,
  label,
  options,
  description,
  errors,
  placeholder,
  id = name,
  className,
  ...selectProps
}: SelectFieldProps) {
  const invalid = !!errors?.length;
  return (
    <Field data-invalid={invalid || undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <NativeSelect
        id={id}
        name={name}
        aria-invalid={invalid || undefined}
        className={className ?? "w-full"}
        {...selectProps}
      >
        {placeholder !== undefined && <NativeSelectOption value="">{placeholder}</NativeSelectOption>}
        {options.map((o) => (
          <NativeSelectOption key={o.value} value={o.value}>
            {o.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      {description && <FieldDescription>{description}</FieldDescription>}
      <FieldError errors={errors?.map((message) => ({ message }))} />
    </Field>
  );
}
