import { useEffect } from 'react';

import * as addressService from '../services/address';
import { ApiError } from '../services/apiClient';
import { errorMessage } from '../services/commerce/http';
import { createStore } from '../store/createStore';
import type { Address, AddressInput } from '../types/address';

type State = { status: 'idle' | 'loading' | 'ready' | 'error'; items: Address[]; error: ApiError | null; busy: boolean; actionError: string | null };
const store = createStore<State>({ status: 'idle', items: [], error: null, busy: false, actionError: null });

async function load() {
  store.set((s) => ({ status: s.items.length ? 'ready' : 'loading', error: null }));
  try {
    store.set({ status: 'ready', items: await addressService.getAddresses() });
  } catch (e) {
    store.set((s) => ({ status: s.items.length ? 'ready' : 'error', error: e instanceof ApiError ? e : new ApiError('NETWORK', 'Failed'), actionError: s.items.length ? errorMessage(e) : null }));
  }
}

/** One write at a time; returns the saved/updated value (or true) on success, null on failure. */
async function write<T>(fn: () => Promise<T>): Promise<{ ok: true; value: T } | { ok: false; error: unknown }> {
  if (store.get().busy) return { ok: false, error: new Error('busy') };
  store.set({ busy: true, actionError: null });
  try {
    const value = await fn();
    return { ok: true, value };
  } catch (e) {
    return { ok: false, error: e };
  } finally {
    store.set({ busy: false });
  }
}

export const addressActions = {
  load,
  async add(input: AddressInput) {
    const r = await write(() => addressService.addAddress(input));
    if (r.ok) await load();
    return r;
  },
  async update(id: string, input: AddressInput) {
    const r = await write(() => addressService.updateAddress(id, input));
    if (r.ok) await load();
    return r;
  },
  async remove(id: string) {
    const r = await write(() => addressService.deleteAddress(id));
    if (r.ok) await load();
    else store.set({ actionError: errorMessage(r.error) });
    return r.ok;
  },
  async setDefault(id: string) {
    const r = await write(() => addressService.setDefaultAddress(id));
    if (r.ok) store.set({ items: r.value });
    else store.set({ actionError: errorMessage(r.error) });
    return r.ok;
  },
  dismissError: () => store.set({ actionError: null }),
};

export function useAddresses() {
  const s = store.use();
  useEffect(() => {
    if (store.get().status === 'idle') load();
  }, []);
  return { ...s, ...addressActions, retry: load };
}
