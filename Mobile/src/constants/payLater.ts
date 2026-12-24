/**
 * Words shown on the SLICKO PayLater page, kept in one place.
 * TODO(product/legal): the lending partner and legal team must confirm every term below (and the consent
 * text) before PayLater goes live. Nothing here is a real offer: no limits, days, fees or savings are promised.
 */
export type PayLaterSlide = { id: 'calendar' | 'upi' | 'delivery' | 'control'; title: string; subtitle: string };

export const PAYLATER_SLIDES: PayLaterSlide[] = [
  { id: 'calendar', title: 'Shop now, pay later', subtitle: 'Choose PayLater at checkout and settle your bill on the due date.' },
  { id: 'upi', title: 'Pay your bill with UPI', subtitle: 'When the bill is due, pay it in a few taps.' },
  { id: 'delivery', title: 'Your order ships as usual', subtitle: 'Nothing changes about delivery. It reaches you the same way.' },
  { id: 'control', title: 'Stay in control', subtitle: 'See what you owe and when, all in one place.' },
];

export const PAYLATER_STEPS = [
  { title: 'Activate once', text: 'Switch PayLater on from this page. It takes a minute.' },
  { title: 'Choose it at checkout', text: 'Pick SLICKO PayLater as your payment method.' },
  { title: 'Pay by the due date', text: 'Settle your bill with UPI when it is due.' },
];

/** Short, claim-free reasons shown as chips. */
export const PAYLATER_PERKS = ['Instant setup', 'Pay by UPI', 'Track bills'];

export const PAYLATER_CONSENT =
  'By tapping “Activate PayLater”, I accept the PayLater Terms and Privacy Policy. I agree that SLICKO and its lending partner may check my credit information with credit bureaus, only to decide my PayLater limit.';

/** How long each slide stays before the next one turns in. */
export const SLIDE_MS = 4200;
