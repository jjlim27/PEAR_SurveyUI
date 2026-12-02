# Source analysis and implementation plan

## Original architecture inspected

The source is a React Native 0.71 / React 18 / Expo 48 app with NativeBase UI, React Navigation native stacks and bottom tabs, MaterialCommunityIcons/MaterialIcons, React Native Web, and React Router for its existing web variant. `AppNavigator.js` defines the mobile bottom-tab structure. `DashboardNavigator.js`, `PatientsNavigator.js`, `AccountNavigator.js`, `NotificationNavigator.js`, and `ConfigNavigator.js` define the relevant flows. `WebAppNavigator.js` is not used as the visual target because the request is to evaluate the tablet mobile UI.

Existing source APIs depend on separate user, patient, activity, and scheduler services. Screens perform requests directly in focus/effect callbacks. Authentication uses access/refresh tokens, AsyncStorage, an Axios refresh queue, and inactivity handling. Native dependencies include Expo Image Picker, native date/time controls, Lottie, swipeable/gesture behaviour, and Reanimated. These are inappropriate runtime dependencies for a backend-free evaluation replica.

## Verified roles

`WelcomeScreen.js` and `ResetPasswordScreen.js` offer Supervisor, Guardian, Doctor, Caregiver, and Nurse. Allocation code also mentions a game therapist and admin/unknown roles, but this does not establish a mobile login interface for those roles.

All five mobile roles have the same five bottom tabs in `AppNavigator.js`. `ConfigNavigator.js` swaps the Config screen for `EmptyScreen.js` unless the role is Supervisor. The prototype preserves this visible access-denied screen rather than silently hiding the tab.

| Interface | Supervisor | Guardian | Doctor | Caregiver | Nurse | Evidence |
|---|---|---|---|---|---|---|
| Dashboard, Notifications, Patients, Account | Yes | Yes | Yes | Yes | Yes | AppNavigator |
| Generate Schedule | Yes | No | No | No | No | ConfigNavigator |
| Patient Activity Routine | Yes | Yes | No | Yes | No | PatientProfileScreen |
| Patient Activity Overview | Yes | No | No | Yes | No | PatientProfileScreen |
| Activity Preference profile card | Yes | No | No | No | No | PatientProfileScreen |
| Manage Preferences from Activity Overview | Yes | No | No | Yes | No | PatientActivityOverviewScreen |
| Add Activity Exclusion | Yes | No | No | No | No | PatientActivityOverviewScreen |
| Doctor's Note profile card | Yes | No | Yes | No | No | PatientProfileScreen |

Other patient cards are not role-gated in `PatientProfileScreen.js`. The prototype does not add new restrictions. Administration confirmation distinguishes the caregiver role for demonstration; actual assignment/authorization checks require backend records and are not implemented.

## Main source relationships

- Welcome/Login → Reset Password; Login → Dashboard.
- Dashboard → My/All Patients → date/search/filter → patient profile, activity interaction, medication details, daily highlights.
- Medication Details → Medication list/table → add/edit form, delete confirmation, administration warning/confirmation, sort/date/time filters.
- Patients → My/All Patients, favourites, Add Patient, Patient Profile.
- Add Patient → Patient Information → Guardian Information (including additional guardian) → Submit. The imported Allergy step is not active in the current source wizard.
- Patient Profile → Allergy, Vital, Medication, Prescriptions, Problem Log, Medical History, Schedule, Photo Album, Holiday, Mobility Aids, plus the conditional role-specific cards above.
- Profile information accordions → Patient Information, Preferences, Guardian Information, Social History → corresponding edit forms.
- Activity Overview → Manage Preferences and Supervisor exclusion form. Doctor recommendations remain read-only.
- Photo Album → album grid → photo viewer. Holiday → holiday grid.
- Config → Generate Schedule accordion → three week choices → confirmation; Others is empty in source.
- Account profile → View Personal Information → Edit Personal Information / Edit Profile Photo.
- Account → Settings → Change Password; Account → About; Account → Logout.
- Notifications → Unread, Read, Accept, Reject; source-shaped request details and actions use invented notification fixtures.

## Reuse/adaptation decisions

Reuse selected public UI assets only: `pear_v2.png`, `login_background.jpg`, `placeholder.png`, and `album_placeholder.png`; reuse the MaterialCommunityIcons font and selected glyph codes from the source dependency. Preserve the colours in `config/colors.js`: green `#019192`, green lightest `#cce8e8`, pink `#ff585d`, black `#484848`, red `#fd4734`, and grey backgrounds/borders. Adapt typography from `config/typography.js` to browser Roboto/Arial fallbacks.

Recreate NativeBase/React Native controls in React DOM with shared Button, Icon, Tabs, FormFields, ProfileHeader, Table, Modal, MenuRow, and Empty components. This avoids importing API/session effects and native modules. The prototype is intentionally simple and contains no new product design system.

Use an 800:1280 outer portrait tablet proportion, a dark bezel, a flex-column app viewport, an independently scrolling screen area, and dialogs rendered inside that viewport. The surrounding page has only the requested title, subtitle, and external role selector.

## Implementation sequence

1. Inspect original navigation, role checks, screens, colours, assets, forms, and dependencies.
2. Create an isolated static React application with its own build and deployment configuration.
3. Implement the tablet shell, original navigation patterns, and role-specific gates.
4. Add source-derived screen layouts and local-only form/dialog interactions.
5. Include only fictional navigation fixtures and empty clinical lists.
6. Build static output; perform initial checks, then stop further navigation testing when requested.
7. Deliver source, a prebuilt static directory, and local/Vercel instructions.

## Deliberate limitations

- Direct React Native components are not executed, so the original app's rendering/performance problems cannot be evaluated here.
- Browser text metrics, date/time controls, select menus, and pointer behaviour differ from native Android controls.
- Photo editing uses a contained bottom action sheet. Other dialogs remain contained within the tablet; swipe-specific edit/delete actions use explicit edit/delete affordances.
- Blank collections preserve access to forms but do not display real data. Submit/save/delete operations do not change records.
- The current iteration uses ten invented patient names, full-day timetables, and five invented prescription entries. Medication labels, dates, and dosage strings are UI fixtures, not copied medical records or clinical advice.
- The separate medication-history route requested as a possible flow does not exist in the inspected mobile routes and is not fabricated.
- Doctor's Note has list/table views and filtering but no invented Add Note action.
- No Vercel account was connected; deployment files are ready, but publishing requires the user's Vercel account.

## Screenshot-led revision

The user supplied a screenshot-cache ZIP as a visual reference. Dashboard row density, activity/patient bold text, teal table headers, medication cards, narrower dialogs, login spacing, and form-label weights were adapted against these screenshots. Reference patient names, photos, identifiers, and records were not imported into the prototype. Role changes now reset to Login. The original-app directory remains unmodified.

## Form and asset correction
The current AddPatientScreen switch only renders Patient Information and Guardian Information. The Allergy screen is imported but unreachable in this wizard. The prototype now matches the two-page flow, half/full progress bar, source field order, optional fields, conditional end date and guardian email, centred date labels, and gender/respite radio controls. Shared radios are used for the source social-history, vital, prescription, and mobility controls. PEAR logo images receive the source #484848 tint through CSS. Edit Profile Photo mirrors the large portrait and Change Photo/Remove Photo action sheet, using browser-local files rather than backend uploads. Stock portraits are bundled locally with source URLs in PHOTO_CREDITS.md. Notification cards/details and local Accept/Reject state were added following the source components. No current navigation test suite was run or retained.


Latest requested changes: Notifications replaced with an in-progress message; no mocked approval actions remain accessible. Personal Information now follows the source 80%-width portrait with a small photo-edit badge and information below. Sort and Filter uses one label per range, blank Select date/time controls, active-only sort arrow, no close button/extra required markers, and the source-style divider/footer. Medication remains one screen with row and table layouts accessible via the right-hand grid icon.
