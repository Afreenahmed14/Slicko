export type AddressType = 'home' | 'work' | 'other';

export type Address = {
  id: string;
  fullName: string;
  mobile: string;
  pincode: string;
  houseNo: string;
  street: string;
  landmark?: string | null;
  city: string;
  state: string;
  type: AddressType;
  isDefault: boolean;
  /** Only present when the customer confirmed a pin on the map. Never invented. */
  latitude?: number | null;
  longitude?: number | null;
};

/** Create/update payload (the backend assigns id and default flag). */
export type AddressInput = Omit<Address, 'id' | 'isDefault'> & { isDefault?: boolean };

export type DeliveryInstructionPreset = 'call_before' | 'leave_at_door' | 'security_reception';
export type DeliveryInstructions = { presets: DeliveryInstructionPreset[]; custom?: string };
