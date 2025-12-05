import { PractitionerData } from "./practitioner-data";
import { PatientDemographicData } from "./patient-demographic-data";
import { AllergyIntoleranceData } from "./allergy-intolerance-data";
import { ProcedureData } from "./procedure-data";
import { MedicationData } from "./medication-data";
import { ProblemData } from "./problem-data";
import { ImmunizationData } from "./immunization-data";
import { OrganizationData } from "./organization-data";
import { SocialHistoryData } from "./social-history-data";
import { FamilyHistoryData } from "./family-history-data";
import { CurrentClinicalStatusData } from "./current-clinical-status-data";
import {ImmunizationDataList} from "./immunization-data-list";

export interface PatientSummaryResponse {
  patientId: string;
  patientFullName: string;
  patientDemographicData: PatientDemographicData;
  practitionerId: string;
  managingOrganizationId: string;
  practitionerData: PractitionerData;
  allergiesIntoleranceData: AllergyIntoleranceData[];
  procedureData: ProcedureData[];
  medicationData: MedicationData;
  problemData: ProblemData[];
  immunizationData: ImmunizationDataList;
  organizationData: OrganizationData;
  socialHistoryData: SocialHistoryData[];
  familyHistoryData: string;
  advancedDirectivesData: string;
  currentClinicalStatusData: CurrentClinicalStatusData[];
  fhirRecipient: string;
  contextLaunchCode: string;
}
