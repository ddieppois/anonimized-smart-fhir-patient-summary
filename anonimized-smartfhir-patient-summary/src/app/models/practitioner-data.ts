import { ValueSetData } from "./value-set-data";

export interface PractitionerData {
  practitionerId: string;
  lastName: string;
  firstName: string;
  msp: string;
  qualification: ValueSetData;
  phone: string;
  alternatePhone: string;
  primaryCareProvider: boolean;
  mrpName: string;
  addressLine: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  fax: string;
  notes: string;
}
