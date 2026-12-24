/** SLICKO PayLater account for the signed-in customer. It comes from the backend (and its lending partner), never made up in the app. */
export type PayLaterStatus = 'not_activated' | 'pending' | 'active' | 'rejected';

export type PayLaterAccount = {
  status: PayLaterStatus;
  currency: string;
  /** Total limit, amount used and the bill due. Only sent once the account is active. */
  limit?: number;
  used?: number;
  dueAmount?: number;
  /** ISO date the bill is due. */
  dueDate?: string;
};
