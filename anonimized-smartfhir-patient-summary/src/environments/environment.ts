export const environment = {
    production: true,
    apiUrl: 'https://pts-api.htk.healthcarebc.ca',
    hapiValueSetExpanderUrl: 'https://hapi.fhir.org/baseR4/ValueSet/$expand?url=',
    oAuth: {
        issClientMapping: {
            'https://shaw.kai-oscar.com/kaiemr/api/fhir/r4/clinic/': '0oaq095wwxUFv1dTR697',
            'https://api.healthcarebc.ca/fhir': 'patient-summary-app'
        } as { [key: string]: string },
        callbackUrl: 'https://pts-app.htk.healthcarebc.ca/emrLogin',
        phsaIssAuthUrl: 'https://api.healthcarebc.ca/fhir',
        phsaCallbackUrl: 'https://pts-app.htk.healthcarebc.ca/phsaLogin',
        scope: 'offline_access openid profile user/Patient.read user/Practitioner.read user/AllergyIntolerance.read user/MedicationStatement.read user/Procedure.read user/Immunization.read user/Condition.read user/Observation.read',
        phsaScope: 'launch user/Patient.read user/Immunization.read',
        state: '1234',
        responseType: 'code',
        logoutUrl: 'https://wellhealth.oktapreview.com/oauth2/aus1trldvwYSoOtK01d7/v1/logout',
    }
};
