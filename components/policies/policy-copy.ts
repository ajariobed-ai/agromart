export type PolicyId = 'privacy' | 'terms' | 'reservation'

export type PolicySection = {
  heading: string
  paragraphs?: string[]
  bullets?: string[]
}

export type PolicyCopy = {
  title: string
  intro: string
  updated: string
  contactLabel: string
  sections: PolicySection[]
}

export const policyCopy: Record<PolicyId, { en: PolicyCopy; pidgin: PolicyCopy }> = {
  privacy: {
    en: {
      title: 'Privacy Policy',
      intro: 'This policy explains how Argomart handles information when you use our marketplace to browse produce, list products, place orders, arrange pickup, or contact us.',
      updated: 'Last updated: October 30, 2026',
      contactLabel: 'Privacy questions and requests',
      sections: [
        { heading: 'Information we handle', paragraphs: ['We handle information you provide and information created when you use the service, including:'], bullets: ['Account and profile details such as your name, email address, phone number, state, role, and account identifier. Neon Auth handles sign-in credentials; Argomart does not store your password in the marketplace profile.', 'Produce listings and photos, including listing details, price, availability, state, and the seller who published them. Listing photo links are publicly viewable.', 'Order and reservation details such as products, quantities, prices, checkout totals, payment references and status, pickup status, reservation deadlines, refund status, and reports about an order.', 'Payout details for farmers, including bank name, the last four digits of an account number, and a Paystack recipient code. Argomart does not retain the full bank account number in its payout records.', 'Messages you send to our support contact and transaction emails sent through Resend. The public contact form and newsletter form currently do not transmit or save submissions.'] },
        { heading: 'Why we use information', paragraphs: ['We use this information to create and manage accounts, show listings, process and verify checkout activity, track reservations and pickup, calculate farmer earnings and commissions, arrange requested payouts, send payment receipts and reservation notices, respond to support requests, protect the marketplace, and meet applicable legal obligations. We do not use the newsletter form to subscribe you to a mailing list because that form is not connected to a mailing service.'] },
        { heading: 'When information is shared', paragraphs: ['Argomart shares information with the people and services needed to operate a transaction. A buyer and the relevant farmer or store staff may see order and contact details needed to coordinate pickup. Payment and payout transactions are handled by Paystack. Authentication and marketplace records use Neon services, listing photos use Vercel Blob, and transaction emails use Resend. These providers process information to provide their services under their own terms and privacy notices.', 'We may also disclose information when required by law or when reasonably necessary to protect users, the marketplace, or the rights and safety of others. We do not sell personal information for advertising.'] },
        { heading: 'Payments and financial details', paragraphs: ['Paystack currently runs in Test Mode for Argomart. Test transactions do not charge real money. Paystack handles payment credentials and payout banking details. Argomart keeps transaction references, amounts, payment and refund status, and only masked payout account details needed for order and payout records.'] },
        { heading: 'Cookies and similar storage', paragraphs: ['The app uses authentication session storage to keep you signed in and a language preference cookie to remember English or Nigerian Pidgin. The app does not currently use an advertising or analytics cookie feature.'] },
        { heading: 'Retention and security', paragraphs: ['We keep account, listing, order, payment, and payout records for as long as needed to operate the service, resolve transaction questions, protect the marketplace, and meet legal obligations. The app does not publish a fixed deletion schedule. We use technical and organisational safeguards, but no online service can guarantee absolute security.'] },
        { heading: 'Your privacy rights', paragraphs: ['Subject to applicable law, you may ask to access or correct your personal information, request deletion or restriction, object to certain processing, request a portable copy, or withdraw consent where processing relies on consent. Some records may need to be retained for legal or transaction reasons. These rights are consistent with the Nigeria Data Protection Act, 2023. You may also complain to the Nigeria Data Protection Commission.'] },
        { heading: 'Contact and changes', paragraphs: ['For a privacy request or question, email janhenry154@gmail.com. Include enough information for us to identify your account; do not send your password or full bank account number. We may update this policy when the service or its practices change. The latest version and update date will appear on this page.'] },
      ],
    },
    pidgin: {
      title: 'Privacy Policy',
      intro: 'This policy explain how Argomart dey handle information when you browse produce, post product, place order, arrange pickup, or contact us.',
      updated: 'Last updated: October 30, 2026',
      contactLabel: 'Privacy question or request',
      sections: [
        { heading: 'Information we dey handle', paragraphs: ['We dey handle information wey you give us and information wey dey come up as you use the service, including:'], bullets: ['Account and profile details like your name, email, phone, state, role, and account ID. Neon Auth dey handle sign-in password; Argomart no dey keep your password for marketplace profile.', 'Produce listing and pictures, including product details, price, quantity, state, and farmer wey post am. People fit view listing picture with the public link.', 'Order and reservation details like products, quantity, price, payment reference and status, pickup status, reservation deadline, refund status, and report about order.', 'Farmer payout details like bank name, last four digits of account number, and Paystack recipient code. Argomart no dey keep the full bank account number for payout records.', 'Support messages you send and transaction emails wey Resend send. The public contact form and newsletter form no dey send or save messages now.'] },
        { heading: 'Why we use information', paragraphs: ['We use information to create and manage account, show listing, process and verify payment, track reservation and pickup, calculate farmer earnings and commission, arrange payout wey farmer request, send receipt and reservation email, answer support request, protect the marketplace, and follow the law. Newsletter form no dey add you to mailing list because e never connect to email service.'] },
        { heading: 'When we share information', paragraphs: ['Argomart share information with people and services wey need am to run transaction. Buyer and the farmer or store staff involved fit see order and contact details wey dem need to arrange pickup. Paystack dey handle payment and payout. Neon services dey handle sign-in and marketplace records, Vercel Blob dey store listing pictures, and Resend dey send transaction emails. These providers handle information to provide their service under their own privacy notice.', 'We fit share information if law require am or when e dey reasonably necessary to protect users, the marketplace, or other people. We no dey sell personal information for advertising.'] },
        { heading: 'Payment and bank details', paragraphs: ['Paystack dey run in Test Mode for Argomart now. Test payment no dey charge real money. Paystack dey handle payment details and bank payout details. Argomart dey keep transaction reference, amount, payment and refund status, and only masked payout account details wey order and payout records need.'] },
        { heading: 'Cookies and similar storage', paragraphs: ['The app dey use sign-in session storage to keep you logged in and language cookie to remember English or Nigerian Pidgin. The app no dey use advertising or analytics cookie feature now.'] },
        { heading: 'How long we keep data and security', paragraphs: ['We keep account, listing, order, payment, and payout records as long as we need am to run the service, answer transaction question, protect marketplace, and follow legal duties. App no publish fixed deletion timetable. We use security steps, but no online service fit promise complete security.'] },
        { heading: 'Your privacy rights', paragraphs: ['As law allow, you fit ask to see or correct your personal information, ask us to delete or limit am, object to some use, get copy wey fit move to another service, or withdraw consent where consent be the reason we dey use the data. Some records fit need remain for legal or transaction reason. These rights follow Nigeria Data Protection Act, 2023. You fit also complain to Nigeria Data Protection Commission.'] },
        { heading: 'Contact and changes', paragraphs: ['For privacy question or request, email janhenry154@gmail.com. Add enough information make we identify your account; no send password or full bank account number. We fit update this policy when service or our practice change. The latest copy and date go dey this page.'] },
      ],
    },
  },
  terms: {
    en: {
      title: 'Terms of Service',
      intro: 'These terms explain the basic rules for using Argomart to find produce, sell produce, and place or manage orders.',
      updated: 'Last updated: October 30, 2026',
      contactLabel: 'Questions about these terms',
      sections: [
        { heading: 'Argomart marketplace', paragraphs: ['Argomart provides online tools for buyers to discover produce and for farmers and stores to publish listings and manage orders. The seller is responsible for the produce, listing details, availability, and handoff. Argomart helps coordinate the marketplace and payment workflow; it does not grow or inspect each listed product.'] },
        { heading: 'Accounts and acceptable use', paragraphs: ['Provide accurate account and listing information, keep your sign-in details secure, and use the service lawfully. Do not impersonate another person, post misleading or unlawful listings, interfere with the service, or try to access another user’s account or store data. You cannot buy your own listing through the marketplace.'] },
        { heading: 'Listings and orders', paragraphs: ['Farmers and stores must keep product descriptions, prices, locations, and availability accurate and update listings when circumstances change. A listing is not a guarantee that stock will remain available until checkout is confirmed. Buyers should review the product, quantity, price, and pickup information before paying. An order is confirmed as paid only after Paystack payment verification.'] },
        { heading: 'Payments and Test Mode', paragraphs: ['Argomart currently uses Paystack Test Mode. Payments, refunds, and transfers in this mode are simulations and do not charge or transfer real money. Do not use a real payment card or expect real funds to move through this test setup. Paystack processes payment details under its own terms. Argomart records payment references and status so orders can be tracked.'] },
        { heading: 'Farmer commission and payouts', paragraphs: ['For each completed sale, Argomart deducts a 10% commission from the farmer’s sale proceeds. The buyer pays the listed price; the commission is not an extra buyer checkout surcharge. The farmer’s net proceeds are 90% of the sale amount. Farmers can request available payouts, and the store owner reviews and initiates them. Paystack Test Mode transfers are simulated.'] },
        { heading: 'Pickup and reservations', paragraphs: ['Full payment makes paid items eligible for pickup. For a deposit reservation, the buyer must pay the remaining balance and collect items within 24 hours of confirmed deposit payment. The Reservation Policy explains deposit allocation, expiry, and eligible refunds.'] },
        { heading: 'Service availability and responsibility', paragraphs: ['We may update, suspend, or restrict parts of the service to maintain security, fix problems, or comply with law. Nothing in these terms removes rights or remedies that applicable law does not allow us to exclude. Users remain responsible for their own listing, purchase, payment, and pickup arrangements.'] },
        { heading: 'Contact', paragraphs: ['For questions about these terms or an order, email janhenry154@gmail.com. These terms may change as the service changes; the current version and update date will be posted here.'] },
      ],
    },
    pidgin: {
      title: 'Terms of Service',
      intro: 'These terms explain the main rules for using Argomart to find produce, sell produce, and place or manage order.',
      updated: 'Last updated: October 30, 2026',
      contactLabel: 'Question about these terms',
      sections: [
        { heading: 'Argomart marketplace', paragraphs: ['Argomart give buyers online tools to find produce, and give farmers and stores tools to post listing and manage order. Seller dey responsible for produce, listing details, availability, and handoff. Argomart help run marketplace and payment steps; Argomart no grow or inspect every product.'] },
        { heading: 'Account and proper use', paragraphs: ['Give correct account and listing information, protect your sign-in details, and use the service within the law. No pretend to be another person, post misleading or illegal listing, disturb the service, or try to enter another person account or store data. You no fit buy your own listing through marketplace.'] },
        { heading: 'Listing and order', paragraphs: ['Farmers and stores must keep product description, price, location, and quantity correct, and update listing when anything change. Listing no guarantee say stock go still dey until checkout confirm. Buyers should check product, quantity, price, and pickup details before payment. Order go show paid only after Paystack verify payment.'] },
        { heading: 'Payment and Test Mode', paragraphs: ['Argomart dey use Paystack Test Mode now. Payment, refund, and transfer for this mode na simulation; e no charge or send real money. No use real payment card or expect real money to move through this test setup. Paystack handle payment details under their terms. Argomart keep payment reference and status so order fit dey tracked.'] },
        { heading: 'Farmer commission and payout', paragraphs: ['For every completed sale, Argomart deduct 10% commission from farmer sale money. Buyer pay listed price; commission no be extra checkout charge for buyer. Farmer net proceeds na 90% of sale amount. Farmer fit request available payout, and store owner review and start am. Paystack Test Mode transfer na simulation.'] },
        { heading: 'Pickup and reservation', paragraphs: ['Full payment make paid item ready for pickup. For deposit reservation, buyer must pay remaining balance and collect item within 24 hours after deposit payment confirm. Reservation Policy explain how deposit share, expiry, and eligible refund work.'] },
        { heading: 'Service and responsibility', paragraphs: ['We fit update, pause, or limit part of the service to protect security, fix problem, or follow law. Nothing for these terms remove rights or remedies we no fit legally remove. Each user dey responsible for their listing, purchase, payment, and pickup arrangement.'] },
        { heading: 'Contact', paragraphs: ['For question about these terms or order, email janhenry154@gmail.com. These terms fit change as service change; the current copy and date go dey here.'] },
      ],
    },
  },
  reservation: {
    en: {
      title: 'Reservation Policy',
      intro: 'This policy explains how full-payment orders and deposit reservations work, including the pickup deadline and what happens when a reservation expires.',
      updated: 'Last updated: October 30, 2026',
      contactLabel: 'Reservation and pickup support',
      sections: [
        { heading: 'Choose how to pay', paragraphs: ['At checkout, buyers can choose to pay the full basket total or pay a 20% deposit to reserve the basket. The deposit is calculated from the checkout total. The remaining amount is due before the reservation deadline.'] },
        { heading: 'When a deposit reservation starts', paragraphs: ['A reservation begins only after Paystack confirms the deposit. At that time, the available stock is held and a shared 24-hour deadline starts. The deadline time shown in the order details is the time by which the buyer must pay the remaining balance and collect the items. A pending or failed payment does not create a confirmed reservation.'] },
        { heading: 'Pickup', paragraphs: ['After full payment, or after the deposit balance is paid and confirmed, the purchased items show as awaiting pickup. Pickup is recorded separately for each product line. Contact the farmer or store using the pickup information shown with the order and bring your order details when collecting.'] },
        { heading: 'If the reservation expires', paragraphs: ['At the 24-hour deadline, any deposit-reserved items not marked as picked up expire and their stock is returned to availability. Items already marked picked up remain completed. For each uncollected item, its allocated share of the deposit is forfeited to its farmer; the farmer receives 90% of that share after the existing 10% commission.', 'If the buyer already paid the remaining balance, Argomart requests a Paystack refund for the balance amount allocated to the uncollected items. Refunds are processed by Paystack and may remain pending until Paystack confirms the result. The order page shows the refund status.'] },
        { heading: 'Full-payment orders', paragraphs: ['A fully paid order becomes eligible for pickup and shows its pickup status in the order page. The automatic 24-hour expiry described above applies to deposit reservations. Contact Argomart support if there is a problem with a fully paid order or pickup.'] },
        { heading: 'Payment mode', paragraphs: ['Argomart currently uses Paystack Test Mode. Test payments and refunds are simulations and do not charge or return real money. This policy describes the checkout workflow in the current test environment.'] },
        { heading: 'Contact', paragraphs: ['For help with a reservation, deadline, pickup, or refund status, email janhenry154@gmail.com and include your order reference. Never send your password or full payment card or bank account details by email.'] },
      ],
    },
    pidgin: {
      title: 'Reservation Policy',
      intro: 'This policy explain how full payment and deposit reservation dey work, including pickup deadline and wetin happen when reservation expire.',
      updated: 'Last updated: October 30, 2026',
      contactLabel: 'Reservation and pickup support',
      sections: [
        { heading: 'Choose how to pay', paragraphs: ['For checkout, buyer fit pay full basket total or pay 20% deposit to reserve the basket. We calculate deposit from checkout total. The remaining amount dey due before reservation deadline.'] },
        { heading: 'When deposit reservation start', paragraphs: ['Reservation start only after Paystack confirm the deposit. At that time, available stock dey held and 24-hour deadline start. The time wey show for order details na when buyer must pay balance and collect items. Pending or failed payment no create confirmed reservation.'] },
        { heading: 'Pickup', paragraphs: ['After full payment, or after Paystack confirm the deposit balance, purchased items go show as awaiting pickup. We record pickup for each product line separately. Use pickup information wey show with order to contact farmer or store, and bring order details when you dey collect.'] },
        { heading: 'If reservation expire', paragraphs: ['When 24-hour deadline reach, any deposit-reserved item wey no mark as picked up go expire and stock go return to availability. Item wey don mark picked up go remain completed. For each item wey no collect, its part of deposit go forfeit to farmer; farmer go receive 90% after the existing 10% commission.', 'If buyer don pay remaining balance, Argomart go request Paystack refund for balance amount wey belong to items wey no collect. Paystack dey process refunds, and refund fit remain pending until Paystack confirm am. Order page go show refund status.'] },
        { heading: 'Full-payment order', paragraphs: ['A fully paid order go become ready for pickup and show pickup status for order page. Automatic 24-hour expiry wey we describe here na for deposit reservations. Contact Argomart support if problem happen with fully paid order or pickup.'] },
        { heading: 'Payment mode', paragraphs: ['Argomart dey use Paystack Test Mode now. Test payment and refund na simulation; dem no charge or return real money. This policy describe how checkout dey work for current test environment.'] },
        { heading: 'Contact', paragraphs: ['For help with reservation, deadline, pickup, or refund, email janhenry154@gmail.com and add your order reference. No send password, full card number, or full bank account details by email.'] },
      ],
    },
  },
}
