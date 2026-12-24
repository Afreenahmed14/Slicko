import { ENDPOINTS, buildPath } from '../config/endpoints';
import * as dev from '../data/checkoutDevMock';
import type { Address, AddressInput } from '../types/address';
import { commerceRequest, isDevMock, singleFlight } from './commerce/http';

type BackendAddress = {
  _id?: string; id?: string; label?: string; fullName: string; phone: string;
  line1: string; line2?: string; landmark?: string; city: string; state: string;
  postalCode: string; isDefault?: boolean; latitude?: number; longitude?: number;
};
type AddressEnvelope = { addresses?: BackendAddress[] };

const fromBackend = (row: BackendAddress): Address => ({
  id: String(row.id ?? row._id ?? ''),
  fullName: row.fullName,
  mobile: row.phone,
  pincode: row.postalCode,
  houseNo: row.line1,
  street: row.line2 ?? '',
  landmark: row.landmark || null,
  city: row.city,
  state: row.state,
  type: row.label?.toLowerCase() === 'work' ? 'work' : row.label?.toLowerCase() === 'other' ? 'other' : 'home',
  isDefault: Boolean(row.isDefault),
  latitude: row.latitude ?? null,
  longitude: row.longitude ?? null,
});

const toBackend = (input: AddressInput) => ({
  fullName: input.fullName,
  phone: input.mobile,
  line1: input.houseNo,
  line2: input.street,
  landmark: input.landmark ?? '',
  city: input.city,
  state: input.state,
  postalCode: input.pincode,
  label: input.type,
  ...(input.isDefault !== undefined ? { isDefault: input.isDefault } : {}),
});

const extractAddresses = (payload: AddressEnvelope | BackendAddress[]): Address[] => {
  const rows = Array.isArray(payload) ? payload : payload?.addresses ?? [];
  return rows.map(fromBackend);
};

/** GET /users/me/addresses → Address[] */
export const getAddresses = (signal?: AbortSignal): Promise<Address[]> =>
  isDevMock() ? dev.devGetAddresses() : singleFlight('addr:list', async () =>
    extractAddresses(await commerceRequest<AddressEnvelope | BackendAddress[]>(ENDPOINTS.address.list, { signal })),
  );

/** POST /users/me/addresses → created Address */
export const addAddress = async (input: AddressInput): Promise<Address> => {
  if (isDevMock()) return dev.devAddAddress(input);
  const payload = await commerceRequest<AddressEnvelope>(ENDPOINTS.address.create, { method: 'POST', body: toBackend(input) });
  const rows = extractAddresses(payload);
  const created = rows.find((row) => row.fullName === input.fullName && row.mobile === input.mobile && row.houseNo === input.houseNo);
  if (!created) throw new Error('Address was saved, but the server response did not include the saved address. Refresh and try again.');
  return created;
};

/** PATCH /users/me/addresses/:addressId → updated Address */
export const updateAddress = async (id: string, input: AddressInput): Promise<Address> => {
  if (isDevMock()) return dev.devUpdateAddress(id, input);
  const payload = await commerceRequest<AddressEnvelope>(buildPath(ENDPOINTS.address.update, { addressId: id }), { method: 'PATCH', body: toBackend(input) });
  const updated = extractAddresses(payload).find((row) => row.id === id);
  if (!updated) throw new Error('Address was updated, but the server response did not include it. Refresh the address list.');
  return updated;
};

export const deleteAddress = async (id: string): Promise<void> => {
  if (isDevMock()) return dev.devDeleteAddress(id);
  await commerceRequest<unknown>(buildPath(ENDPOINTS.address.remove, { addressId: id }), { method: 'DELETE' });
};

/** The existing backend supports setting the default through PATCH isDefault=true. */
export const setDefaultAddress = async (id: string): Promise<Address[]> => {
  if (isDevMock()) return dev.devSetDefaultAddress(id);
  const payload = await commerceRequest<AddressEnvelope>(buildPath(ENDPOINTS.address.setDefault, { addressId: id }), { method: 'PATCH', body: { isDefault: true } });
  return extractAddresses(payload);
};
