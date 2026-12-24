/** Account data for the Profile pages. It comes from the backend, never made up in the app. */

export type BalanceEntry = {
  id: string;
  type: 'credit' | 'debit';
  /** Always positive; `type` says whether it was added or used. */
  amount: number;
  title: string;
  /** Where a credit came from. Unknown values are shown as plain text. */
  source?: 'cashback' | 'refund' | 'referral' | 'order' | (string & {});
  orderId?: string;
  at: string;
};

/** SLICKO Balance: money from refunds, cashback and rewards that can be used on the next order. */
export type Balance = { currency: string; available: number; entries: BalanceEntry[] };
