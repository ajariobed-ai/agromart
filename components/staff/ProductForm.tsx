'use client'

import { useActionState, useEffect, useState } from 'react'
import Alert from '@/components/ui/Alert'
import Field, { inputClass, labelClass } from '@/components/ui/Field'
import SubmitButton from '@/components/ui/SubmitButton'
import type { Product } from '@/lib/types/database'
import { validateProduct, type ProductInput } from '@/lib/validation/product'
import { idleFormState } from '@/lib/validation/form'
import { createProductAction, updateProductAction } from '@/app/app/staff/products/actions'

type ProductFormProps = {
  mode: 'create' | 'edit'
  product?: Product
  categories: string[]
  onDone?: () => void
}

const emptyValues: ProductInput = {
  name: '',
  description: '',
  category: '',
  unit: '',
  price: '',
  quantityAvailable: '0',
  imageUrl: '',
}

export default function ProductForm({
  mode,
  product,
  categories,
  onDone,
}: ProductFormProps) {
  const [state, formAction] = useActionState(
    mode === 'create' ? createProductAction : updateProductAction,
    idleFormState
  )
  const [values, setValues] = useState<ProductInput>(
    product
      ? {
          name: product.name,
          description: product.description ?? '',
          category: product.category ?? '',
          unit: product.unit,
          price: String(product.price),
          quantityAvailable: String(product.quantity_available),
          imageUrl: product.image_url ?? '',
        }
      : emptyValues
  )
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({})

  const errors = Object.keys(clientErrors).length > 0 ? clientErrors : state.fieldErrors ?? {}

  useEffect(() => {
    if (state.status === 'success' && onDone) {
      onDone()
    }
  }, [state.status, onDone])

  const update =
    (field: keyof ProductInput) =>
    (
      event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
      setValues((current) => ({ ...current, [field]: event.target.value }))
    }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    const nextErrors = validateProduct(values)
    if (Object.keys(nextErrors).length > 0) {
      event.preventDefault()
      setClientErrors(nextErrors)
      return
    }
    setClientErrors({})
  }

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <h2 className="text-base font-bold text-gray-900">
          {mode === 'create' ? 'Add a product' : `Edit ${product?.name ?? 'product'}`}
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          {mode === 'create'
            ? 'New products are added to your store and shown in the catalogue immediately.'
            : 'Changes are saved to your store only. The product keeps its original store.'}
        </p>
      </div>

      {product && <input type="hidden" name="productId" value={product.id} />}

      {state.status === 'error' && state.message && (
        <Alert variant="error">{state.message}</Alert>
      )}
      {state.status === 'success' && !onDone && state.message && (
        <Alert variant="success">{state.message}</Alert>
      )}

      <Field id={`${mode}-name`} label="Product name" required error={errors.name}>
        <input
          id={`${mode}-name`}
          name="name"
          type="text"
          value={values.name}
          onChange={update('name')}
          maxLength={140}
          aria-required="true"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? `${mode}-name-error` : undefined}
          className={inputClass(Boolean(errors.name))}
          placeholder="e.g. NPK 20-10-10 fertilizer"
        />
      </Field>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field
          id={`${mode}-category`}
          label="Category"
          hint="Optional. Reuse an existing category so filters stay tidy."
          error={errors.category}
        >
          <input
            id={`${mode}-category`}
            name="category"
            type="text"
            list={`${mode}-category-options`}
            value={values.category}
            onChange={update('category')}
            maxLength={60}
            aria-invalid={Boolean(errors.category)}
            aria-describedby={
              errors.category ? `${mode}-category-error` : `${mode}-category-hint`
            }
            className={inputClass(Boolean(errors.category))}
            placeholder="e.g. Fertilizer"
          />
          <datalist id={`${mode}-category-options`}>
            {categories.map((category) => (
              <option key={category} value={category} />
            ))}
          </datalist>
        </Field>

        <Field
          id={`${mode}-unit`}
          label="Unit of sale"
          required
          hint="For example bag, kg, litre or piece."
          error={errors.unit}
        >
          <input
            id={`${mode}-unit`}
            name="unit"
            type="text"
            value={values.unit}
            onChange={update('unit')}
            maxLength={32}
            aria-required="true"
            aria-invalid={Boolean(errors.unit)}
            aria-describedby={errors.unit ? `${mode}-unit-error` : `${mode}-unit-hint`}
            className={inputClass(Boolean(errors.unit))}
            placeholder="e.g. 50 kg bag"
          />
        </Field>

        <Field
          id={`${mode}-price`}
          label="Price (₦)"
          required
          hint="Naira only. Decimals are allowed, for example 42000.50."
          error={errors.price}
        >
          <input
            id={`${mode}-price`}
            name="price"
            type="text"
            inputMode="decimal"
            value={values.price}
            onChange={update('price')}
            aria-required="true"
            aria-invalid={Boolean(errors.price)}
            aria-describedby={errors.price ? `${mode}-price-error` : `${mode}-price-hint`}
            className={inputClass(Boolean(errors.price))}
            placeholder="42000"
          />
        </Field>

        <Field
          id={`${mode}-quantity`}
          label="Quantity available"
          required
          hint="Whole units. Set 0 to show the product as sold out."
          error={errors.quantityAvailable}
        >
          <input
            id={`${mode}-quantity`}
            name="quantityAvailable"
            type="text"
            inputMode="numeric"
            value={values.quantityAvailable}
            onChange={update('quantityAvailable')}
            aria-required="true"
            aria-invalid={Boolean(errors.quantityAvailable)}
            aria-describedby={
              errors.quantityAvailable
                ? `${mode}-quantity-error`
                : `${mode}-quantity-hint`
            }
            className={inputClass(Boolean(errors.quantityAvailable))}
            placeholder="0"
          />
        </Field>
      </div>

      <div>
        <label htmlFor={`${mode}-description`} className={labelClass}>
          Description
        </label>
        <textarea
          id={`${mode}-description`}
          name="description"
          rows={3}
          value={values.description}
          onChange={update('description')}
          maxLength={2000}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={
            errors.description ? `${mode}-description-error` : undefined
          }
          className={`${inputClass(Boolean(errors.description))} min-h-[96px]`}
          placeholder="Size, formulation or anything a farmer should know."
        />
        {errors.description && (
          <p
            id={`${mode}-description-error`}
            role="alert"
            className="mt-2 text-sm font-medium text-red-700"
          >
            {errors.description}
          </p>
        )}
      </div>

      <Field
        id={`${mode}-image`}
        label="Image URL"
        hint="Optional. Must start with https://. Leave blank if there is no photo."
        error={errors.imageUrl}
      >
        <input
          id={`${mode}-image`}
          name="imageUrl"
          type="url"
          value={values.imageUrl}
          onChange={update('imageUrl')}
          aria-invalid={Boolean(errors.imageUrl)}
          aria-describedby={errors.imageUrl ? `${mode}-image-error` : `${mode}-image-hint`}
          className={inputClass(Boolean(errors.imageUrl))}
          placeholder="https://example.com/photo.jpg"
        />
      </Field>

      <div className="flex flex-col gap-3 sm:flex-row">
        <SubmitButton
          pendingText={mode === 'create' ? 'Adding…' : 'Saving…'}
          className="sm:w-auto"
        >
          {mode === 'create' ? 'Add product' : 'Save changes'}
        </SubmitButton>

        {onDone && (
          <button
            type="button"
            onClick={onDone}
            className="inline-flex items-center justify-center rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-800 transition hover:bg-gray-50"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}
