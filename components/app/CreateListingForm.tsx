'use client'

import { useActionState } from 'react'
import Alert from '@/components/ui/Alert'
import Field, { inputClass } from '@/components/ui/Field'
import SubmitButton from '@/components/ui/SubmitButton'
import ListingPhotoField from './ListingPhotoField'
import { NIGERIAN_STATES } from '@/lib/nigeria-states'
import { idleFormState } from '@/lib/validation/form'
import { createListingFromDashboard } from '@/src/server/dashboard-actions'
import { marketplaceTranslations, type MarketplaceLanguage } from '@/lib/marketplace-translations'

export default function CreateListingForm({ language = 'en' }: { language?: MarketplaceLanguage }) {
  const t = marketplaceTranslations[language]
  const [state, formAction] = useActionState(createListingFromDashboard, idleFormState)

  return (
    <form action={formAction} className="space-y-5">
      {state.status === 'error' && state.message && <Alert variant="error">{state.message}</Alert>}
      {state.status === 'success' && state.message && <Alert variant="success">{state.message}</Alert>}

      <Field id="title" label="Produce name" required error={state.fieldErrors?.title}>
        <input id="title" name="title" required maxLength={160} className={inputClass(Boolean(state.fieldErrors?.title))} placeholder="e.g. Fresh tomatoes" />
      </Field>
      <Field id="category" label={t.category} required>
        <select id="category" name="category" required defaultValue="other" className={inputClass()}>
          <option value="vegetables">{t.vegetables}</option><option value="tubers">{t.tubers}</option><option value="grains">{t.grains}</option><option value="fruits">{t.fruits}</option><option value="fertilizer">{t.fertilizer}</option><option value="other">{t.other}</option>
        </select>
      </Field>
      <Field id="availableQuantity" label={t.availableQuantityLabel} required>
        <input id="availableQuantity" name="availableQuantity" required type="number" min="1" step="1" className={inputClass()} placeholder="100" />
      </Field>
      <Field id="unit" label={t.unitLabel} required hint={t.unitPlaceholder}>
        <input id="unit" name="unit" required maxLength={40} className={inputClass()} placeholder="tomato" />
      </Field>
      <Field id="priceNaira" label={t.pricePerUnit} required error={state.fieldErrors?.priceNaira} hint="We store money as whole kobo amounts.">
        <input id="priceNaira" name="priceNaira" required inputMode="decimal" className={inputClass(Boolean(state.fieldErrors?.priceNaira))} placeholder="2500.00" />
      </Field>
      <Field id="state" label="State" required>
        <select id="state" name="state" required defaultValue="" className={inputClass()}>
          <option value="" disabled>Select your state</option>
          {NIGERIAN_STATES.map((stateName) => <option key={stateName} value={stateName}>{stateName}</option>)}
        </select>
      </Field>
      <ListingPhotoField />
      <SubmitButton pendingText="Publishing listing…">Publish produce</SubmitButton>
    </form>
  )
}
