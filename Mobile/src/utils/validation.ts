/** Indian PIN code: 6 digits, first digit 1–9. */
export const isValidPin = (v: string) => /^[1-9][0-9]{5}$/.test(v.trim());
/** Indian mobile number: 10 digits starting 6–9 (optional +91 / 0 prefix is stripped by `cleanMobile`). */
export const cleanMobile = (v: string) => v.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
export const isValidMobile = (v: string) => /^[6-9][0-9]{9}$/.test(cleanMobile(v));
