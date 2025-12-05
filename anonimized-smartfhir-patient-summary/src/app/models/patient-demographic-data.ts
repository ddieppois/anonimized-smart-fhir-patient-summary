export interface PatientDemographicData {
  patientId: string;
  lastName: string;
  firstName: string;
  nameUsed: string;
  dob: string;
  gender: string;
  genderIdentity: string;
  healthNumber: string;
  cellPhone: string;
  homePhone: string;
  email: string;
  preferredLanguage: string;
  interpreterNeeded: boolean;
  addressLine: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  familyContact: string;
  relationship: string;
  familyPhone: string;
  notes: string;
  familyDoctorReference: string;
  referralDoctorReference: string;
}
