export const environment = {
    production: false,
    apiUrl: 'http://localhost:8080',
    hapiValueSetExpanderUrl: 'https://hapi.fhir.org/baseR4/ValueSet/$expand?url=',
    oAuth: {
        issClientMapping: {
            'https://*****.com/kaiemr/api/fhir/r4/clinic/': '0oa*****ehKb1d7',
            'https://*****.healthcarebc.ca/fhir': 'patient-summary-app',
        } as { [key: string]: string },
        callbackUrl: 'http://localhost:4200/emrLogin',
        phsaIssAuthUrl: 'https://*****.healthcarebc.ca/fhir',
        phsaCallbackUrl: 'http://localhost:4200/phsaLogin',
        scope: 'offline_access openid profile user/Patient.read user/Practitioner.read user/AllergyIntolerance.read user/MedicationStatement.read user/Procedure.read user/Immunization.read user/Condition.read user/Observation.read',
        phsaScope: 'launch user/Patient.read user/Immunization.read user/Communication.write',
        state: '1234',
        responseType: 'code',
        logoutUrl: 'https://*****.com/oauth2/aus*****oOtK01d7/v1/logout',
    }
};
