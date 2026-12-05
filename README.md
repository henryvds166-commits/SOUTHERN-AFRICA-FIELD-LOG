# Stapeliad Collector — Version 1.6.2

*(formerly Stapeliads Research Explorer)*

## What's new in v1.6.2 — number of plants and colour variation
- **How many plants of this one?** Record how many plants you have of the same species in one record (1–999). Cards show 🪴 ×3 when you have more than one, and the **Plants** counter on the home screen adds them up.
- **Colour variation / form (optional).** Note the colour or markings of this plant, e.g. *yellow form*, *dark maroon*, *heavily spotted* — many stapeliads differ by locality. Suggestions are offered in English or Afrikaans, or type your own. It shows on the card (🎨) and is included in search and the Excel table.
- Both fields are kept in backups and restores. Existing plants count as 1 plant with no colour noted.

---

# Version 1.6.1 notes

## What's new in v1.6.1 — easier to start and install
- **Cover first:** the app opens with the flower cover and one line saying what it does. The new app icon is the striped *Huernia* in a gold ring (phone, iPhone, Android round icon and browser tab).
- **Install help that knows your device:** a green bar tells people exactly how to put the app on their phone or computer — inside Facebook ("Open in Chrome"), Android Chrome (one-tap **Install app** where allowed), iPhone Safari, Windows PC/laptop (Chrome and Edge) and Mac. **Not now** turns it into a button, **Put the app on my phone or computer**, so it can always be found again. Welcome step 3 (**Show me**) uses the same help.
- **Show me an example:** new users can add one example plant (with photo and flowering dates) and remove it again with **Remove example**.
- **Where it grows in the wild:** pick a South African province or another country from a list (in English or Afrikaans). Older typed localities are kept.
- **Exact place or GPS (optional),** with **📍 Use where I am**. Tick **Hide the exact place (rare or endangered plant)** to blur it on screen, hide the province on the plant card and leave the GPS out of the Excel table. Your own backup keeps it.
- **Easier to read and use:** bigger small print, the floating **Add plant** button moves out of the way of the welcome steps, the licence box stays small until you have added a few plants, the app opens in Afrikaans on Afrikaans phones, and the connection light only shows **Offline** when it matters.
- **Resources** open as a list with its own button; each book or website opens on its own. Terms & conditions now match the Succulent & Cactus Collector app.
- Your plants carry over: v1.6.1 uses the same storage as v1.6.

---

# Version 1.6 notes

## What's new in v1.6 — English & Afrikaans, demo copy and paid licence (R149)
- **English and Afrikaans.** A language switch at the top translates the whole app, including pop-ups, messages, the growing guide, Terms, the Word plant list and the cover image (Afrikaans title panel). Plant names and your own notes are never changed.
- **The app is a fully working demo copy.** A slim yellow bar says "DEMO COPY — everything works. Remove the demo label for a once-off R149", with a **Get full licence** button. Printed pot labels carry a small "DEMO" mark and the Word plant list says at the top that it was made with the demo version. The footer shows "Demo copy · Get full licence". No sample plants are added to a buyer's collection.
- **Get full licence** shows three steps: pay R149 by EFT (Absa details with Copy buttons for account number, branch code and SWIFT), send proof of payment with the name for the licence (a **✉ Send proof of payment** button opens the e-mail app with the message ready, in English or Afrikaans), then tap the unlock link or paste the code.
- **After unlocking** the demo label and marks disappear and "Licensed to <name>" shows in the footer and on the Word plant list. Reopening the licence screen shows "Your licence" and how to use it on another phone or PC. Plants are not touched.
- **Short unlock codes** (`STP1.…`, about 100 characters) that cannot be faked: each is digitally signed with a private key that only the seller holds in the separate code maker. A code with the name changed is rejected. The app can accept more than one key, so a lost or leaked code maker can be retired in a future version.
- **Unlock links** work when the app is first opened from the link and when it is already open. Clear messages for an empty, incomplete or invalid code, or a non-https address.
- **The licence is saved in backups**, so restoring on a new phone or PC keeps it.
- **Terms & conditions** (English and Afrikaans): ownership, paid licence, data and privacy, backups, plant information, pesticides, permits/CITES, no warranty, limitation of liability, governing law.
- **Resources:** Stapeliads.net, Peter V. Bruyns' *Stapeliads of Southern Africa and Madagascar* and John Pilbeam's *Stapeliads (Refreshed)*, with where-to-buy links.
- Fixed: the app no longer reloads itself once on the very first visit.

### Payment details
The `licence` section in `config.js` holds the EFT details shown to buyers (Absa cheque account of Henry van der Schyff, SWIFT/BIC for international transfers) and `sendProofTo` (henry.desto@gmail.com). Edit them there if they change. If the bank or account number is left empty, the licence screen says payment details are not set up yet.

The app must be opened from an `https://` address for unlocking to work (normal web hosting provides this).

---

# Version 1.5 notes

Made for collectors of all levels: simple by default, with advanced tools one switch away.

## What's new in v1.5 — Simple mode
- **Simple mode is on by default.** A switch at the bottom of the page, **Show advanced features**, turns on the expert tools: plant ID labels and QR codes, legal and CITES fields, accepted names, growth-season filter, treatment product list, losses by genus, import and taxonomy tools. Switching off only hides them — nothing is deleted.
- **Calmer home screen:** search plus one **☰ Filter** button (shows how many filters are active), three counters (Plants, Flowered this year, Treatments due), and a floating **＋ Add plant** button. The cover is narrower on computer screens.
- **Short plant form:** status, genus and species from the list, date (today by default), where you got it, and notes. Everything else is under **More details (optional)**. Tabs renamed *Plant*, *Photos & flowers*, *Pests & treatments*.
- **Backup & restore card:** explains that plants are stored only on the device, shows when the last backup was made (with a warning when overdue), **Back up now** opens the phone's share menu (email, WhatsApp, Google Drive…) or saves the file on a PC, **Restore from a backup** for a new phone or PC, three-step help for getting the backup onto a PC, and a plant table for Excel.
- **First-visit welcome:** three steps — add your name, add your first plant, add the app to your Home Screen (with iPhone and Android instructions, and an *Install app* button where the phone supports it).
- **Plainer wording:** Wishlist, Lost plants, My plants, Where did you get it?, header tagline *My stapeliad collection*.

Upgrading from v1.3 or v1.4 at the same web address keeps all plants. Existing users also start in simple mode; any codes, labels or legal details stay saved and reappear when advanced features are turned on.

---

# Version 1.4 notes

## What's new in v1.4
- **New name:** Stapeliad Collector, in the header, browser tab, installed-app name, footer and export file names. Older backups still import.
- **New cover image** shown in full, with the title panel updated to the new name.
- **New watercolour icon** in the header, as the browser-tab and home-screen icon, and on plant cards without a photo.
- **Add a plant from the checklist:** choose a genus, then a species from the built-in list of 493 names (compiled by Henry van der Schyff); the name is filled in automatically. "Other genus" and "Not in the list" options remain for anything new.
- **Collector's name:** tap **＋ Add your name** under the title to show “Collection of …” in the header. The name also appears in the browser tab and on the Word plant list, and is kept in JSON backups.
- **Share a plant list as a Word document:** only genus and species names, grouped by genus, in botanical style (names in italics, “subsp.” / “var.” upright). No codes, localities, notes, permits or photos. Made offline inside the app.
- **Botanical author** removed from the plant record, cards, labels and shared lists (old values stay in backups).
- Plant groups open automatically when the list has 24 plants or fewer.
- If the browser won't allow storage, the app keeps working for the session and says so.
- Built-in demo mode (used by the separate demo version).

---

## Version 1.3 notes

## What's new in v1.3
- **Built-in camera** on the Photos tab: 📷 Take photo, 🔬 Macro photo and 🖼 From gallery. The camera lets you switch between Flower, Macro, Side / tube and Stem while shooting several photos in a row.
- **Macro mode** sets the closest focus and 2× zoom where the phone's browser allows it, shows a focus slider, a centring circle and an optional light, and saves macro photos at high resolution. A *Phone camera app* button falls back to the phone's own camera (best on iPhone, whose browser can't control focus).
- **Flowering today** now opens the built-in camera too.
- **Simpler plant record:** removed SI / accession number, collector / field number, old tag number and rootstock. Existing values are kept in backups.
- **Treatments:** removed the product library and resistance groups. Type the product you use; it is saved to *My products* and suggested next time. The app reminds you when the same product is used three times in a row.
- Removed the *Featured stapeliads* section.
- Database is now `stapeliads-research-explorer` (stable name for future versions); the app offers to copy data from v1.1 or v1.2.

---

# Version 1.2 notes

**Botanical Research & Collection Management**
Discover · Document · Preserve

An independent, offline-first botanical catalogue and collection manager for collectors of natural (wild-type) stapeliads, by Henry van der Schyff.

## What's new in v1.2

### Flowering log with camera & macro photography
- **🌸 Flowering today** button on every pot: one tap opens the phone camera, the photo is attached to a dated flowering event.
- Extra buttons for **Corona macro** and **Side / tube** shots. Corona macro photos are kept at higher resolution (2400 px, quality 0.9) so the corona, lobes and hairs stay sharp when zoomed.
- Full **flowering history** per plant (no longer overwritten each season); old v1.1 "last flowered" dates are carried into the log.
- Lightbox **zoom** for inspecting photo detail, and macro photography tips.
- "Flowered this year" counter and filter.
- The pollination / seed-pod section was removed (the app is for natural plants, not hybrids). Old values are kept in JSON backups only.

### Plant ID codes & labels
- Every pot in the collection gets a permanent code built from the plant name: `STA-GIG-0012` = **Sta**pelia **gig**antea, pot number 12. Numbers are never reused.
- **Name check:** while typing a name, the app checks it against your checklist and suggests the correct spelling ("Did you mean…?") so codes and labels match a real taxon.
- **Print labels** (pot stake 60 × 18 mm, sticker 50 × 30 mm, large 70 × 40 mm) with code, name, author, field number and a **QR code** (generated offline).
- The app tracks which pots need a label and warns **"Reprint label"** when a plant's name changes after printing.
- **Scan label** opens the plant from its QR code (Chrome on Android) or by typing the code (any browser).

### Losses
- Recording a pot as *Deceased / Lost* asks for **date, cause and what happened**.
- **Losses by genus** panel: pots grown, lost, loss rate and main cause per genus.

### Treatments
- **Product library** listed by active ingredient with **IRAC / FRAC resistance groups** (editable; add your own brands).
- **Rotation check:** warns when a treatment would be the third in a row from the same chemical group and suggests alternative groups.
- **Repeat interval:** *Mark done* logs the application and schedules the next one automatically.

### Legal & conservation
- Fields for **source / legality**, **permit numbers**, **CITES listing** (Hoodia is auto-set to Appendix II) and a **Sensitive locality** flag.
- **Share a plant list** export: notes, permits and photos are never included; sensitive pots have locality and field number withheld (option to withhold all localities).
- Full backups are clearly marked PRIVATE.

### Search
- Spelling-tolerant search: "bayllissii" finds *baylissii*, "gigantia" finds *gigantea*, "hue zebr" finds *Huernia zebrina*. Plant codes are searchable.

### Fixes
- Re-importing a CSV export no longer turns every plant into a favourite or deletes photos; blank cells never overwrite data.
- The first tap on a card button after searching now works (previously swallowed).
- Deleting a plant also removes its own treatments (with Undo).
- Dates use local time (no more "yesterday" after midnight in South Africa).
- Requests persistent storage so the browser doesn't clear the database when space is low.
- Taxonomy cleanup also tidies `ssp` / `var` notation and merges exact empty duplicates.
- Mobile: header no longer clipped; cover starts collapsed on phones.

## Upgrading from v1.1
v1.2 uses its own database (`stapeliads-research-explorer-v1-2`). When opened at the same address as v1.1, it offers **"Copy my v1.1 data into v1.2"**; your v1.1 data is left untouched. Alternatively export a JSON backup from v1.1 and import it. Then use **Assign missing codes** and **Print labels…**.

## Notes
- Resistance groups follow the IRAC and FRAC mode-of-action classifications. Always follow the product label and check local registration.
- The home page cover is illustrative artwork, not a scientific photograph.

© 2026 Henry van der Schyff. Independent project.
