/** Static reference list for the State picker (states + union territories). Not customer data. */
export const INDIAN_STATES = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir',
  'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
] as const;

/** Case-insensitive match of a geocoder-returned region to the canonical list ('' when unknown). */
export const matchState = (region: string): string => {
  const r = region.trim().toLowerCase();
  return INDIAN_STATES.find((s) => s.toLowerCase() === r) ?? INDIAN_STATES.find((s) => r && (s.toLowerCase().includes(r) || r.includes(s.toLowerCase()))) ?? '';
};
