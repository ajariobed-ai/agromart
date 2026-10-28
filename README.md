# Argomart — Step 1 Foundation

Argomart is a planned agricultural marketplace for Nigeria where farmers, buyers and
agricultural stores can meet. **This repository contains Step 1 only: project setup and
the landing page.** No authentication, database, payments or marketplace features are
implemented.

## Stack

- [Next.js](https://nextjs.org/) 16 (App Router, Turbopack)
- React 19 + TypeScript (strict)
- Tailwind CSS 3
- ESLint 9 (flat config, `eslint-config-next/core-web-vitals`)
- npm

## Getting started

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

Other scripts:

```bash
npm run lint    # ESLint
npm run build   # production build
npm start       # serve the production build
```

## Project structure

```
app/
  globals.css     Global Tailwind layers, focus styles, reduced-motion handling
  icon.svg        Original favicon mark
  layout.tsx      Root layout and page metadata
  page.tsx        Landing page composition + skip link
components/
  Header.tsx      Sticky header: logo, EN/Pidgin switch, Sign up / Log in
  Hero.tsx        Headline, supporting copy, CTAs, CSS/SVG illustration
  HowItWorks.tsx  Three planned steps
  Benefits.tsx    Four benefits
  FAQ.tsx         Accessible accordion
  ContactForm.tsx Client-validated contact form (prototype)
  Footer.tsx      Branding, navigation, contact and legal placeholders
  Logo.tsx        Original inline-SVG wordmark
  Modal.tsx       Shared accessible notice dialog
public/
  images/         Reserved for real imagery in later steps
  icons/          Reserved for icon assets in later steps
```

## What is real in Step 1

- The landing page layout, responsive behaviour and styling.
- Keyboard-accessible navigation, visible focus styles, semantic headings.
- The FAQ accordion (expand/collapse) with `aria-expanded` / `aria-controls`.
- Client-side validation on the contact form, with accessible error messages.

## What is a placeholder

Everything that needs a backend or business rules that are not yet confirmed:

| Placeholder | Behaviour today |
| --- | --- |
| Sign up / Log in | Opens a notice explaining accounts are not built. |
| Get started | Opens a notice; no registration is created. |
| Farmer: sell produce | Opens a notice; no listing flow exists. |
| EN / Pidgin switch | Toggles the UI state only; translations are not implemented. |
| Contact form | Validates locally, then states clearly that nothing was sent or saved. Nothing is written to storage. |
| Privacy Policy, Terms of Service, Reservation Policy | Labelled "Placeholder" and open a draft notice. |
| Store stock / reservations / produce listings | Described as planned features, not live data. |

The hero stock card is an illustration and is labelled as sample data.

## Deferred business rules

- The reservation deposit percentage is **not** defined anywhere; the copy only states
  that a deposit is deducted from the item price on collection.
- The 24-hour reservation window is described as the intended policy, subject to the
  final published reservation policy.
- Whether stock browsing requires an account is **not** stated either way.
- Phone-first registration is described as a plan; SMS registration is not claimed to
  work.

## Environment variables

None are required for Step 1. `.env.example` documents future configuration
(Supabase, Paystack, SMS/email) with empty placeholders. Copy it to `.env.local` if you
need it later; `.env.local` is git-ignored.

## Next step (Step 2)

Supabase project setup, authentication (including phone-first options), user roles, and
the store/product schema that the stock listing and reservation flows will rely on.
