// Mobile-facing roles verified against WelcomeScreen and ResetPasswordScreen.
export const ROLES = ['Supervisor', 'Guardian', 'Doctor', 'Caregiver', 'Nurse'];
export const permissions = (role) => ({
  config: role === 'Supervisor',
  routine: ['Supervisor', 'Guardian', 'Caregiver'].includes(role),
  overview: ['Supervisor', 'Caregiver'].includes(role),
  preferences: role === 'Supervisor',
  managePreferences: ['Supervisor', 'Caregiver'].includes(role),
  notes: ['Supervisor', 'Doctor'].includes(role),
});
// Handwritten fictional navigation fixtures. No copied API records or medical data.
export const PATIENTS = [
  { id: 'mock-01', name: 'Nora Hale', preferred: 'NORA', caregiver: 'Maya', photo: 'portrait-01.jpg' },
  { id: 'mock-02', name: 'Evan Brooks', preferred: 'EVAN', caregiver: 'Maya', photo: 'portrait-02.jpg' },
  { id: 'mock-03', name: 'Clara Reed', preferred: 'CLARA', caregiver: 'Noah', photo: 'portrait-03.jpg' },
  { id: 'mock-04', name: 'Miles Rowan', preferred: 'MILES', caregiver: 'Noah', photo: 'portrait-04.jpg' },
  { id: 'mock-05', name: 'Iris Bennett', preferred: 'IRIS', caregiver: 'Maya' },
  { id: 'mock-06', name: 'Oscar Lane', preferred: 'OSCAR', caregiver: 'Noah' },
  { id: 'mock-07', name: 'Hazel Finch', preferred: 'HAZEL', caregiver: 'Maya' },
  { id: 'mock-08', name: 'Felix Mercer', preferred: 'FELIX', caregiver: 'Noah' },
  { id: 'mock-09', name: 'Ada Wells', preferred: 'ADA', caregiver: 'Maya' },
  { id: 'mock-10', name: 'Theo Linden', preferred: 'THEO', caregiver: 'Noah' },
];
// Entirely fictional display fixtures, never derived from patient records.
export const MEDICATIONS = [
  { id: 'rx-21', name: 'Prescription 21', dosage: '1 tablet', time: '09:00 AM', note: 'After breakfast', remarks: 'Morning medication', start: '01-DEC-2026', end: '14-DEC-2026', active: true },
  { id: 'rx-24', name: 'Prescription 24', dosage: '1 tablet', time: '02:30 PM', note: 'After lunch', remarks: 'Afternoon medication', start: '22-NOV-2026', end: '29-NOV-2026', active: false },
  { id: 'rx-27', name: 'Prescription 27', dosage: '1 capsule', time: '12:00 PM', note: 'With a meal', remarks: 'Midday medication', start: '15-NOV-2026', end: '28-NOV-2026', active: false },
  { id: 'rx-30', name: 'Prescription 30', dosage: '1 tablet', time: '04:00 PM', note: 'After a meal', remarks: 'Evening medication', start: '10-NOV-2026', end: '25-NOV-2026', active: false },
  { id: 'rx-33', name: 'Prescription 33', dosage: '1 capsule', time: '08:00 AM', note: 'After breakfast', remarks: 'Morning medication', start: '03-NOV-2026', end: '17-NOV-2026', active: false },
];
export const ACTIVITY_TYPES = ['All', 'Free and Easy', 'Breathing exercise AMM', 'Vital Check', 'Memory Game', 'Physiotherapy', 'Lunch', 'Music Activity', 'Art Activity'];
export const scheduleFor = (patientIndex, date) => {
  const day = new Date(date + 'T12:00:00').getDay();
  const first = (patientIndex + day) % 3 === 0 ? 'Physiotherapy' : 'Free and Easy';
  return [first, first, 'Breathing exercise AMM', 'Breathing exercise AMM', 'Vital Check', 'Memory Game', 'Lunch', 'Lunch', 'Music Activity', 'Art Activity', 'Free and Easy', 'Physiotherapy', 'Free and Easy', 'Free and Easy', 'Vital Check'].map((title, i) => ({
    title,
    start: `${String(9 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`,
    end: `${String(9 + Math.floor((i + 1) / 2)).padStart(2, '0')}:${(i + 1) % 2 ? '30' : '00'}`,
    medication: i === 0 || (i === 8 && patientIndex % 2 === 0),
    pale: title === 'Free and Easy' && patientIndex % 2 === 0,
  }));
};
export const TABS = [
  ['dashboard', 'Dashboard', 'view-dashboard-outline'],
  ['notifications', 'Notifications', 'bell-outline'],
  ['patients', 'Patients', 'account-group-outline'],
  ['config', 'Config', 'cog-outline'],
  ['account', 'Account', 'account-circle-outline'],
];
export const CARDS = [
  ['Allergy', 'allergy'], ['Vital', 'heart-pulse'], ['Medication', 'medical-bag'],
  ['Prescriptions', 'bottle-tonic-plus'], ['Problem Log', 'alert'], ['Medical History', 'clipboard-text'],
  ['Activity Routine', 'clock', 'routine'], ['Schedule', 'calendar'],
  ['Activity Overview', 'view-list', 'overview'], ['Activity Preference', 'dumbbell', 'preferences'],
  ['Photo Album', 'image'], ['Holiday', 'umbrella-beach'], ['Mobility Aids', 'wheelchair-accessibility'], ["Doctor's Note", 'doctor', 'notes'],
];
export const PERSONAL_FIELDS = ['First Name', 'Last Name', 'Preferred Name', 'NRIC|sensitive', 'Date of Birth|date', 'Gender|radio|Male,Female', 'Address', 'Temporary Address?', 'Home Telephone No.?', 'Mobile No.?'];
export const ADD_PATIENT_FIELDS = ['First Name', 'Last Name', 'Preferred Name', 'Preferred Language|select|Not to tell,English,Mandarin,Malay,Tamil,Hokkien,Cantonese', 'NRIC|sensitive', 'Date of Birth|date', 'Gender|radio|Male,Female', 'Address', 'Temporary Address?', 'Home Telephone No.?', 'Mobile No.?', 'Respite Care|radio|Yes,No', 'Start Date|date'];
export const GUARDIAN_FIELDS = ['First Name', 'Last Name', 'NRIC|sensitive', 'Date of Birth|date', 'Gender|radio|Male,Female', 'Address', 'Temporary Address?', 'Mobile No.', 'Preferred Name', "Guardian is Patient's|select|Husband,Wife,Son,Daughter,Sibling,Other"];
export const INFORMATION = {
  'Patient Information': PERSONAL_FIELDS.concat(['Preferred Language|select|Not to tell,English,Mandarin,Malay,Tamil', 'Respite Care|radio|Yes,No', 'Start Date|date', 'End Date?|date', 'Privacy Level|radio|Low,Medium,High']),
  'Patient Preferences': ['Preferred Name', 'Preferred Language|select|Not to tell,English,Mandarin,Malay,Tamil,Hokkien,Cantonese'],
  'Guardian(s) Information': GUARDIAN_FIELDS.concat(['Email?|email']),
  'Social History': ['Live With|select|Not available', 'Education|select|Not available', 'Occupation|select|Not available', 'Religion|select|Not available', 'Pet|select|Not available', 'Diet|select|Not available', 'Exercise|radio|Yes,No', 'Sexually Active|radio|Yes,No', 'Drug Use|radio|Yes,No', 'Caffeine Use|radio|Yes,No', 'Alcohol Use|radio|Yes,No', 'Tobacco Use|radio|Yes,No', 'Secondhand Smoker|radio|Yes,No'],
};
export const FORMS = {
  Medication: ['Prescription Name', 'Dosage', 'Administer Time|time', 'Instructions', 'Prescription Remarks', 'Start Date|date', 'End Date|date'],
  Allergy: ['Allergy|select|Select allergy,Pollen', 'Reaction', 'Notes'],
  Vital: ['Temperature (°C)|number', 'Systolic Blood Pressure (mmHg)|number', 'Diastolic Blood Pressure (mmHg)|number', 'SpO2 (%)|number', 'Blood Sugar (mmol/L)|number', 'After Meal|radio|Yes,No', 'Height (cm)|number', 'Weight (kg)|number', 'Heart Rate (bpm)|number', 'Remarks'],
  Prescriptions: ['Prescription', 'Dosage', 'To be taken|radio|After Meal,Before Meal', 'Frequency Per Day|number', 'Period|radio|Long Term,Short Term', 'Instruction', 'Start Date|date', 'End Date|date', 'Remarks'],
  'Problem Log': ['Description', 'Remarks'],
  'Medical History': ['Source', 'Details|textarea', 'Remarks', 'Estimated Date|date'],
  'Mobility Aids': ['Mobility Aid|select|Select mobility aid,Walking Frame', 'Remarks', 'Condition|radio|Fully Recovered,Not Recovered'],
  Holiday: ['Country|select|Select country,New Zealand', 'Start Date|date', 'End Date|date'],
  'Photo Album': ['Upload Photo|upload', 'Album|select|Select album,Centre Activities', 'Description', 'Is this photo part of a holiday?|select|No,Yes', 'Country', 'Start Date|date', 'End Date|date'],
};
export const FILTERS = {
  Allergy: { sort: ['Date'], dates: ['Date'] },
  Vital: { sort: ['Date'], dates: ['Date'] },
  Prescriptions: { sort: ['Date'], dates: ['Date'] },
  'Problem Log': { sort: ['Date', 'Author'], dates: ['Date'] },
  'Medical History': { sort: ['Estimated Date', 'Source'], dates: ['Estimated Date'] },
  'Mobility Aids': { sort: ['Date'], dates: ['Date'], condition: true },
  "Doctor's Note": { sort: ['Created Datetime'], dates: ['Created Datetime'] },
  Holiday: { sort: ['Country'], dates: [] },
};
export const COLLECTIONS = {
  Allergy: ['Allergy', 'Reaction', 'Notes'], Vital: ['Date', 'Temperature', 'Blood Pressure', 'Heart Rate', 'SpO2', 'Remarks'],
  Prescriptions: ['Prescription', 'Dosage', 'Frequency', 'Start Date', 'End Date'],
  'Problem Log': ['Date', 'Description', 'Remarks'], 'Medical History': ['Source', 'Details', 'Remarks', 'Estimated Date'],
  'Activity Routine': ['Activity', 'Day', 'Start Time', 'End Time'],
  'Activity Overview': ['Activity', 'Start Date', 'End Date'], 'Activity Preference': ['Activity', 'Preference'],
  'Mobility Aids': ['Mobility Aid', 'Remarks', 'Condition'], "Doctor's Note": ['Date', 'Note'],
};
