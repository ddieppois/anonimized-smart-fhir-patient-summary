import {MedicationStatementData} from "./medication-statement-data";

export interface MedicationData {
  medicationStatementList: MedicationStatementData[];
  blisterPack: boolean;
  note: string;
}
