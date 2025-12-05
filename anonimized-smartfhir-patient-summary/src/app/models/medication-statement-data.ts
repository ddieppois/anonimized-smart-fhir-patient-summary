export interface MedicationStatementData {
  medicationId: string;
  medication: string;
  din: string;
  display: string;
  dose: number;
  route: string;
  unit: string;
  frequency: string;
  prn: boolean;
  indication: string;
  startDate: string;
  endDate: string;
}
