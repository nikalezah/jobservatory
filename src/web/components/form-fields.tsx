import {
  Controller,
  type Control,
  type FieldPathByValue,
  type FieldValues,
} from "react-hook-form";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

type TextFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPathByValue<T, string | undefined>;
  label: string;
  description?: string;
  placeholder?: string;
  rows?: number;
  multiline?: boolean;
};

export function TextField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  placeholder,
  rows,
  multiline,
}: TextFieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const props = {
          id: field.name,
          name: field.name,
          ref: field.ref,
          value: typeof field.value === "string" ? field.value : "",
          onChange: field.onChange,
          onBlur: field.onBlur,
          placeholder,
          "aria-invalid": fieldState.invalid,
        };
        return (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
            {multiline ? (
              <Textarea {...props} rows={rows} />
            ) : (
              <Input {...props} />
            )}
            {description && <FieldDescription>{description}</FieldDescription>}
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        );
      }}
    />
  );
}

type SwitchFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPathByValue<T, boolean>;
  label: string;
  description?: string;
};

export function SwitchField<T extends FieldValues>({
  control,
  name,
  label,
  description,
}: SwitchFieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
            {description && <FieldDescription>{description}</FieldDescription>}
          </FieldContent>
          <Switch
            id={field.name}
            checked={field.value === true}
            onCheckedChange={field.onChange}
          />
        </Field>
      )}
    />
  );
}
