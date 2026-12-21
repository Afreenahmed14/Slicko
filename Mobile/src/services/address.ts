import { ENDPOINTS, buildPath } from '../config/endpoints';
import * as dev from '../data/checkoutDevMock';
import type { Address, AddressInput } from '../types/address';
import { commerceRequest, isDevMock, singleFlight } from './commerce/http';

/** GET /addresses → Address[] */
export const getAddresses = (signal?: AbortSignal): Promise<Address[]> =>
  isDevMock() ? dev.devGetAddresses() : singleFlight('addr:list', () => commerceRequest<Address[]>(ENDPOINTS.address.list, { signal }));

/** POST /addresses → Address */
export const addAddress = (input: AddressInput): Promise<Address> =>
  isDevMock() ? dev.devAddAddress(input) : commerceRequest<Address>(ENDPOINTS.address.create, { method: 'POST', body: input });

/** PUT /addresses/:addressId → Address */
export const updateAddress = (id: string, input: AddressInput): Promise<Address> =>
  isDevMock()
    ? dev.devUpdateAddress(id, input)
    : commerceRequest<Address>(buildPath(ENDPOINTS.address.update, { addressId: id }), { method: 'PUT', body: input });

/** DELETE /addresses/:addressId → 204 / {} */
export const deleteAddress = async (id: string): Promise<void> => {
  if (isDevMock()) return dev.devDeleteAddress(id);
  await commerceRequest<unknown>(buildPath(ENDPOINTS.address.remove, { addressId: id }), { method: 'DELETE' });
};

/** POST /addresses/:addressId/default → Address[] (full updated list) */
export const setDefaultAddress = (id: string): Promise<Address[]> =>
  isDevMock()
    ? dev.devSetDefaultAddress(id)
    : commerceRequest<Address[]>(buildPath(ENDPOINTS.address.setDefault, { addressId: id }), { method: 'POST' });
