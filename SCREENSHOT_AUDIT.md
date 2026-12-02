# Screenshot fidelity audit — 3 December 2026

## Method and limits

Compared supplied reference images with JSX/CSS and the original Expo components. This is a reference/source audit, not a rendered pixel comparison. No new navigation tests were run. A successful production build checks compilation only; exact spacing, clipping and font rendering still need a browser visual check.

## Screen-by-screen findings

| Reference area | Findings / changes in this revision | Verification limit |
| --- | --- | --- |
| Login | Original pear asset tinted dark grey; existing rounded card, background and bold wordmark retained. | Rendered dimensions unverified. |
| Reset Password / role selection | Replaced native role menu with tablet bottom sheet; DOB text now uses original-format placeholder. | Browser keyboard/input behaviour differs from Android. |
| Dashboard | Populated fictional rows retained; opaque sticky patient column and gutter mask prevent scrolled activities showing behind it. | Horizontal clipping needs rendered confirmation. |
| Schedule Sort and Filter | Compact title, selected-only arrow, blank date/time range controls and divided footer; Activity Type now opens a bottom sheet over the dialog. | Native date/time picker differs from Android. |
| Patient list | Added missing grey scroll-to-top button above pink Add Patient button; local photo/silhouette mix retained. | Photo identities intentionally fictional. |
| Add Patient | Source-matched two-step wizard, progress bar, centred dates, gender/respite radios and source field order. No invented top allergy tab. | Guardian step source-checked; no dedicated screenshot supplied. |
| Medication popup | Retained medication card/log strip/date and view-all link; removed extra close icon absent from reference. | Browser layout not visually verified. |
| Medication list and table | Source-like small profile header, search/filter/view toggle, table columns/row heights and bottom action spacing. | Mock medication content differs intentionally. |
| Add Medication | Form uses source field configuration, meal/period radio choices and required markers. | Native controls and modal sizing need rendered comparison. |
| Generate Schedule | Expanded header chevron now points up; collapsed Others points down. | Mock week dates differ intentionally. |
| Restricted Config | Supervisor-only message retained. | Source and screenshot checked. |
| Settings | Change Password row retained. | Rendered typography unverified. |
| View Personal Information | Large 80%-width portrait, camera action and read-only information rows retained. | Stock portrait differs; exact crop unverified. |
| Edit Personal Information | Added missing read-only details card, red administrator note and wide Save action; removed extra Cancel action. Save disabled until both editable fields are filled. | Fictional values; no persistence. |
| Notifications | Intentionally unavailable as requested. | Does not reproduce unfinished original notification features. |

## Remaining differences

- This DOM prototype uses browser font rendering, file selection and date/time inputs rather than Expo native controls.
- Patient/account identities and medication/timetable records are fictional. Bundled stock photos are not the original people's photos.
- Other patient information, collections, photo albums and guardian forms have source-based approximations without a matching supplied screenshot for every state.
- Exact visual parity is not established by this audit. No claim that every page matches pixel-for-pixel is made.

## Additional supplied screenshots — follow-up corrections

- Generate Schedule confirmation now uses a plain white rectangular alert, regular dark message and blue NO / YES text actions, without the teal header, close icon or pill button.
- Login opens Patients Daily Highlights with two fictional medication entries, search and type selection. The header control reopens it.
- Patient Profile now has the teal demographic banner, pink icon card layout and populated information/preference/guardian/social-history panels. Display rows follow the new screenshots rather than the edit-form schema.
- Individual Schedule now uses weekday columns and vertically stacked half-hour activities instead of the dashboard patient rows.
- Activity Overview now has its introduction, stacked pink actions and populated preference cards with Neutral / Like / Dislike badges.
- Photo Album now has search, album count, sort pill and a two-column teal album grid.
- These changes were compiled. No navigation tests or rendered pixel comparison were performed. Names, records and portraits remain fictional/local stock assets.

## Doctor Note reference

Replaced the generic empty collection with a dedicated read-only screen: compact centred patient profile, Created Datetime search, filter and list/table controls, note count, descending sort indicator, and three teal cards separated by thin full-width dividers. Records are fictional. Search and date filters apply locally. No add/edit/delete controls are introduced. Production compilation checked; rendered pixel parity has not been verified.

## Evaluation fidelity correction

The target is the original application's flawed UI, not an improved design. Preserve cramped labels, uneven icon sizes, oversized blank cards, narrow timetable columns and awkward wrapping visible in the supplied references. Profile cards now use the original four separate row groups and original icon families (MaterialCommunityIcons, Font Awesome 5 Solid and Material Icons). First six profile icons are intentionally much smaller than the subsequent icons. Profile data remains crowded rather than being reformatted to fit. Timetable cells, preference rows and Doctor Note cards use screenshot-relative dimensions. These intentional irregularities must not be normalized in later edits. This revision compiles; exact rendered parity has not been established.
