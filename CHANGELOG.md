## Version 22
- Header fixed on phones; compact home with "More" menu; always-visible Add button.
- Backup reminder only after 5 finds or 14 days; installation tip.
- "Cultural sites" renamed "Heritage places".
- Celebration + finds-today counter; Share postcard image per find.
- Kids mode (simple form, GPS blur on by default).
- Donate button and donation page removed.

## Version 21
- Fourth language: Sepedi (NSO button). Interface, reports and donation page are translated; manual and terms stay in English/Afrikaans. Draft translation: please have a first-language speaker review.

## Version 20
- Third language: isiXhosa (XH button). Interface, reports and donation page are translated; user manual and terms stay in English/Afrikaans. Draft translation: please have a first-language speaker review.

## Version 19
- Afrikaans status text: "Aanlyn · plaaslike joernaalboek gereed".
- Add form: Quick / Detailed switch (Quick is the default and remembers your choice); photos now come first.
- Larger tap targets (44 px) and larger small text on phones.
- Welcome guide with three steps when a section is empty.

## Version 18
- Afrikaans wording updates: "Suider-Afrikaanse Veldjoernaal", new hero intro, new form placeholders, "Data-rugsteun en -invoer", reworded Export/Import/Storage text, culture heading "Kultuurerfenis- of historiese terrein".
- Afrikaans index page shows the large heading "Vang die dag se herinneringe vas, waar u ook al reis."
- CSV import accepts Afrikaans column names.

# Changelog

## Version 17

- Added an **English / Afrikaans language switch** (EN | AF buttons at the top). The whole app, the user manual, the terms and the PDF and Word reports follow the chosen language. Your own entries are never translated. The choice is remembered.
- Added **sensitive place** protection: tick it on a flora, fauna or culture entry to blur the GPS position to about 1, 10 or 50 km. Coordinates are rounded before saving, so the exact position is not kept; the blurred position is what appears in the app, in PDF and Word reports, in CSV exports and in backups.
- The donation details moved to a **separate donation page** (`donate.html`, English and Afrikaans) opened by the Donate button.
- Added the CactusPro Frandsen bibliography as an **online reference** under Field guides.
- Province drop-down values are now fixed in English so records stay consistent in both languages.

## Version 16

- Camera screen redesigned so the buttons are always visible: a small **Macro** button, a **Save photo** button and **Done** now sit directly under the picture. Before, the Capture and Done buttons could be pushed off the bottom of the screen on a phone.
- Added **Also save a copy to my device** (Downloads folder, or your chosen photo folder on a computer).
- The extra controls (camera/lens, focus, zoom, steady shot and tips) moved into a collapsible **Camera options and tips** section.

## Version 15

- Added a **Macro photo** button (Flora and Fauna) and a **Macro / close-up** switch on the camera screen. It uses a macro lens when the browser exposes one, the closest manual focus (with a close-focus slider) where the camera allows it, tap-to-focus and zoom where supported, and a button to use the phone's own camera app in Macro mode when the browser cannot reach the macro lens.
- Added **Steady shot** (keeps the sharpest of several quick frames) and a live **focus and steadiness bar** to the camera.

## Version 14

- Added **Create Word document**: an editable .docx of the selected day or trip, with entries, photographs and a citation to the app.
- Added **Photos on this device**: save photos as a ZIP with folders (Flora, Fauna, Cultural and tourist sites), share them, or (Chrome / Edge on a computer) choose a folder and have the app save photos into it automatically. A **Save photo** button was added to the photo viewer.
- The report section is now called **Day or trip report & photos**.

## Version 13

- Added an **Independent project** clause (clause 1) to the Terms & conditions: the app is authored and developed by Henry van der Schyff and is not an official government, university, conservation-agency or institutional product; no affiliation, sponsorship or endorsement is implied. The remaining clauses were renumbered 2 to 8.

## Version 12 — 22 November 2026

- Renamed the app **Southern Africa Offline Field Log** and refreshed the index page wording and hero artwork.
- Added a hidden, offline species catalogue: 270 flora entries from the supplied South African CSV and 130 starter fauna entries.
- Added clickable species suggestions that fill the family, genus, species and available common-name fields.
- Rewrote the user manual for education and research audiences and added in-app terms and conditions.
- Removed the non-working PowerPoint report feature and its bundled library; retained PDF reports.
- Removed gallery and internet-download photo uploads from the cultural-sites form; camera capture remains.
- Added capability-aware camera/lens selection and macro focus where exposed by the device/browser, plus best-effort stabilisation controls where supported.
- Added flower, mammal and San rock-art silhouettes with section labels on tabs and section headings.
- Kept the existing IndexedDB name and schema version to preserve previously saved observations.
