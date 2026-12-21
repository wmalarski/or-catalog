import { useId } from "react";
import { useFormStatus } from "react-dom";
import { decode } from "decode-formdata";
import { AlertCircleIcon, Loader2Icon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
import { Button } from "#/components/ui/button";
import { Card, CardContent } from "#/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { Textarea } from "#/components/ui/textarea";
import { m } from "#/integrations/paraglide/messages";

import { CategorySelect } from "#/modules/categories/components/category-select";

export type ProductFormValues = {
  title: string;
  price: string;
  description: string;
  images: string;
  category: string;
};

export type ProductFormState = {
  error: string | null;
  values: ProductFormValues;
};

export type ProductFormArgs = {
  title: string;
  price?: number;
  description?: string;
  images?: string[];
  category?: string;
};

export const emptyProductFormValues: ProductFormValues = {
  title: "",
  price: "",
  description: "",
  images: "",
  category: "",
};

export const emptyProductFormState: ProductFormState = {
  error: null,
  values: emptyProductFormValues,
};

export type ProductFormSource = {
  title: string;
  price?: number;
  description?: string;
  images?: string[];
  category?: string;
};

export const productToFormValues = (product: ProductFormSource): ProductFormValues => ({
  title: product.title,
  price: product.price === undefined ? "" : String(product.price),
  description: product.description ?? "",
  images: product.images?.join("\n") ?? "",
  category: product.category ?? "",
});

const getString = (record: Record<string, unknown>, key: string) => {
  const value = record[key];
  return typeof value === "string" ? value : "";
};

export const readProductFormValues = (formData: FormData): ProductFormValues => {
  const data = decode(formData);

  return {
    title: getString(data, "title"),
    price: getString(data, "price"),
    description: getString(data, "description"),
    images: getString(data, "images"),
    category: getString(data, "category"),
  };
};

const optionalText = (value: string) => {
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
};

const optionalNumber = (value: string) => {
  const trimmed = value.trim();
  return trimmed === "" ? undefined : Number(trimmed);
};

const imageSeparator = /[\n,]/;

export const buildProductFormArgs = (values: ProductFormValues): ProductFormArgs => {
  const images = values.images
    .split(imageSeparator)
    .map((image) => image.trim())
    .filter(Boolean);

  return {
    title: values.title.trim(),
    price: optionalNumber(values.price),
    description: optionalText(values.description),
    images: images.length > 0 ? images : undefined,
    category: optionalText(values.category),
  };
};

type ProductFormProps = {
  state: ProductFormState;
  formAction: (formData: FormData) => void;
  submitLabel: string;
  errorTitle: string;
};

export function ProductForm({ state, formAction, submitLabel, errorTitle }: ProductFormProps) {
  const titleId = useId();
  const priceId = useId();
  const descriptionId = useId();
  const imagesId = useId();
  const categoryId = useId();

  return (
    <Card>
      <CardContent>
        <form action={formAction}>
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor={titleId}>{m.products_form_title()}</FieldLabel>
              <Input
                id={titleId}
                name="title"
                defaultValue={state.values.title}
                placeholder={m.products_form_title_placeholder()}
                required
              />
            </Field>

            <Field>
              <FieldLabel htmlFor={priceId}>{m.products_form_price()}</FieldLabel>
              <Input
                id={priceId}
                name="price"
                type="number"
                inputMode="decimal"
                min={0}
                step="0.01"
                defaultValue={state.values.price}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor={descriptionId}>{m.products_form_description()}</FieldLabel>
              <Textarea
                id={descriptionId}
                name="description"
                defaultValue={state.values.description}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor={imagesId}>{m.products_form_images()}</FieldLabel>
              <Textarea
                id={imagesId}
                name="images"
                defaultValue={state.values.images}
                placeholder={m.products_form_images_placeholder()}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor={categoryId}>{m.products_form_category()}</FieldLabel>
              <CategorySelect
                id={categoryId}
                name="category"
                defaultValue={state.values.category}
              />
            </Field>

            {state.error ? (
              <ProductFormErrorAlert title={errorTitle} message={state.error} />
            ) : null}

            <ProductFormSubmitButton label={submitLabel} />
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}

function ProductFormErrorAlert({ title, message }: { title: string; message: string }) {
  return (
    <Alert variant="destructive">
      <AlertCircleIcon />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}

function ProductFormSubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending} aria-busy={pending}>
      {pending ? <Loader2Icon className="animate-spin" aria-hidden="true" /> : null}
      {label}
    </Button>
  );
}
