
export const signupData = {
  account: {
    firstName: 'Pratham',
    lastName: 'Shrestha',
    email: 'prathamsthaa@gmail.com',
    phone: '98765432136',
    password: 'V@lidPassword123',
    confirmPassword: 'V@lidPassword123',
  },

  agency: {
    name: 'Momo factory',
    role: 'Agency Owner',
    emailAddress: 'momofactory@gmail.com',
    website: 'prathamstha.com.np',
    address: 'Banepa, Kavrepalanchok, Nepal',
    regionOfOperation: 'New Zealand',
  },

  experience: {
    yearsOfExperience: '1 year',
    studentsRecruitedAnnually: '100',
    focusArea: 'International Student Recruitment',
    successMetrics: '90',

    servicesProvided: [
      'Career Counseling',
      'Admission Applications',
      'Visa Processing',
      'Test Preparation',
    ],
  },

  verification: {
    businessRegistrationNumber: '123789456',

    preferredCountries: [
      'New Zealand',
      'Australia',
      'United Kingdom',
    ],

    preferredInstitutionTypes: [
      'Universities',
      'Colleges',
      'Vocational School',
    ],

    certificationDetails: 'Not applicable for testing',

    // Create these files inside the test-data folder.
    businessDocuments: [
      'test-data/company-registration.pdf',
      'test-data/education-certificates.pdf',
    ],
  },
};
