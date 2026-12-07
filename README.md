# PEAR Mobile Application — Interactive UI Evaluation Prototype

A standalone frontend replica of the existing PEAR mobile interface, displayed in a portrait tablet. It is intended for UI evaluation, with fictional navigation fixtures and no backend, authentication, or persistence.

## Run locally

Requirements: Node.js 20 or later and npm. No environment variables, API credentials, Expo tooling, or mobile emulator are needed.

```sh
npm install
npm run dev
```

Open the URL printed in the terminal (normally http://127.0.0.1:4173). If that port is occupied, the server automatically tries the next port. The development command builds once and serves the result. After editing source files, run `npm run build` again and refresh the browser.

An already-built copy is included in `dist/`. You can serve it without installing dependencies:

```sh
node scripts/serve.cjs
```

## Build for production

```sh
npm run build
```

Static output is written to `dist/`. `npm run preview` serves that output locally. Do not open `index.html` directly from the filesystem; it expects a web server.

## Deploy to Vercel

1. Upload this directory to its own Git repository, or select it as the Root Directory in a repository containing other projects.
2. Import that repository in Vercel.
3. Select **Other** as the framework, **npm install** as the install command, **npm run build** as the build command, and **dist** as the output directory.
4. No environment variables are needed. Deploy and share the generated public URL.
5. Ensure Vercel Deployment Protection is disabled for the participant-facing production deployment if your account enables it. Participants should not have to sign in to Vercel.

The included `vercel.json` specifies the build/output settings and a fallback to `index.html`. Navigation is held in React state, so refresh safely resets to Login without a route error.

Alternatively, from this directory:

```sh
npx vercel login
npx vercel --prod
```

Deployment requires access to your Vercel account. No public deployment was created from this workspace.

## Explore

- Select a role above the tablet. Only the roles with mobile access are offered: Supervisor, Doctor, and Caregiver. The same three roles appear in the Reset Password role dropdown.
- Click Login with blank fields. There is no credential check.
- Use the five original bottom tabs: Dashboard, Notifications, Patients, Config, and Account.
- Ten fictional patients, full-day activity timetables, five fictional prescriptions, and fictional album/holiday names populate the UI. My Patients shows eight patients; All Patients shows ten. These fixtures are unrelated to the people or records in the reference screenshots.
- Use patient avatars to open profiles, the schedule's medication button to open medication details, and the medication links to reach list/table views and administration dialogs.
- Explore blank patient forms and account fields. Submitting a form only closes it or displays a short prototype message; it never adds, changes, or saves records.
- Switch roles to explore the source's permission checks. Every role change signs out locally, clears temporary UI state, and returns to a fresh Login screen. Click Login to enter the newly selected role. Refresh resets all UI state.

## Architecture and original-app protection

This directory is isolated from the original React Native/Expo application. Nothing in the original project was modified, and the prototype does not import its screens, APIs, storage, or authentication modules at runtime.

- `src/App.jsx`: tablet shell, UI components, screen navigation, role switching, dialogs, and temporary interaction state.
- `src/model.js`: verified role permissions, screen/form definitions, and fictional fixtures.
- `src/styles.css` and `src/fidelity.css`: source-derived PEAR colours, typography scale, component appearances, and portrait tablet containment.
- `src/icons.json` and `public/assets/MaterialCommunityIcons.ttf`: the original icon family and a minimal glyph map.
- `public/assets/`: selected existing logos, login background, and generic placeholder images. No patient photos or API records were copied.
- `scripts/build.cjs` and `scripts/jsx-loader.cjs`: a small React/Webpack build without Expo's native bundle or API dependencies.
- `scripts/serve.cjs`: local static server with an SPA fallback.
- `vercel.json`: Vercel static deployment configuration.
- `SOURCE_ANALYSIS.md`: original screen relationships, role evidence, reuse decisions, and limitations.

React DOM equivalents are used instead of directly mounting the original NativeBase screens. The original screens contain authenticated API calls, AsyncStorage/session handling, native permission flows, and viewport-wide web layouts. Direct reuse would make an isolated, contained tablet prototype unreliable. The original palettes, selected assets, icon font, screen names, labels, component patterns, and navigation relationships are reused/adapted.

## Data and network behaviour

There is no `fetch`, XMLHttpRequest, API client, analytics, remote font, external image, storage, service worker, or database in the application. All required assets are local. The HTML content security policy uses `connect-src 'none'` and `form-action 'none'`; device camera, microphone, and geolocation are disabled by response headers on Vercel. Forms never navigate or submit to a server. Enter fictional values only when evaluating fields.

The hosting platform naturally receives page and static-asset requests. It receives no patient records or form submissions from this prototype.

## Scope and fidelity limits

This is a web-compatible recreation, not the original Expo runtime and not a screenshot slideshow. Browser inputs, select lists, date/time pickers, font rendering, and pointer interactions may differ from Android. Main patient collections use empty states, so record-specific gestures and backend-populated menus cannot be fully reproduced. The original camera/upload APIs are omitted. Add Patient and Edit Profile Photo support choosing a local image with a browser file picker; it is displayed using an in-memory object URL and never uploaded. Stock portraits are bundled locally (see PHOTO_CREDITS.md). Date/filter selections demonstrate UI state, not clinical or scheduling rules. Fictional timetables are populated for every browsable date.

Admin, Guardian and Game Therapist are not offered because they have no mobile access. No separate medication-history screen was found in the current mobile route map; the original medication rows/table and date filters are provided instead. Doctor's Note remains read-only, matching its screen. Notifications show the original Unread, Read, Accept and Reject tabs with the app's load-error state and a TRY AGAIN button.

## Verification status

The production bundle was successfully built. An initial automated pass completed 259 checks covering navigation, all roles, dialogs, forms, and absence of network/storage calls. You subsequently requested no further navigation testing, so testing and browser preview work were stopped. Later refinements, including the screenshot-based layout corrections, fictional data, and role-to-login reset, were compiled but were not rerun through that navigation suite or visually verified in a browser.

No navigation suite is included in this revision, following your request to skip navigation testing. The current revision was compiled successfully.



Medication table view: Patients → select a patient → Medication → grid icon beside Filter. The same grid control switches between the existing list and table layouts.

See SCREENSHOT_AUDIT.md for the latest reference/source review, corrected mismatches and remaining visual verification limits. Dropdown choices use tablet bottom sheets; date/time and file selection still use browser controls.

## Alignment with the old app

The screens were re-aligned against captures of the original PEAR tablet app: login card proportions, patient list actions (Today's Medication, Ad Hoc Preview, Centre medication courses, Favourites only), the four-per-row profile grid including History, record pages (Allergy, Vital, Prescriptions, Mobility Aids, Problem Log, Medical History, Holiday), Routine, Preference, Activity Overview, Patient history, Schedule week buttons and Notifications. Role-gated items follow the original permissions: Doctor's Note for Supervisor and Doctor; Activity Routine for Supervisor and Caregiver; Activity Overview for Supervisor and Caregiver; Activity Preference editing, centre tools and Social History editing for Supervisor; guardian editing for Supervisor and Caregiver.
