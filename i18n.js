/*
 * Stapeliad Collector — English / Afrikaans.
 *
 * The app is written in English. When Afrikaans is chosen, this file translates the page
 * as it is shown: fixed text, buttons, placeholders, and the messages the app shows later.
 * Plant names, your own notes and saved data are never changed.
 *
 * To fix or add a translation, edit the lists below:
 *   AF       exact text → Afrikaans
 *   AF_PAT   messages with numbers or names in them (regular expressions)
 *   AF_HTML  longer paragraphs with bold/italic words (marked data-i18n="…" in index.html)
 */
(function () {
  'use strict';
  const KEY = 'stapeliad-collector-lang';
  let lang = 'en';
  let stored = null;
  try { stored = localStorage.getItem(KEY); } catch (_) { /* storage blocked */ }
  if (stored === 'af' || stored === 'en') lang = stored;
  else if (/^af\b/i.test(navigator.language || '')) lang = 'af';
  if (/[?&#]lang=af\b/.test(location.search + location.hash)) lang = 'af';
  if (/[?&#]lang=en\b/.test(location.search + location.hash)) lang = 'en';

  const AF = {
    // ---- header, banners, welcome ----
    'Stapeliad Collector': 'Stapeliad-versamelaar',
    'STAPELIAD COLLECTOR': 'STAPELIAD-VERSAMELAAR',
    'MY STAPELIAD COLLECTION': 'MY STAPELIAD-VERSAMELING',
    'Stapeliad Collector v1.6': 'Stapeliad-versamelaar v1.6',
    'Stapeliad Collector v1.6.1': 'Stapeliad-versamelaar v1.6.1',
    'Stapeliad Collector v1.6.2': 'Stapeliad-versamelaar v1.6.2',
    'Offline-first IndexedDB · Zero tracking': 'Werk vanlyn · Geen opsporing',
    'Your name': 'Jou naam',
    "Collector's name": 'Versamelaar se naam',
    'Save': 'Stoor',
    'Cancel': 'Kanselleer',
    'Checking connection…': 'Kontroleer verbinding…',
    'Online · Offline cache ready': 'Aanlyn · Vanlyn-kas gereed',
    'Offline mode · Local storage active': 'Vanlyn · Plaaslike berging aktief',
    'A new version is available.': "'n Nuwe weergawe is beskikbaar.",
    'Reload to update': 'Herlaai om op te dateer',
    'Reset demo': 'Herstel demo',
    'Found plant records from an earlier version on this device.': "Plantrekords van 'n vroeër weergawe is op hierdie toestel gevind.",
    'Copy my data': 'Kopieer my data',
    'Not now': 'Nie nou nie',
    'Show me': 'Wys my',
    'Show me an example': 'Wys my ’n voorbeeld',
    'This is an example plant to show what a record looks like.': 'Hierdie is ’n voorbeeldplant om te wys hoe ’n rekord lyk.',
    'Remove example': 'Verwyder voorbeeld',
    'Example removed.': 'Voorbeeld verwyder.',
    'Here is an example plant. Tap it to see the full record.': 'Hier is ’n voorbeeldplant. Tik daarop om die volle rekord te sien.',
    'The example could not be loaded.': 'Die voorbeeld kon nie gelaai word nie.',
    'Offline': 'Vanlyn',
    'Back up now': 'Maak nou rugsteun',
    'Later': 'Later',
    'Getting started': 'Begin',
    'WELCOME': 'WELKOM',
    'Start your collection in three steps': 'Begin jou versameling in drie stappe',
    'Got it, hide this': 'Reg so, versteek dit',
    'Add your name': 'Voeg jou naam by',
    '＋ Add your name': '＋ Voeg jou naam by',
    'It shows at the top as “Collection of …”.': 'Dit verskyn bo as “Versameling van …”.',
    'Add name': 'Voeg naam by',
    'Add your first plant': 'Voeg jou eerste plant by',
    'Choose the genus and species from the list, then take a photo.': "Kies die genus en spesie uit die lys en neem dan 'n foto.",
    '＋ Add plant': '＋ Voeg plant by',
    'Add plant': 'Voeg plant by',
    'Add a plant': "Voeg 'n plant by",
    'Add the app to your Home Screen': 'Sit die toep op jou tuisskerm',
    'It then opens like a normal app, and your phone keeps your records safe.': "Dit maak dan oop soos 'n gewone toep, en jou foon hou jou rekords veilig.",
    'How?': 'Hoe?',
    'Install app now': 'Installeer die toep nou',
    'Install app': 'Installeer toep',
    'Put the app on my phone or computer': 'Sit die toep op my foon of rekenaar',
    'Stapeliad Collector cover': 'Stapeliad-versamelaar voorblad',
    'Succulent & Cactus Collector — illustrative cover artwork (not a scientific photograph)': "Vetplant- & Kaktusversamelaar — illustrasie vir die voorblad (nie 'n wetenskaplike foto nie)",
    'Succulent & Cactus Collector — cover artwork of aloes, cacti, living stones and other succulents (illustrative, not a scientific photograph)': 'Vetplant- & Kaktusversamelaar — voorbladkuns van aalwyne, kaktusse, klipplante en ander vetplante (illustrasie, nie ’n wetenskaplike foto nie)',
    'Hide cover': 'Versteek voorblad',
    'THE SMALL PRINT': 'DIE FYN DRUK',
    'DEMO COPY': 'DEMO-KOPIE',
    'Copy': 'Kopieer',
    'Copied ✓': 'Gekopieer ✓',
    '✉ Send proof of payment': '✉ Stuur bewys van betaling',
    'Copy email': 'Kopieer e-posadres',
    'Savings': 'Spaar',
    'Cheque': 'Tjek',
    'Get full licence': 'Kry volle lisensie',
    'Demo copy ·': 'Demo-kopie ·',
    'Licensed to': 'Gelisensieer aan',
    'FULL LICENCE': 'VOLLE LISENSIE',
    'Remove the demo label': 'Verwyder die demo-etiket',
    'Your licence': 'Jou lisensie',
    'To use your licence on another phone or PC, open your unlock link on that device, or paste the same unlock code below.': 'Om jou lisensie op ’n ander foon of rekenaar te gebruik, maak jou ontsluitskakel op daardie toestel oop, of plak dieselfde ontsluitkode hieronder.',
    'Bank': 'Bank',
    'Account name': 'Rekeningnaam',
    'Account number': 'Rekeningnommer',
    'Branch code': 'Takkode',
    'Account type': 'Rekeningtipe',
    'Reference': 'Verwysing',
    'Your name and surname': 'Jou naam en van',
    'Payment details are not set up yet. Ask the person who shared the app with you how to pay.': 'Betaalbesonderhede is nog nie opgestel nie. Vra die persoon wat die toep met jou gedeel het hoe om te betaal.',
    'Unlock code': 'Ontsluitkode',
    'Paste your unlock code or link here': 'Plak jou ontsluitkode of -skakel hier',
    'Unlock': 'Ontsluit',
    'Paste your unlock code first.': 'Plak eers jou ontsluitkode.',
    "That doesn't look like an unlock code. Copy the whole code or link and try again.": 'Dit lyk nie soos ’n ontsluitkode nie. Kopieer die hele kode of skakel en probeer weer.',
    'This unlock code is not valid. Check that you copied all of it, or ask for a new one.': 'Hierdie ontsluitkode is nie geldig nie. Maak seker jy het alles gekopieer, of vra vir ’n nuwe een.',
    "This browser can't check codes on this connection. Open the app from its https:// web address and try again.": 'Hierdie blaaier kan nie kodes op hierdie verbinding kontroleer nie. Maak die toep oop vanaf sy https://-webadres en probeer weer.',
    'Terms & conditions': 'Bepalings en voorwaardes',
    'terms & conditions': 'bepalings en voorwaardes',
    'By using the app you agree to the': 'Deur die toep te gebruik, stem jy in tot die',
    '© 2026 Henry van der Schyff. All rights reserved. ·': '© 2026 Henry van der Schyff. Alle regte voorbehou. ·',
    'Show cover': 'Wys voorblad',
    'Language / Taal': 'Taal / Language',

    // ---- search, filters, counters ----
    'Search and filters': 'Soek en filters',
    'Search your plants': 'Soek jou plante',
    '☰ Filter': '☰ Filter',
    'Scan a plant ID label': "Skandeer 'n plant-ID-etiket",
    '▦ Scan label': '▦ Skandeer etiket',
    'Filters': 'Filters',
    'Show': 'Wys',
    'Filter by status': 'Filter volgens status',
    'Everything': 'Alles',
    'My plants': 'My plante',
    'Rooting / propagating': 'Skiet wortel / word vermeerder',
    'Wishlist': 'Wenslys',
    'Lost plants': 'Verlore plante',
    'Plant group': 'Plantgroep',
    'Filter by plant group': 'Filter volgens plantgroep',
    'All plant groups': 'Alle plantgroepe',
    'My other genera': 'My ander genera',
    'Genus': 'Genus',
    'Filter by genus': 'Filter volgens genus',
    'All genera': 'Alle genera',
    'Growth season': 'Groeiseisoen',
    'Filter by growing season': 'Filter volgens groeiseisoen',
    'All growth seasons': 'Alle groeiseisoene',
    'Summer growers': 'Somergroeiers',
    'Winter growers': 'Wintergroeiers',
    'Opportunistic / Year-round': 'Opportunisties / heeljaar',
    '☆ Favourites': '☆ Gunstelinge',
    '📷 With photos': '📷 Met foto’s',
    '⚠ Treatment due': '⚠ Behandeling nodig',
    'Clear filters': 'Maak filters skoon',
    'Collection summary': 'Opsomming van versameling',
    'Plants': 'Plante',
    'Genera': 'Genera',
    'Flowered this year': 'Hierdie jaar geblom',
    'Treatments due': 'Behandelings nodig',
    'Losses': 'Verliese',
    'PLANT HEALTH REMINDERS': 'HERINNERINGS VIR PLANTGESONDHEID',
    'Upcoming & overdue treatments': 'Komende en agterstallige behandelings',
    'Hide': 'Versteek',
    'LEARN FROM LOSSES': 'LEER UIT VERLIESE',
    'Losses by genus': 'Verliese per genus',
    'Pots grown': 'Potte gekweek',
    'Lost': 'Verloor',
    'Loss rate': 'Verlieskoers',
    'Main cause': 'Hoofoorsaak',
    '“Pots grown” counts every pot you have recorded in the genus, including those now lost. Wishlist entries are not counted.': '“Potte gekweek” tel elke pot wat jy in die genus aangeteken het, ook dié wat nou verloor is. Wenslysinskrywings word nie getel nie.',

    // ---- growing guide ----
    'CULTIVATION REFERENCE': 'KWEEKGIDS',
    'Growing medium & watering guide': 'Gids vir grondmengsel en natmaak',
    'Tap to read / collapse': 'Tik om te lees / toe te maak',
    'Drainage': 'Dreinering',
    'comes first': 'kom eerste',
    'Soak, then dry': 'Deurweek, dan droog',
    'water well, then wait until the mix is dry': 'gee goed water en wag dan tot die mengsel droog is',
    '50–70% grit': '50–70% gruis',
    'for most succulents and cacti': 'vir die meeste vetplante en kaktusse',
    '70–90% grit': '70–90% gruis',
    'for living stones, mesembs and rot-prone cacti': 'vir klipplante, vygies en kaktusse wat maklik vrot',
    'Coarse sand': 'Growwe sand',
    'Pool-filter or coarse river sand keeps the mix open. Avoid fine building sand: it packs hard and stays wet.': 'Swembadfiltersand of growwe riviersand hou die mengsel oop. Vermy fyn bousand: dit pak hard en bly nat.',
    'Gravel or crushed stone': 'Gruis of fyngemaakte klip',
    "3–6 mm crushed granite or sandstone gives sharp drainage and weight, so tall cacti don't fall over.": '3–6 mm fyngemaakte graniet of sandsteen gee skerp dreinering en gewig, sodat hoë kaktusse nie omval nie.',
    'Pumice or perlite': 'Puimsteen of perliet',
    'Light and airy; holds a little water and lets roots breathe.': "Lig en luggerig; hou 'n bietjie water en laat wortels asemhaal.",
    'Compost or coir': 'Kompos of kokosvesel',
    'Sifted, well-rotted compost or coir for some water and nutrients. Use more for aloes and crassulas, very little for living stones and rot-prone cacti.': "Gesifte, goed verrotte kompos of kokosvesel vir 'n bietjie water en voedingstowwe. Gebruik meer vir aalwyne en crassulas, baie min vir klipplante en kaktusse wat maklik vrot.",
    'Leeuwrivier Farm nr 240, Tulbagh': 'Plaas Leeuwrivier nr 240, Tulbagh',
    'Phone:': 'Foon:',
    'Bone meal': 'Beenmeel',
    'A light handful per wheelbarrow batch for slow-release phosphorus and calcium.': "'n Klein handvol per kruiwa vir stadig-vrystellende fosfor en kalsium.",
    'Low-nitrogen fertiliser': 'Kunsmis met min stikstof',
    'Feed lightly in the growing season only. Too much nitrogen gives soft, pale growth that rots and attracts mealybug.': 'Bemes liggies en net in die groeiseisoen. Te veel stikstof gee sagte, bleek groei wat vrot en witluis lok.',
    'A good starting mix': "'n Goeie basiese mengsel",
    'One part compost or coir, one part pumice or perlite, and two parts coarse sand and gravel. Add more grit for living stones, mesembs and rot-prone cacti, and more compost for aloes, gasterias and leafy crassulas. Use clay pots in humid places and plastic pots in hot, dry places.': "Een deel kompos of kokosvesel, een deel puimsteen of perliet, en twee dele growwe sand en gruis. Voeg meer gruis by vir klipplante, vygies en kaktusse wat maklik vrot, en meer kompos vir aalwyne, gasterias en blaarryke crassulas. Gebruik kleipotte in vogtige plekke en plastiekpotte in warm, droë plekke.",
    'Cacti': 'Kaktusse',
    'Full sun or very bright light. Water regularly in warm weather, keep completely dry in winter. Buds form after a cool, dry rest.': "Vol son of baie helder lig. Gee gereeld water in warm weer en hou heeltemal droog in die winter. Knoppe vorm ná 'n koel, droë rusperiode.",
    'Aloes, gasterias & haworthias': 'Aalwyne, gasterias en haworthias',
    'Aloes like sun. Gasterias and haworthias prefer bright shade and turn red or brown in hot sun. Water mainly in spring and autumn.': 'Aalwyne hou van son. Gasterias en haworthias verkies helder skaduwee en word rooi of bruin in warm son. Gee veral in die lente en herfs water.',
    'Living stones & mesembs': 'Klipplante en vygies',
    'Crassulas, cotyledons & echeverias': 'Crassulas, plakkies en echeverias',
    'Water the soil, not the rosette. Check under leaves and at the stem base for mealybug.': 'Gee die grond water, nie die roset nie. Kyk onder blare en by die stamvoet vir witluis.',
    'Euphorbias': 'Melkbosse (euphorbias)',
    'The milky sap is poisonous and burns skin and eyes: wear gloves and eye protection, and rinse cuttings before they callus.': 'Die melksap is giftig en brand vel en oë: dra handskoene en oogbeskerming, en spoel steggies af voordat hulle laat toegroei.',
    'Caudiciforms & bulbs': 'Kaudeksplante en bolle',
    'Keep almost dry while leafless. Start watering lightly only when new leaves appear.': 'Hou byna droog terwyl die plant blaarloos is. Begin eers liggies water gee wanneer nuwe blare verskyn.',

    // ---- collection list ----
    'YOUR COLLECTION': 'JOU VERSAMELING',
    'View': 'Aansig',
    'Cards': 'Kaarte',
    'List': 'Lys',
    'Expand all': 'Maak almal oop',
    'Collapse all': 'Maak almal toe',
    'Edit': 'Wysig',
    '🌸 Flowering today': '🌸 Blom vandag',
    'Flowering today': 'Blom vandag',
    '＋ To collection': '＋ Na versameling',
    '＋ Collect': '＋ Versamel',
    'Toggle favourite': 'Gunsteling aan/af',
    'In collection': 'In versameling',
    'Rooting': 'Skiet wortel',
    'Summer grower': 'Somergroeier',
    'Winter grower': 'Wintergroeier',
    'Opportunistic': 'Opportunisties',
    '⚠ Invasive (NEMBA)': '⚠ Indringer (NEMBA)',
    'Declared invasive in South Africa (NEMBA)': "Verklaarde indringer in Suid-Afrika (NEMBA)",
    '🏷 Reprint label': '🏷 Druk etiket weer',
    '🏷 Needs label': '🏷 Het etiket nodig',
    '🔒 Sensitive': '🔒 Sensitief',
    '✝ Cause not recorded': '✝ Oorsaak nie aangeteken nie',
    'No plants match your current search and filters.': 'Geen plante pas by jou huidige soektog en filters nie.',
    'Deleted plant': 'Geskrapte plant',
    'Whole collection': 'Hele versameling',
    'Follow-up treatment': 'Opvolgbehandeling',
    'No product listed': 'Geen produk gelys nie',
    'No product specified': 'Geen produk gespesifiseer nie',
    'Overdue': 'Agterstallig',
    'Due': 'Nodig',
    'Mark done': 'Merk as gedoen',
    'Undo': 'Ontdoen',

    // ---- backup & sharing ----
    'KEEP YOUR RECORDS SAFE': 'HOU JOU REKORDS VEILIG',
    'Backup & sharing': 'Rugsteun en deel',
    'Backup & restore': 'Rugsteun en herstel',
    'No backup made yet.': 'Nog geen rugsteun gemaak nie.',
    '⚠ No backup made yet.': '⚠ Nog geen rugsteun gemaak nie.',
    '💾 Back up now': '💾 Maak nou rugsteun',
    '↺ Restore from a backup': "↺ Herstel uit 'n rugsteun",
    'How do I get my backup onto my PC?': 'Hoe kry ek my rugsteun op my rekenaar?',
    'Download a plant table for Excel (.csv)': "Laai 'n planttabel vir Excel af (.csv)",
    'Stored on this device': 'Op hierdie toestel gestoor',
    'Share a plant list': "Deel 'n plantlys",
    'Only plants in my collection (skip wishlist and losses)': 'Net plante in my versameling (sonder wenslys en verliese)',
    'Export plant list (Word)': 'Voer plantlys uit (Word)',
    'Plant ID codes & labels': 'Plant-ID-kodes en etikette',
    'Assign missing codes': 'Ken ontbrekende kodes toe',
    '🏷 Print labels…': '🏷 Druk etikette…',
    'Codes are issued when a plant joins your collection.': "Kodes word uitgereik wanneer 'n plant by jou versameling kom.",
    'My treatment products': 'My behandelingsprodukte',
    'Keep a list of the products you actually use. They are suggested when you log a treatment, and the app reminds you when the same product has been used three times in a row.': "Hou 'n lys van die produkte wat jy werklik gebruik. Hulle word voorgestel wanneer jy 'n behandeling aanteken, en die toep herinner jou wanneer dieselfde produk drie keer agtereenvolgens gebruik is.",
    'Manage my products': 'Bestuur my produkte',
    'Import plant data': 'Voer plantdata in',
    'Load a JSON or CSV file, including a Stapeliad Collector backup. Matching IDs or plant codes update existing entries; blank cells never overwrite your data.': "Laai 'n JSON- of CSV-lêer, ook 'n Stapeliad Collector-rugsteun. Ooreenstemmende ID's of plantkodes dateer bestaande inskrywings op; leë selle oorskryf nooit jou data nie.",
    'Import blank checklist records as': 'Voer leë lysinskrywings in as',
    'Wishlist / Reference': 'Wenslys / Verwysing',
    'Choose data file': 'Kies datalêer',
    'Load sample': 'Laai voorbeeld',
    'Taxonomy cleanup': 'Taksonomie opruim',
    'Check & clean taxonomy': 'Kontroleer en ruim taksonomie op',
    'Settings': 'Instellings',
    'Show advanced features': 'Wys gevorderde funksies',
    'Plant ID labels & QR codes, legal and CITES fields, accepted names, growth-season filter, treatment product list, losses by genus, import and taxonomy tools.': 'Plant-ID-etikette en QR-kodes, wetlike en CITES-velde, aanvaarde name, groeiseisoenfilter, produklys vir behandelings, verliese per genus, invoer- en taksonomie-gereedskap.',
    '© 2026 Henry van der Schyff. All rights reserved.': '© 2026 Henry van der Schyff. Alle regte voorbehou.',
    'The built-in plant list is a starter checklist. CITES and invasive-species warnings are reminders only; always check the current lists.': "Die ingeboude plantlys is 'n beginlys. CITES- en indringerwaarskuwings is net herinnerings; kontroleer altyd die huidige lyste.",

    // ---- plant dialog ----
    'PLANT RECORD': 'PLANTREKORD',
    'Close': 'Maak toe',
    'Plant': 'Plant',
    'Photos & flowers': 'Foto’s en blomme',
    'Pests & treatments': 'Plae en behandelings',
    'PLANT ID CODE': 'PLANT-ID-KODE',
    '🏷 Print label': '🏷 Druk etiket',
    'Issue new code': 'Reik nuwe kode uit',
    'A permanent code is assigned when you save.': "'n Permanente kode word toegeken wanneer jy stoor.",
    "Wishlist entries don't get codes. A code is issued when the plant joins your collection.": "Wenslysinskrywings kry nie kodes nie. 'n Kode word uitgereik wanneer die plant by jou versameling kom.",
    'Label not printed yet.': 'Etiket nog nie gedruk nie.',
    '⚠ Name changed since the label was printed — reprint the label.': '⚠ Die naam het verander sedert die etiket gedruk is — druk die etiket weer.',
    'Status': 'Status',
    'In my collection': 'In my versameling',
    'Wishlist (I don’t have it yet)': 'Wenslys (ek het dit nog nie)',
    'Lost (the plant died)': 'Verloor (die plant het doodgegaan)',
    'CHOOSE YOUR PLANT FROM THE LIST': 'KIES JOU PLANT UIT DIE LYS',
    'Genus *': 'Genus *',
    'Type the genus': 'Tik die genus',
    'Species *': 'Spesie *',
    '— choose genus —': '— kies genus —',
    '— choose species —': '— kies spesie —',
    '— choose a genus first —': '— kies eers ’n genus —',
    'Other genus (type it)…': 'Ander genus (tik dit)…',
    'Not in the list — type the name…': 'Nie in die lys nie — tik die naam…',
    'Plant name *': 'Plantnaam *',
    '— filled in for you; edit only if needed': '— vir jou ingevul; wysig net as nodig',
    'Choose a genus and species above, or type the name': "Kies 'n genus en spesie hierbo, of tik die naam",
    'New name — not in your checklist. Check the spelling against a reference before printing a label.': "Nuwe naam — nie in jou lys nie. Kontroleer die spelling in 'n naslaanbron voordat jy 'n etiket druk.",
    'Date lost': 'Datum verloor',
    'Cause of loss': 'Oorsaak van verlies',
    'Not recorded': 'Nie aangeteken nie',
    'Stem / black rot': 'Stam- / swartvrot',
    'Root rot': 'Wortelvrot',
    'Mealybug': 'Witluis',
    'Root mealybug': 'Wortelwitluis',
    'Other pest (scale, mites…)': 'Ander plaag (dopluis, myte…)',
    'Other pest': 'Ander plaag',
    'Cold / frost': 'Koue / ryp',
    'Heat / sunburn': 'Hitte / sonbrand',
    'Overwatering': 'Te veel water',
    'Drought / desiccation': 'Droogte / uitdroging',
    'Graft failure': 'Ent het misluk',
    'Hail damage': 'Haelskade',
    'Theft / animal damage': 'Diefstal / diereskade',
    'Unknown': 'Onbekend',
    'What happened? (helps you learn)': 'Wat het gebeur? (help jou leer)',
    'e.g. Soft black base after cold wet week in June': "bv. Sagte swart voet ná 'n koue, nat week in Junie",
    'Date you got it': 'Datum gekry',
    'Where did you get it?': 'Waar het jy dit gekry?',
    'Nursery, friend, plant fair…': 'Kwekery, vriend, plantmark…',
    'Own propagation': 'Eie vermeerdering',
    'Notes': 'Notas',
    'Anything you want to remember: potting mix, watering, how it is growing…': 'Enigiets wat jy wil onthou: grondmengsel, natmaak, hoe dit groei…',
    'More details': 'Meer besonderhede',
    '(optional)': '(opsioneel)',
    'Propagation type': 'Vermeerderingsmetode',
    'Unspecified': 'Nie gespesifiseer nie',
    'Rooted cutting': 'Gewortelde steggie',
    'Seed-grown': 'Uit saad gekweek',
    'Grafted': 'Geënt',
    'Division': 'Verdeling',
    'Growth / dormancy season': 'Groei- / russeisoen',
    'Summer grower (winter rest)': 'Somergroeier (rus in winter)',
    'Winter grower (summer rest)': 'Wintergroeier (rus in somer)',
    'Flowering season': 'Blomtyd',
    'e.g. Late summer to autumn': 'bv. Laatsomer tot herfs',
    'Where it grows in the wild (locality)': 'Waar dit in die natuur groei (lokaliteit)',
    'How many plants of this one?': 'Hoeveel plante van hierdie een?',
    'Colour variation / form': 'Kleurvariasie / vorm',
    'e.g. yellow form, dark maroon, heavily spotted': 'bv. geel vorm, donker maroen, swaar gespikkel',
    'Some stapeliads differ in colour or markings depending on where they come from.': 'Sommige stapeliads verskil in kleur of merke na gelang van waar hulle vandaan kom.',
    'Exact place or GPS': 'Presiese plek of GPS',
    'e.g. -32.35, 22.58 or the farm name': 'bv. -32.35, 22.58 of die plaas se naam',
    '📍 Use where I am': '📍 Gebruik waar ek is',
    'Hide the exact place (rare or endangered plant)': 'Versteek die presiese plek (skaars of bedreigde plant)',
    'The GPS or place is blurred on screen and left out of the Excel table and shared lists. Your own backup keeps it.': 'Die GPS of plek word op die skerm vervaag en uit die Excel-tabel en gedeelde lyste weggelaat. Jou eie rugsteun hou dit.',
    'Location added.': 'Ligging bygevoeg.',
    'Could not get your location. Check that location is switched on and allowed for this app.': 'Kon nie jou ligging kry nie. Kyk dat ligging aangeskakel is en vir hierdie toep toegelaat word.',
    '🔒 Place hidden': '🔒 Plek versteek',
    'Where it grows in the wild (country or province)': 'Waar dit in die natuur groei (land of provinsie)',
    '— not sure / not recorded —': '— weet nie / nie aangeteken nie —',
    '— South Africa (province) —': '— Suid-Afrika (provinsie) —',
    '— Other countries —': '— Ander lande —',
    'Cultivated origin (not from the wild)': 'Gekweekte oorsprong (nie uit die natuur nie)',
    'Cultivated origin': 'Gekweekte oorsprong',
    'Eastern Cape': 'Oos-Kaap',
    'Free State': 'Vrystaat',
    'North West': 'Noordwes',
    'Northern Cape': 'Noord-Kaap',
    'Western Cape': 'Wes-Kaap',
    'Namibia': 'Namibië',
    'Mozambique': 'Mosambiek',
    'Zambia': 'Zambië',
    'Tanzania': 'Tanzanië',
    'Kenya': 'Kenia',
    'Ethiopia': 'Ethiopië',
    'Somalia': 'Somalië',
    'Madagascar': 'Madagaskar',
    'Yemen': 'Jemen',
    'Saudi Arabia': 'Saoedi-Arabië',
    'Provenance, elevation, substrate notes…': 'Herkoms, hoogte bo seespieël, grondtipe…',
    'Family': 'Familie',
    'Filled in from the genus': 'Uit die genus ingevul',
    'Accepted name / synonym': 'Aanvaarde naam / sinoniem',
    'e.g. Haworthiopsis attenuata': 'bv. Haworthiopsis attenuata',
    'LEGAL & CONSERVATION': 'WETLIK EN BEWARING',
    'Source / legality': 'Bron / wettigheid',
    'Nursery-propagated (legal trade)': 'Kwekery-vermeerder (wettige handel)',
    'Wild-collected under permit': 'Met permit in die veld versamel',
    'Collector exchange with paperwork': 'Ruil met versamelaar, met dokumente',
    'Unknown / no paperwork': 'Onbekend / geen dokumente',
    'Permit number(s)': 'Permitnommer(s)',
    'Provincial / CITES permit no.': 'Provinsiale / CITES-permitnr.',
    'CITES listing': 'CITES-lys',
    'Not CITES-listed': 'Nie op CITES gelys nie',
    'Appendix II': 'Bylae II',
    'Appendix I': 'Bylae I',
    'Sensitive locality': 'Sensitiewe lokaliteit',
    'Locality is withheld when you export a shareable list.': "Die lokaliteit word weggelaat wanneer jy 'n lys uitvoer om te deel.",
    'All cacti (except Pereskia) are listed on CITES Appendix II. Check the current CITES list.': 'Alle kaktusse (behalwe Pereskia) is op CITES Bylae II gelys. Kontroleer die huidige CITES-lys.',
    'Aloes (except Aloe vera) are listed on CITES Appendix II. Check the current CITES list.': 'Aalwyne (behalwe Aloe vera) is op CITES Bylae II gelys. Kontroleer die huidige CITES-lys.',
    'Succulent euphorbias are listed on CITES Appendix II (some nursery cultivars are exempt). Check the current CITES list.': 'Sukkulente melkbosse is op CITES Bylae II gelys (sommige kwekerykultivars is vrygestel). Kontroleer die huidige CITES-lys.',

    // ---- photos & flowering ----
    'Photo type (for camera & gallery)': 'Fototipe (vir kamera en galery)',
    'Flower': 'Blom',
    'Macro close-up (high resolution)': 'Makro-naby (hoë resolusie)',
    'Macro close-up': 'Makro-naby',
    'Whole plant': 'Hele plant',
    'Side view': 'Syaansig',
    'Label / tag': 'Etiket',
    'General': 'Algemeen',
    'Add photos': "Voeg foto's by",
    '📷 Take photo': "📷 Neem foto",
    '🔬 Macro photo': '🔬 Makrofoto',
    '🖼 From gallery': '🖼 Uit galery',
    'Photos are stored offline on this device. Macro close-ups are kept at higher resolution so spines, hairs and leaf windows stay sharp when you zoom in. Tap a photo to inspect it.': "Foto's word vanlyn op hierdie toestel gestoor. Makro-nabyfoto's word teen hoër resolusie gehou sodat dorings, hare en blaarvensters skerp bly wanneer jy inzoem. Tik op 'n foto om dit te bekyk.",
    '🔬 Macro photography tips': '🔬 Wenke vir makrofotografie',
    "Use your phone's macro mode (or a clip-on macro lens) and fill the frame with the flower, spines or leaf surface.": "Gebruik jou foon se makromodus (of 'n knip-aan makrolens) en vul die raam met die blom, dorings of blaaroppervlak.",
    'Tap the screen where you want it sharp, then hold still — rest the phone on the pot rim.': 'Tik op die skerm waar jy dit skerp wil hê en hou dan stil — laat die foon op die potrand rus.',
    'Use soft side-light (not direct sun or flash) to show spines, hairs, ribs and leaf windows.': 'Gebruik sagte lig van die kant (nie direkte son of flits nie) om dorings, hare, ribbes en blaarvensters te wys.',
    'For each plant take a whole-plant photo, a flower photo and a close-up. Photograph the same plant every year to record its growth.': "Neem vir elke plant 'n foto van die hele plant, 'n blomfoto en 'n nabyfoto. Fotografeer dieselfde plant elke jaar om sy groei aan te teken.",
    'Include the plant label in one photo so the photo can always be matched to the right pot.': "Sit die plantetiket in een foto sodat die foto altyd by die regte pot gepas kan word.",
    'No photos attached yet. Add a flower, macro close-up or whole-plant photo above.': "Nog geen foto's nie. Voeg hierbo 'n blom-, makro- of heelplantfoto by.",
    'FLOWERING LOG': 'BLOMREKORD',
    'Date': 'Datum',
    'Note': 'Nota',
    'e.g. 3 flowers open, bees visiting': 'bv. 3 blomme oop, bye kom kuier',
    '＋ Log flowering': '＋ Teken blom aan',
    'No date': 'Geen datum',
    'FLOWERING TODAY': 'BLOM VANDAG',
    'Log flowering': 'Teken blom aan',
    '📷 Flower': '📷 Blom',
    '🔬 Macro close-up': '🔬 Makro-naby',
    '📷 Whole plant': '📷 Hele plant',
    'Optional': 'Opsioneel',
    'Save flowering': 'Stoor blomrekord',

    // ---- treatments ----
    'PLANT HEALTH': 'PLANTGESONDHEID',
    'Pest & fungus treatments': 'Plaag- en swambehandelings',
    'Apply to': 'Pas toe op',
    'This plant only': 'Net hierdie plant',
    'All my plants in this genus': 'Al my plante in hierdie genus',
    'All my plants': 'Al my plante',
    'Type': 'Tipe',
    'Pest': 'Plaag',
    'Fungus': 'Swam',
    'Preventative': 'Voorkomend',
    'Pest / issue': 'Plaag / probleem',
    'e.g. Root mealybug, black rot': 'bv. Wortelwitluis, swartvrot',
    'Product used': 'Produk gebruik',
    'Type the product you use': 'Tik die produk wat jy gebruik',
    'Date treated': 'Datum behandel',
    'Repeat every': 'Herhaal elke',
    'Once only': 'Net een keer',
    '7 days': '7 dae', '10 days': '10 dae', '14 days': '14 dae', '21 days': '21 dae', '28 days': '28 dae',
    '6 weeks': '6 weke', '2 months': '2 maande', '3 months': '3 maande', '6 months': '6 maande',
    'Next due': 'Volgende keer',
    'Dose, severity, result…': 'Dosis, erns, resultaat…',
    'My products': 'My produkte',
    'Cancel edit': 'Kanselleer wysiging',
    '＋ Add treatment': '＋ Voeg behandeling by',
    'Save treatment': 'Stoor behandeling',
    'Delete': 'Skrap',
    '＋ Another pot': "＋ Nog 'n pot",
    'Save record': 'Stoor rekord',
    'New unsaved record: choose Genus or Whole collection, or save the plant first for pot-specific treatments.': 'Nuwe, ongestoorde rekord: kies Genus of Hele versameling, of stoor eers die plant vir behandelings van net hierdie pot.',
    'No treatments recorded yet.': 'Nog geen behandelings aangeteken nie.',

    // ---- camera ----
    'CAMERA': 'KAMERA',
    'Take photo': 'Neem foto',
    'Close camera': 'Maak kamera toe',
    'Photo type': 'Fototipe',
    '🔬 Macro': '🔬 Makro',
    'Side': 'Sy',
    'Zoom': 'Zoem',
    'Focus': 'Fokus',
    'near': 'naby',
    'far': 'ver',
    '💡 Light': '💡 Lig',
    'Phone camera app': 'Foon se kameratoep',
    'Done': 'Klaar',
    '● Take photo': '● Neem foto',
    'Starting camera…': 'Kamera begin…',
    '🔬 Macro — close-up': '🔬 Makro — naby',

    // ---- labels & scanning ----
    'PLANT ID LABELS': 'PLANT-ID-ETIKETTE',
    'Print labels': 'Druk etikette',
    'Which plants': 'Watter plante',
    'New or outdated labels only': 'Net nuwe of verouderde etikette',
    'All pots in my collection': 'Alle potte in my versameling',
    'Plants currently shown in the list': 'Plante wat tans in die lys gewys word',
    'This plant': 'Hierdie plant',
    'Label size': 'Etiketgrootte',
    'Pot stake 60 × 18 mm': 'Potsteker 60 × 18 mm',
    'Sticker 50 × 30 mm': 'Plakker 50 × 30 mm',
    'Large 70 × 40 mm': 'Groot 70 × 40 mm',
    'Include QR code': 'Sluit QR-kode in',
    'Use waterproof label stock or laminate. Labels are marked as printed so you can see which pots still need one.': "Gebruik waterdigte etiketpapier of lamineer. Etikette word as gedruk gemerk sodat jy kan sien watter potte nog een nodig het.",
    '🖨 Print': '🖨 Druk',
    'No labels to print for this selection.': 'Geen etikette om vir hierdie keuse te druk nie.',
    'FIND A PLANT': "VIND 'N PLANT",
    'Scan a plant label': "Skandeer 'n plantetiket",
    'Or type the plant code': 'Of tik die plantkode',
    'e.g. STA-GIG-0012': 'bv. STA-GIG-0012',
    'Open plant': 'Maak plant oop',
    'Point the camera at the QR code on the plant label…': 'Rig die kamera op die QR-kode op die plantetiket…',
    "This browser cannot read QR codes directly (for example Safari on iPhone). Point your phone's camera app at the label to read the code, then type it below.": "Hierdie blaaier kan nie self QR-kodes lees nie (byvoorbeeld Safari op iPhone). Rig jou foon se kameratoep op die etiket om die kode te lees, en tik dit dan hieronder.",

    // ---- products ----
    'TREATMENT PRODUCTS': 'BEHANDELINGSPRODUKTE',
    'Add the pesticides and fungicides you use. Always follow the product label.': 'Voeg die plaag- en swamdoders by wat jy gebruik. Volg altyd die produketiket.',
    'Product name': 'Produknaam',
    'e.g. the brand name on the bottle': 'bv. die handelsnaam op die bottel',
    'Dilution from the label, safety notes…': 'Verdunning volgens die etiket, veiligheidsnotas…',
    '＋ Add product': '＋ Voeg produk by',
    'Save product': 'Stoor produk',
    'No products yet. Add the ones you use below.': 'Nog geen produkte nie. Voeg dié wat jy gebruik hieronder by.',

    // ---- lightbox ----
    'Specimen photo': 'Plantfoto',
    'Specimen photograph': 'Plantfoto',
    '🔍 Zoom': '🔍 Zoem',
    'Close photo': 'Maak foto toe',
    'Full size specimen photograph': 'Plantfoto in volle grootte',

    // ---- messages ----
    'Advanced features are on.': 'Gevorderde funksies is aan.',
    'Simple mode: advanced features hidden. Nothing was deleted.': 'Eenvoudige modus: gevorderde funksies is versteek. Niks is geskrap nie.',
    'Application logged.': 'Toediening aangeteken.',
    'Backup made. Keep a copy on your PC — see “How do I get my backup onto my PC?”.': "Rugsteun gemaak. Hou 'n kopie op jou rekenaar — sien “Hoe kry ek my rugsteun op my rekenaar?”.",
    'Backup not sent. Tap Back up now again when you are ready.': 'Rugsteun nie gestuur nie. Tik weer op Maak nou rugsteun wanneer jy gereed is.',
    'Enter at least a pest/issue or treatment product.': "Vul ten minste 'n plaag/probleem of 'n produk in.",
    'Every pot in your collection already has a code.': "Elke pot in jou versameling het reeds 'n kode.",
    'No earlier-version data found on this device.': "Geen data van 'n vroeër weergawe op hierdie toestel gevind nie.",
    'No plants in the database to check.': 'Geen plante in die databasis om te kontroleer nie.',
    'No plants in your collection yet — nothing to export.': 'Nog geen plante in jou versameling nie — niks om uit te voer nie.',
    'No plants to export.': 'Geen plante om uit te voer nie.',
    'No treatments due in the next 7 days.': 'Geen behandelings in die volgende 7 dae nodig nie.',
    'Plant table saved for Excel. It has no photos — use Back up now for a full backup.': "Planttabel vir Excel gestoor. Dit het geen foto's nie — gebruik Maak nou rugsteun vir 'n volledige rugsteun.",
    'This browser is not allowing the app to store data, so changes last only until the page is closed.': 'Hierdie blaaier laat die toep nie toe om data te stoor nie, dus bly veranderinge net tot die blad toegemaak word.',
    'Treatment deleted.': 'Behandeling geskrap.',
    'Demo collection reset to the original sample data.': 'Demoversameling is na die oorspronklike voorbeelddata herstel.',
    'You have plants in your collection with no JSON backup exported yet.': 'Jy het plante in jou versameling, maar nog geen JSON-rugsteun gemaak nie.',
    'today': 'vandag',
    'yesterday': 'gister'
  };

  // Messages with names or numbers. $1, $2… are kept from the English message.
  const AF_PAT = [
    [/^Stapeliad Collector — (.+)$/, (m, n) => `Stapeliad-versamelaar — ${n}`],
    [/^Last backup: today \((.+)\)\.$/, 'Laaste rugsteun: vandag ($1).'],
    [/^Last backup: yesterday \((.+)\)\.$/, 'Laaste rugsteun: gister ($1).'],
    [/^Last backup: (\d+) days ago \((.+)\)\.$/, 'Laaste rugsteun: $1 dae gelede ($2).'],
    [/^(\d+) records · (\d+) photos · (\d+) treatments stored offline( · protected from automatic clearing)?$/,
      (m, a, b, c, d) => `${a} rekords · ${b} foto's · ${c} behandelings vanlyn gestoor${d ? ' · beskerm teen outomatiese uitvee' : ''}`],
    [/^(\d+) of (\d+) pots have codes · (\d+) labels? to print$/, '$1 van $2 potte het kodes · $3 etiket(te) om te druk'],
    [/^✓ In the checklist\.( This species is also on your wishlist\.)?$/, (m, b) => `✓ In die lys.${b ? ' Hierdie spesie is ook op jou wenslys.' : ''}`],
    [/^Questions about these terms\? Contact (.+)$/, 'Vrae oor hierdie bepalings? Kontak $1'],
    [/^— everything works\. Remove the demo label for a once-off (.+)\.$/, '— alles werk. Verwyder die demo-etiket vir eenmalig $1.'],
    [/^The demo copy works fully\. A once-off licence of (.+) removes the demo label from the app and your printouts, and shows “Licensed to” with your name\.$/, 'Die demo-kopie werk volledig. ’n Eenmalige lisensie van $1 verwyder die demo-etiket uit die toep en jou drukstukke, en wys “Gelisensieer aan” met jou naam.'],
    [/^Pay (.+) by EFT$/, 'Betaal $1 per EFT'],
    [/^✓ Unlocked\. Licensed to (.+)\. Thank you for your support!$/, '✓ Ontsluit. Gelisensieer aan $1. Dankie vir jou ondersteuning!'],
    [/^Unlocked — licensed to (.+)\. Thank you!$/, 'Ontsluit — gelisensieer aan $1. Dankie!'],
    [/^Licensed to (.+)$/, 'Gelisensieer aan $1'],
    [/^Edit: (.+)$/, 'Wysig: $1'],
    [/^Another pot of (.+)$/, "Nog 'n pot van $1"],
    [/^Photos: (.+)$/, "Foto's: $1"],
    [/^Photos: new plant$/, "Foto's: nuwe plant"],
    [/^Flowering: (.+)$/, 'Blom: $1'],
    [/^(\d+) photos$/, "$1 foto's"],
    [/^Due (.+)$/, 'Nodig $1'],
    [/^Genus: (.+)$/, 'Genus: $1'],
    [/^This plant only \((.*)\)$/, 'Net hierdie plant ($1)'],
    [/^✝ (.+)$/, (m, c) => `✝ ${AF[c] || c}`],
    [/^⚠ (\d+) due$/, '⚠ $1 nodig'],
    [/^Collection of (.+)\. Tap to change the name$/, 'Versameling van $1. Tik om die naam te verander'],
    [/^Saved (.+) with plant code (.+)\.$/, '$1 gestoor met plantkode $2.'],
    [/^Saved (.+) to your collection\.$/, '$1 in jou versameling gestoor.'],
    [/^Added (.+) to your collection as (.+)\.$/, '$1 by jou versameling gevoeg as $2.'],
    [/^Added (.+) to your collection\.$/, '$1 by jou versameling gevoeg.'],
    [/^Deleted (.+?)( and (\d+) pot treatments?)?\.$/, (m, n, x, k) => `${n}${x ? ` en ${k} potbehandeling(s)` : ''} geskrap.`],
    [/^Flowering logged for (.+?)( with (\d+) photos?)?\.$/, (m, n, x, k) => `Blom aangeteken vir ${n}${x ? ` met ${k} foto('s)` : ''}.`],
    [/^Application logged\. Next due (.+)\.$/, 'Toediening aangeteken. Volgende keer: $1.'],
    [/^Assigned (\d+) new plant codes? to pots that had none\.$/, '$1 nuwe plantkode(s) toegeken aan potte wat nie een gehad het nie.'],
    [/^Assigned (\d+) new plant codes?\.$/, '$1 nuwe plantkode(s) toegeken.'],
    [/^(\d+) labels? sent to the printer and marked as printed\.$/, '$1 etiket(te) na die drukker gestuur en as gedruk gemerk.'],
    [/^(\d+) labels? ready\. Shown at actual print size\.$/, '$1 etiket(te) gereed. Gewys in werklike drukgrootte.'],
    [/^Label printed (.+)\.$/, 'Etiket gedruk $1.'],
    [/^Imported (\d+) new records, updated (\d+), and loaded (\d+) treatments\.$/, '$1 nuwe rekords ingevoer, $2 opgedateer en $3 behandelings gelaai.'],
    [/^Backup restored from (.+)\. Plants were added or updated; nothing was deleted\.$/, 'Rugsteun herstel uit $1. Plante is bygevoeg of opgedateer; niks is geskrap nie.'],
    [/^Backup saved as (.+)\. Keep it somewhere safe, such as Documents › Stapeliad backups\.$/, 'Rugsteun gestoor as $1. Hou dit op ’n veilige plek, soos Dokumente › Stapeliad-rugsteun.'],
    [/^Could not restore that file: (.+)\. Choose a (.+) file \(Stapeliad Collector backups also work\)\.$/, 'Kon nie daardie lêer herstel nie: $1. Kies ’n $2-lêer (Stapeliad Collector-rugsteun werk ook).'],
    [/^Plant list exported as a Word document: (\d+) species in (\d+) genera \(names only\)\.$/, 'Plantlys as Word-dokument uitgevoer: $1 spesies in $2 genera (net name).'],
    [/^Cleaned: (\d+) names tidied, (\d+) synonym links, (\d+) empty duplicate stubs removed\.$/, 'Opgeruim: $1 name reggemaak, $2 sinoniemskakels, $3 leë duplikate verwyder.'],
    [/^New code (.+) issued\. Old code (.+) is retired — print a new label\.$/, 'Nuwe kode $1 uitgereik. Ou kode $2 is afgetree — druk ’n nuwe etiket.'],
    [/^Treatment saved\. “(.+)” was added to My products\.$/, 'Behandeling gestoor. “$1” is by My produkte gevoeg.'],
    [/^“(.+)” is already in My products\.$/, '“$1” is reeds in My produkte.'],
    [/^Removed (.+) from the library\.$/, '$1 uit die lys verwyder.'],
    [/^No plant found with code “(.+)”\.$/, 'Geen plant met kode “$1” gevind nie.'],
    [/^It has been over (\d+) days since your last JSON backup\.$/, 'Dit is meer as $1 dae sedert jou laaste JSON-rugsteun.'],
    [/^Could not take the photo: (.+)$/, 'Kon nie die foto neem nie: $1'],
    [/^Could not process image (.+): (.+)$/, 'Kon nie beeld $1 verwerk nie: $2'],
    [/^Camera scanning is not available \((.+)\)\. Type the plant code below instead\.$/, 'Kameraskandering is nie beskikbaar nie ($1). Tik eerder die plantkode hieronder.'],
    [/^Import failed: (.+)$/, 'Invoer het misluk: $1'],
    [/^Could not copy earlier data: (.+)$/, 'Kon nie vroeër data kopieer nie: $1'],
    [/^Copied (\d+) records and (\d+) treatments from the earlier version \((.+)\)\. The old data was left untouched\.$/, '$1 rekords en $2 behandelings uit die vroeër weergawe ($3) gekopieer. Die ou data is nie verander nie.'],
    [/^Showing treatments for this specimen, genus (.+), and whole collection\.$/, 'Wys behandelings vir hierdie plant, genus $1, en die hele versameling.'],
    [/^Code was issued as (.+)\. Keep it \(the number stays valid\) or issue a new code that matches the new name\.$/, 'Die kode is uitgereik as $1. Hou dit (die nommer bly geldig) of reik ’n nuwe kode uit wat by die nuwe naam pas.'],
    [/^Same product as your last treatment \((.+)\)\. Fine for a follow-up, but consider alternating next round\.$/, 'Dieselfde produk as jou laaste behandeling ($1). Goed vir ’n opvolg, maar oorweeg om volgende keer af te wissel.'],
    [/^(.+) is listed on CITES Appendix I\. Check the current CITES list\.$/, '$1 is op CITES Bylae I gelys. Kontroleer die huidige CITES-lys.'],
    [/^All (.+) species are listed on CITES Appendix (I|II)\. Check the current CITES list\.$/, 'Alle $1-spesies is op CITES Bylae $2 gelys. Kontroleer die huidige CITES-lys.'],
    [/^No exact match for$/, 'Geen presiese treffer vir'],
    [/^— showing (\d+) close spellings?\.$/, '— wys $1 naby spelling(s).'],
    [/^(\d+) match(es)? in other lists \(wishlist, losses…\)\.$/, '$1 treffer(s) in ander lyste (wenslys, verliese…).'],
    [/^Search all records$/, 'Soek in alle rekords'],
    [/^Showing plants that flowered in (\d+)\.$/, 'Wys plante wat in $1 geblom het.'],
    [/^Show all$/, 'Wys alles'],
    [/^(\d+) other genera with no losses\.$/, '$1 ander genera sonder verliese.'],
    [/^(.+) × (\d+)$/, (m, c, n) => `${AF[c] || c} × ${n}`],
    [/^(\d+) photos? added \((.+)\)\. Take another, switch type, or tap$/, (m, n, l) => `${n} foto('s) bygevoeg (${AF[l] || l}). Neem nog een, verander die tipe, of tik`]
  ];

  // Paragraphs with bold / italic words, by data-i18n key (static) or exact HTML (messages).
  const AF_HTML = {
    demo: '<strong>DEMO-WEERGAWE</strong> — dit is ’n voorbeeldversameling. Probeer enigiets: voeg plante by, neem foto’s, teken blomme aan, druk etikette. Niks hier raak ’n regte versameling nie.',
    homeIphone: '<strong>iPhone (Safari):</strong> tik op die Deel-knoppie <span aria-hidden="true">⎋</span> onder, en dan <em>Voeg by tuisskerm</em> (<em>Add to Home Screen</em>).',
    homeAndroid: '<strong>Android (Chrome):</strong> tik op die ⋮-kieslys regs bo, en dan <em>Voeg by tuisskerm</em> of <em>Installeer toep</em>.',
    guideIntro: 'Daar is nie een perfekte mengsel vir vetplante en kaktusse nie, maar elke goeie mengsel begin by <strong>dreinering</strong>. Die meeste plante gaan dood omdat water in koel weer om die wortels staan, nie omdat hulle te min water kry nie. Gee water wanneer die plant groei, hou dit droër wanneer dit rus, en pas die mengsel aan by jou klimaat, jou potte en die soort plant.',
    guideSeason: '<strong>Gee water volgens die groeiseisoen, nie volgens die kalender nie.</strong> Somergroeiers (die meeste kaktusse, aalwyne, melkbosse, echeverias en aasblomme) wil van lente tot herfs water hê en ’n droë winterrus. Wintergroeiers (<em>Conophytum</em>, baie vygies, <em>Tylecodon</em>, <em>Othonna</em>, sukkulente <em>Pelargonium</em> en baie bolle) groei van herfs tot lente en moet in die somer byna droog bly. Beskerm plante op die Hoëveld teen ryp en hael; hou somergroeiers in die Wes-Kaap uit die koue winterreën.',
    guideLithops: 'Baie skerp dreinering en sterk lig. Moenie <em>Lithops</em> water gee terwyl die ou blare opdroog nie; gee die meeste water wanneer hulle in die laatsomer en herfs blom. Die meeste <em>Conophytum</em> rus in die somer.',
    backupIntro: 'Jou plante word <strong>net op hierdie toestel</strong> gestoor — niks word aanlyn gehou nie. Maak gereeld ’n rugsteun en hou ’n kopie op jou rekenaar.',
    backupStep1: 'Tik op <strong>Maak nou rugsteun</strong>. Op die meeste fone gaan ’n deelkieslys oop: kies <em>E-pos</em>, <em>WhatsApp</em>, <em>Google Drive</em> of <em>OneDrive</em> en stuur dit vir jouself. As geen kieslys oopgaan nie, word die lêer in jou foon se <em>Downloads</em> gestoor.',
    backupStep2: 'Stoor die lêer op jou rekenaar (dit heet <code>stapeliad-collector-backup-…json</code>) in ’n vouer soos <em>Dokumente › Stapeliad-rugsteun</em>. Hou die laaste paar.',
    backupStep3: 'Om op ’n nuwe foon of jou rekenaar te herstel, maak die toep oop, tik op <strong>Herstel uit ’n rugsteun</strong> en kies die lêer. Herstel voeg plante by en dateer hulle op; dit skrap nooit iets nie.',
    shareIntro: '’n Word-dokument met <strong>net genus- en spesiename</strong>, gegroepeer volgens genus — vir ander versamelaars of ruillyste. Geen plantkodes, lokaliteite, notas, permitte of foto’s word ingesluit nie.',
    codesIntro: 'Elke pot in jou versameling kry ’n permanente kode soos <code>STA-GIG-0012</code>, saamgestel uit die genus- en spesienaam plus ’n unieke nommer. Druk etikette met die kode, naam en ’n QR-kode, en skandeer dan die etiket om daardie plant oop te maak.',
    taxIntro: 'Maak bekende tikfoute reg, verwyder dubbele spasies, koppel bekende sinonieme in <em>Aanvaarde naam</em>, en voeg leë duplikate saam. Jy kan dit ontdoen.',
    terms: "      <p class=\"terms-date\">Geldig vanaf: 29 November 2026</p>\n      <p>Hierdie bepalings geld vir die Vetplant- &amp; Kaktusversamelaar-toep (“die toep”). Deur die toep te gebruik, stem jy daartoe in. As jy nie instem nie, moet asseblief nie die toep gebruik nie.</p>\n      <h3>1. Wie besit die toep</h3>\n      <p>Die toep, sy ontwerp, teks, plantlys en kunswerk is © 2026 Henry van der Schyff. Jy mag die demo-kopie gratis vir jou eie plantversameling gebruik en die skakel met ander versamelaars deel. Jy mag nie die toep of sy plantlys kopieer, verkoop, onder ’n ander naam uitgee of as jou eie publiseer sonder skriftelike toestemming nie.</p>\n      <h3>2. Betaalde lisensie</h3>\n      <p>Die demo-kopie werk volledig maar wys ’n demo-etiket. ’n Eenmalige lisensiefooi, soos in die toep gewys, verwyder die etiket en wys “Gelisensieer aan” met jou naam. Jou ontsluitkode is persoonlik: jy mag dit op jou eie fone en rekenaars gebruik, maar jy mag dit nie deel of verkoop nie. ’n Kode wat gedeel is, kan in ’n toekomstige weergawe gekanselleer word. As jou kode nie werk nie, kontak die ontwikkelaar.</p>\n      <h3>2a. Jou data en privaatheid</h3>\n      <ul>\n        <li>Die toep het geen rekeninge nie en doen geen opsporing of advertensies nie. Jou plante, foto’s, notas en behandelings word <strong>net op jou eie toestel</strong> gestoor; dit word nie aan die ontwikkelaar of enigiemand anders gestuur nie.</li>\n        <li>Die kamera word net gebruik wanneer jy ’n plantfoto neem of ’n etiket skandeer. Foto’s bly op jou toestel.</li>\n        <li>Jou naam, as jy dit byvoeg, word net in die toep gewys en in lêers wat jy self kies om uit te voer.</li>\n        <li>Rugsteun, plantlyste en tabelle wat jy uitvoer of deel, is jou eie verantwoordelikheid. Gedeelde plantlyste laat kodes, lokaliteite, notas, permitte en foto’s weg, maar kyk wat jy stuur.</li>\n        <li>Omdat die ontwikkelaar geen persoonlike inligting van jou hou nie, kan die ontwikkelaar nie jou data sien, herwin of vir jou skrap nie. Jy beheer dit op jou toestel.</li>\n      </ul>\n      <h3>3. Hou jou eie rugsteun</h3>\n      <p>Data kan verlore gaan as jy jou blaaier skoonmaak, die toep verwyder, jou foon vervang of verloor, of as die toestel onklaar raak. Maak gereeld ’n rugsteun met <em>Maak nou rugsteun</em> en hou ’n kopie op ’n ander toestel. Die ontwikkelaar is nie verantwoordelik vir verlore rekords of foto’s nie.</p>\n      <h3>4. Plantinligting is net ’n riglyn</h3>\n      <p>Die plantlys, aanvaarde name, kweekgids en wenke is algemene inligting vir stokperdjiekwekers. Dit kan onvolledig of verouderd wees en is nie professionele tuinbou-, plantkundige of wetenskaplike advies nie. Kontroleer name en identifikasies in ’n huidige naslaanbron.</p>\n      <h3>5. Plaagdoders en behandelings</h3>\n      <p>Die behandelingsrekord is net ’n hulpmiddel om rekord te hou; die toep beveel geen produk aan nie. Lees en volg altyd die produketiket, gebruik net produkte wat in Suid-Afrika vir daardie gebruik geregistreer is, dra beskermende toerusting en hou chemikalieë weg van kinders en diere. Melkbossap is giftig: hanteer dit versigtig.</p>\n      <h3>6. Permitte, CITES en indringerplante</h3>\n      <p>Jy is self verantwoordelik om die wet na te kom oor die plante wat jy versamel, hou, vermeerder, verkoop, ruil of stuur, insluitend provinsiale natuurbewaringspermitte, CITES, en Suid-Afrika se Wet op Nasionale Omgewingsbestuur: Biodiversiteit (NEMBA) en sy lyste van uitheemse en indringerspesies. Die CITES- en indringerwaarskuwings in die toep is net herinnerings. Dit kan onvolledig of verouderd wees en is nie regsadvies nie. Moet nooit plante uit die natuur verwyder sonder die nodige permitte en die grondeienaar se toestemming nie.</p>\n      <h3>7. Geen waarborg</h3>\n      <p>Die toep word “soos dit is” verskaf, sonder enige waarborg dat dit foutloos, altyd beskikbaar of vir ’n bepaalde doel geskik sal wees. Dit kan verander of ophou werk, byvoorbeeld wanneer blaaiers verander.</p>\n      <h3>8. Beperking van aanspreeklikheid</h3>\n      <p>Sover die wet toelaat, is die ontwikkelaar nie aanspreeklik vir enige verlies of skade as gevolg van jou gebruik van die toep nie, insluitend verlore data, plantverliese, boetes of strawwe, of besluite wat jy op grond van inligting in die toep neem. Niks in hierdie bepalings beperk enige reg wat jy het wat nie deur die wet uitgesluit kan word nie.</p>\n      <h3>9. Inhoud van ander</h3>\n      <p>Name van verskaffers, produkte of plekke wat in die toep genoem word, is net vir inligting en is nie aanbevelings nie. Kontakbesonderhede kan verander.</p>\n      <h3>10. Veranderinge aan hierdie bepalings</h3>\n      <p>Hierdie bepalings kan in ’n nuwe weergawe van die toep opgedateer word. Die datum hierbo wys die huidige weergawe. As jy die toep ná ’n verandering bly gebruik, geld die opgedateerde bepalings.</p>\n      <h3>11. Toepaslike reg</h3>\n      <p>Hierdie bepalings word deur die wette van die Republiek van Suid-Afrika beheer.</p>\n",
    licStep2: '<strong>Stuur jou bewys van betaling</strong> en die naam wat jy op die lisensie wil hê<span id="licenceProofTo"></span>.',
    licStep3: '<strong>Jy sal ’n ontsluitskakel en -kode ontvang.</strong> Tik op die skakel op hierdie toestel, of plak die kode hieronder.',
    prodSaved: 'Nuwe produkte word in <em>My produkte</em> gestoor en volgende keer voorgestel.',
    treatNote: 'Behandelings word dadelik gestoor. Met <em>Herhaal elke</em> teken <em>Merk as gedoen</em> die toediening aan en beplan die volgende een. Volg altyd die produketiket.'
  };
  const AF_HTML_EXACT = {
    'No plants yet. Tap <strong>＋ Add plant</strong> to record your first succulent or cactus, or <strong>Restore from a backup</strong> at the bottom of the page.':
      'Nog geen plante nie. Tik op <strong>＋ Voeg plant by</strong> om jou eerste vetplant of kaktus aan te teken, of op <strong>Herstel uit ’n rugsteun</strong> onder aan die blad.',
    'No plants in your collection yet. Tap <strong>＋ Add plant</strong> to record your first one.':
      'Nog geen plante in jou versameling nie. Tik op <strong>＋ Voeg plant by</strong> om jou eerste een aan te teken.',
    'No flowering recorded yet. Use <strong>🌸 Flowering today</strong> on the plant card, or log a date below.':
      'Nog geen blomme aangeteken nie. Gebruik <strong>🌸 Blom vandag</strong> op die plantkaart, of teken hieronder ’n datum aan.',
    'Tap ● Take photo. Choose <strong>🔬 Macro</strong> for close-ups of flowers, spines or leaf patterns.':
      'Tik op ● Neem foto. Kies <strong>🔬 Makro</strong> vir nabyfoto’s van blomme, dorings of blaarpatrone.',
    "<strong>Macro mode:</strong> this browser can't control focus or zoom. Move back until the close-up is sharp — the photo is saved at high resolution so you can zoom in later. For the sharpest close-up, tap <strong>Phone camera app</strong> and use its own macro mode.":
      '<strong>Makromodus:</strong> hierdie blaaier kan nie fokus of zoem beheer nie. Beweeg terug tot die nabyfoto skerp is — die foto word teen hoë resolusie gestoor sodat jy later kan inzoem. Vir die skerpste nabyfoto, tik op <strong>Foon se kameratoep</strong> en gebruik sy eie makromodus.',
    '<strong>⚠ Declared invasive in South Africa.</strong> This plant is on the NEMBA Alien &amp; Invasive Species Lists. Most listed cacti and succulents are Category 1b: they may not be planted, propagated, sold or given away, and must be controlled. Some cultivars are exempt (for example spineless <em>Opuntia ficus-indica</em>). Check the current list before growing or trading it.':
      '<strong>⚠ Verklaarde indringer in Suid-Afrika.</strong> Hierdie plant is op die NEMBA-lyste van uitheemse en indringerspesies. Die meeste gelyste kaktusse en vetplante is Kategorie 1b: hulle mag nie geplant, vermeerder, verkoop of weggegee word nie, en moet beheer word. Sommige kultivars is vrygestel (byvoorbeeld doringlose <em>Opuntia ficus-indica</em>). Kontroleer die huidige lys voordat jy dit kweek of verhandel.'
  };
  const AF_HTML_PAT = [
    [/^Collection of <strong>(.+)<\/strong> (<span class="owner-pen" aria-hidden="true">✎<\/span>)$/, 'Versameling van <strong>$1</strong> $2'],
    [/^✓ In the checklist(.*?)\.( This species is also on your wishlist\.)?$/, (m, a, b) => `✓ In die lys${a}.${b ? ' Hierdie spesie is ook op jou wenslys.' : ''}`],
    [/^Not in your checklist\. Did you mean: (.+)$/, 'Nie in jou lys nie. Bedoel jy: $1'],
    [/^<strong>Macro mode:<\/strong> (.+)\. Hold the phone about 10 cm from the plant, slide <em>Focus<\/em> until the spines, hairs or leaf windows are sharp, then hold still and tap ● Take photo\. Saved at high resolution\.$/,
      '<strong>Makromodus:</strong> $1. Hou die foon sowat 10 cm van die plant af, skuif <em>Fokus</em> tot die dorings, hare of blaarvensters skerp is, hou dan stil en tik op ● Neem foto. Word teen hoë resolusie gestoor.'],
    [/^(\d+) photos? added \((.+)\)\. Take another, switch type, or tap <strong>Done<\/strong>\.$/, (m, n, l) => `${n} foto('s) bygevoeg (${AF[l] || l}). Neem nog een, verander die tipe, of tik op <strong>Klaar</strong>.`],
    [/^Could not start the camera \((.+)\)\. Tap <strong>Phone camera app<\/strong> to use your phone's own camera instead\.$/, 'Kon nie die kamera begin nie ($1). Tik op <strong>Foon se kameratoep</strong> om eerder jou foon se eie kamera te gebruik.'],
    [/^⚠ This would be the <strong>third treatment in a row<\/strong> with (.+) \(last used (.+) and (.+)\)\. Pests can become resistant — consider alternating with a product that works differently \(check the label for its chemical group\)\.$/,
      '⚠ Dit sou die <strong>derde behandeling agtereenvolgens</strong> met $1 wees (laas gebruik $2 en $3). Plae kan weerstand opbou — oorweeg om af te wissel met ’n produk wat anders werk (kyk op die etiket vir die chemiese groep).'],
    [/^No exact match for <strong>(.+)<\/strong> — showing (\d+) close spellings?\.$/, 'Geen presiese treffer vir <strong>$1</strong> nie — wys $2 naby spelling(s).']
  ];


  // ======== Stapeliad Collector additions ========
  Object.assign(AF, {
    // growing guide (stapeliads)
    '7–10 days': '7–10 dae',
    'in warm summer growth; mist/dry in dormancy': 'in warm somergroei; benewel of hou droog in die rustyd',
    'recommended for arid/winter-growing genera': 'aanbeveel vir genera uit droë gebiede en wintergroeiers',
    'Slightly acid': 'Effens suur',
    'pH preferred by most species': 'pH wat die meeste spesies verkies',
    'Vermiculite': 'Vermikuliet',
    'Loosens the soil and retains moisture (skip or reduce in humid climates).': 'Maak die grond los en hou vog (laat weg of gebruik minder in vogtige klimate).',
    'Perlite': 'Perliet',
    'Helps aeration and moderate water retention.': 'Help met belugting en hou matig water.',
    'Ground acid peat moss': 'Gemaalde suur veenmos',
    'Stapeliads generally prefer slightly acidic root zones.': 'Stapeliade verkies gewoonlik ’n effens suur wortelsone.',
    'Well-rotted stable sawdust': 'Goed verrotte stalsaagsels',
    'Rich in aged organic matter; ensure it is fully composted and not fresh.': 'Ryk aan ou organiese materiaal; maak seker dit is heeltemal gekomposteer en nie vars nie.',
    'Crushed sandstone': 'Fyngemaakte sandsteen',
    'Mimics rocky outcrops and granite/sandstone habitats, supplying trace minerals and sharp drainage.': 'Boots rotsagtige kranse en graniet- en sandsteenhabitatte na, en verskaf spoorminerale en skerp dreinering.',
    'Sterile silica sand': 'Steriele silikasand',
    'Coarse pool-filter grade keeps the substrate open and prevents compaction.': 'Growwe swembadfiltersand hou die mengsel oop en keer dat dit kompak word.',
    'Good garden compost': 'Goeie tuinkompos',
    'Adds nutrients. Lumbri in Tulbagh sells a good compost.': 'Voeg voedingstowwe by. Lumbri in Tulbagh verkoop goeie kompos.',
    'Lumbri Compost': 'Lumbri Kompos',
    'Ground bone meal': 'Gemaalde beenmeel',
    'A light handful per wheelbarrow batch (~N 4%, P 9.5%, Ca 20%, plus trace minerals).': '’n Klein handvol per kruiwa (~N 4%, P 9,5%, Ca 20%, plus spoorminerale).',
    'Low-nitrogen fertilizer': 'Kunsmis met min stikstof',
    'A small handful per large batch; avoid pushing soft, rot-prone growth.': '’n Klein handvol per groot mengsel; vermy sagte groei wat maklik vrot.',
    'Virikop (copper fungicide)': 'Virikop (koper-swamdoder)',
    'Use sparingly as a measured drench rather than dry-mixing freely in small pot batches to avoid copper buildup; wear gloves and a dust mask.': 'Gebruik spaarsamig as ’n afgemete benatting eerder as om dit droog in klein potmengsels in te meng, om koperopbou te vermy; dra handskoene en ’n stofmasker.',
    'How much of each?': 'Hoeveel van elk?',
    'Take one equal measure of ingredients 1 to 7 (adjusting organics downward for sensitive arid species). Add a small handful of bone meal and general fertilizer per wheelbarrow batch, and apply copper fungicide strictly according to label dilution.': 'Neem een gelyke maat van bestanddele 1 tot 7 (gebruik minder organiese stowwe vir sensitiewe spesies uit droë gebiede). Voeg ’n klein handvol beenmeel en algemene kunsmis per kruiwa by, en gebruik koper-swamdoder streng volgens die verdunning op die etiket.',

    // resources
    'Resources': 'Hulpbronne',
    'Websites and books for stapeliad collectors.': 'Webwerwe en boeke vir stapeliad-versamelaars.',
    'Show resources': 'Wys hulpbronne',
    'Hide resources': 'Steek hulpbronne weg',
    'Website': 'Webwerf',
    'Book': 'Boek',
    'Open website': 'Maak webwerf oop',
    'More about this book': 'Meer oor hierdie boek',
    'Where to buy:': 'Waar om te koop:',
    'Links open outside websites (needs internet). Availability and prices change.': 'Skakels maak eksterne webwerwe oop (internet nodig). Beskikbaarheid en pryse verander.',
    'Antiquarian Auctions (South Africa) ↗': 'Antiquarian Auctions (Suid-Afrika) ↗',
    'NHBS (UK) ↗': 'NHBS (VK) ↗',
    'Uhlig Kakteen (Germany) ↗': 'Uhlig Kakteen (Duitsland) ↗',

    // licence
    'once-off · no subscription': 'eenmalig · geen intekening',
    'Removes the demo label from the app, your printed pot labels and the Word plant list.': 'Verwyder die demo-etiket uit die toep, jou gedrukte potetikette en die Word-plantlys.',
    'Shows “Licensed to” with your name in the app and on your plant list.': 'Wys “Gelisensieer aan” met jou naam in die toep en op jou plantlys.',
    'Use it on your own phone, tablet and PC.': 'Gebruik dit op jou eie foon, tablet en rekenaar.',
    'Your plants are not touched: everything you recorded stays.': 'Jou plante word nie geraak nie: alles wat jy aangeteken het, bly.',
    'Send your proof of payment': 'Stuur jou bewys van betaling',
    'You will receive an unlock link and code.': 'Jy sal ’n ontsluitskakel en -kode ontvang.',
    'Tap the link on this device, or paste the code below. It is fine if the code is split over several lines.': 'Tik op die skakel op hierdie toestel, of plak die kode hieronder. Dit maak nie saak as die kode oor ’n paar reëls verdeel is nie.',
    'To use your licence on another phone or PC, open your unlock link on that device, or paste the same unlock code there.': 'Om jou lisensie op ’n ander foon of rekenaar te gebruik, maak jou ontsluitskakel op daardie toestel oop, of plak dieselfde ontsluitkode daar.',
    'The sample plants are still here. Remove them now? Your own plants are not touched.': 'Die voorbeeldplante is nog hier. Verwyder hulle nou? Jou eie plante word nie geraak nie.',
    'Remove sample plants': 'Verwyder voorbeeldplante',
    'Keep them for now': 'Hou hulle vir eers',
    'Amount': 'Bedrag',
    'SWIFT/BIC (international)': 'SWIFT/BIC (internasionaal)',
    'Thank you!': 'Dankie!',
    'The demo label is gone from the app, your pot labels and your plant list. Your plants are not touched. Thank you for your support!': 'Die demo-etiket is weg uit die toep, jou potetikette en jou plantlys. Jou plante word nie geraak nie. Dankie vir jou ondersteuning!',
    'This copy of Stapeliad Collector is fully licensed.': 'Hierdie kopie van Stapeliad-versamelaar is volledig gelisensieer.',
    'Demo copy': 'Demo-kopie',
    'Full licence': 'Volle lisensie',
    'Licence': 'Lisensie',
    'Terms & conditions': 'Bepalings en voorwaardes',

    // photos & camera (corona)
    'Corona macro (high resolution)': 'Korona-makro (hoë resolusie)',
    'Corona macro': 'Korona-makro',
    'Flower face': 'Blomvoorkant',
    'Side / tube': 'Sy / buis',
    'Stem / habit': 'Stam / groeiwyse',
    'Stem': 'Stam',
    'Flower': 'Blom',
    '📷 Flower face': '📷 Blomvoorkant',
    '📷 Side / tube': '📷 Sy / buis',
    '🔬 Corona macro': '🔬 Korona-makro',
    '🔬 Macro photography tips for corona detail': '🔬 Wenke vir makrofoto’s van die korona',
    '🔬 Macro — corona close-up': '🔬 Makro — korona van naby',
    "Use your phone's macro mode (or a clip-on macro lens) and fill the frame with the corona.": 'Gebruik jou foon se makromodus (of ’n knip-aan makrolens) en vul die raam met die korona.',
    'Tap the screen on the corona to focus, then hold still — rest the phone on the pot rim.': 'Tik op die skerm op die korona om te fokus en hou dan stil — laat die foon op die potrand rus.',
    'Use soft side-light (not direct sun or flash) to show the shape of the lobes and papillae.': 'Gebruik sagte lig van die kant (nie direkte son of flits nie) om die vorm van die lobbe en papille te wys.',
    'Take three shots: flower face, corona macro, and side view of the tube. These are what identification keys compare.': 'Neem drie foto’s: blomvoorkant, korona-makro en ’n syaansig van die buis. Dit is wat identifikasiesleutels vergelyk.',
    'Photos are stored offline on this device. Corona macro photos are kept at higher resolution so the corona and hairs stay sharp when you zoom in. Tap a photo to inspect it.': 'Foto’s word vanlyn op hierdie toestel gestoor. Korona-makrofoto’s word teen hoër resolusie gehou sodat die korona en hare skerp bly wanneer jy inzoem. Tik op ’n foto om dit te bekyk.',
    'No photos attached yet. Add a flower face, corona macro or stem photo above.': 'Nog geen foto’s nie. Voeg hierbo ’n foto van die blomvoorkant, korona-makro of stam by.',
    'No photo yet — tap a button below to open the camera, or save without a photo.': 'Nog geen foto nie — tik op ’n knoppie hieronder om die kamera oop te maak, of stoor sonder ’n foto.',
    'e.g. 3 buds open, strong scent, flies visiting': 'bv. 3 knoppe oop, sterk reuk, vlieë kom kuier',
    'e.g. Synonym of Orbea sprengeri': 'bv. Sinoniem van Orbea sprengeri',
    'Remove photo': 'Verwyder foto',

    // other
    'This specimen': 'Hierdie plant',
    'No treatments recorded for this specimen or genus yet.': 'Nog geen behandelings vir hierdie plant of genus aangeteken nie.',
    'All Hoodia species are listed on CITES Appendix II.': 'Alle Hoodia-spesies is op CITES Bylae II gelys.',
    'Start your stapeliad record in three steps': 'Begin jou stapeliadrekord in drie stappe',
    'Found plant records from an earlier version (v1.1 / v1.2) on this device.': 'Plantrekords van ’n vroeër weergawe (v1.1 / v1.2) is op hierdie toestel gevind.',
    'Copy my data into v1.6': 'Kopieer my data na v1.6',
    'Load a v1.0, v1.1 or v1.2 JSON or CSV file. Matching IDs, plant codes or SI numbers update existing entries; blank cells never overwrite your data.': 'Laai ’n JSON- of CSV-lêer van v1.0, v1.1 of v1.2. Ooreenstemmende ID’s, plantkodes of SI-nommers dateer bestaande inskrywings op; leë selle oorskryf nooit jou data nie.',
    'Stapeliad Collector — illustrative cover artwork of stapeliad flowers (not a scientific photograph)': 'Stapeliad-versamelaar — illustrasie van stapeliadblomme vir die voorblad (nie ’n wetenskaplike foto nie)'
  });

  AF_PAT.unshift(
    [/^Licensed to (.+)\. Thank you for your support\.$/, 'Gelisensieer aan $1. Dankie vir jou ondersteuning.'],
    [/^Everything works\. A once-off (.+) licence removes the demo label and shows your name as the licence holder\.$/, 'Alles werk. ’n Eenmalige lisensie van $1 verwyder die demo-etiket en wys jou naam as die lisensiehouer.'],
    [/^Send it to (.+) \((.+)\), together with the name you want on your licence\.$/, 'Stuur dit aan $1 ($2), saam met die naam wat jy op jou lisensie wil hê.'],
    [/^Send it to (.+), together with the name you want on your licence\.$/, 'Stuur dit aan $1, saam met die naam wat jy op jou lisensie wil hê.'],
    [/^Removed (\d+) sample plants\. Your own plants are kept\.$/, '$1 voorbeeldplante verwyder. Jou eie plante is behou.'],
    [/^(\d+) records?$/, (m, n) => `${n} ${n === '1' ? 'rekord' : 'rekords'}`],
    [/^(.+) · every (\d+) days$/, '$1 · elke $2 dae'],
    [/^Questions about these terms\? Contact (.+)$/, 'Vrae oor hierdie bepalings? Kontak $1']
  );

  Object.assign(AF_HTML_EXACT, {
    'No plants yet. Tap <strong>＋ Add plant</strong> to record your first stapeliad, or <strong>Restore from a backup</strong> at the bottom of the page.':
      'Nog geen plante nie. Tik op <strong>＋ Voeg plant by</strong> om jou eerste stapeliad aan te teken, of op <strong>Herstel uit ’n rugsteun</strong> onder aan die blad.',
    'Tap ● Take photo. Choose <strong>🔬 Macro</strong> for close-ups of the corona.':
      'Tik op ● Neem foto. Kies <strong>🔬 Makro</strong> vir nabyfoto’s van die korona.',
    "<strong>Macro mode:</strong> this browser can't control focus or zoom. Move back until the corona is sharp — the photo is saved at high resolution so you can zoom in later. For the sharpest close-up, tap <strong>Phone camera app</strong> and use its own macro mode.":
      '<strong>Makromodus:</strong> hierdie blaaier kan nie fokus of zoem beheer nie. Beweeg terug tot die korona skerp is — die foto word teen hoë resolusie gestoor sodat jy later kan inzoem. Vir die skerpste nabyfoto, tik op <strong>Foon se kameratoep</strong> en gebruik sy eie makromodus.'
  });
  AF_HTML_PAT.unshift(
    [/^<strong>Macro mode:<\/strong> (.+)\. Hold the phone about 10 cm from the corona, slide <em>Focus<\/em> until the hairs and papillae are sharp, then hold still and tap ● Take photo\. Saved at high resolution\.$/,
      (m, n) => `<strong>Makromodus:</strong> ${n.replace('closest focus', 'naaste fokus').replace('2× zoom', '2× zoem')}. Hou die foon sowat 10 cm van die korona af, skuif <em>Fokus</em> tot die hare en papille skerp is, hou dan stil en tik op ● Neem foto. Word teen hoë resolusie gestoor.`]
  );

  Object.assign(AF_HTML, {
    guideIntro: 'Daar is nie een perfekte grondmengsel nie, maar die basis van enige mengsel is <strong>dreinering</strong>. Stapeliade hou nie daarvan dat hul wortels lank nat staan nie — te veel water, eerder as swam alleen, is gewoonlik die oorsaak van wortelvrot. Pas jou verhouding minerale gruis aan by jou klimaat, pottipe (terracotta of plastiek), en of die takson ’n somer- of wintergroeier is.',
    guideWarn: '<strong>Versamelaarsnota oor die balans tussen minerale en organiese stowwe:</strong> Die tradisionele 10-deel-resep hieronder het baie organiese, waterhoudende bestanddele (vermikuliet, perliet, veenmos, saagsels, kompos) en pas by kleipotte wat vinnig uitdroog in warm, droë streke (bv. die Karoo of die Wes-Kaap in die somer). Vir vogtige kweekhuise, plastiekpotte of genera wat maklik vrot (<em>Pseudolithos</em>, <em>Hoodia</em>, <em>Larryleachia</em>, <em>Richtersveldia</em>, <em>Quaqua</em>, <em>Pectinaria</em>), verminder die organiese deel tot 10–30% en vul aan met growwe puimsteen, graniet of fyngemaakte sandsteen.',
    resNet: '<em>Stapeliads: Floral Wonders of Creation</em>. ’n Webwerf vir stapeliadkwekers wat deur vrywilligers bedryf word, met ’n forum, ’n soekbare SI-databasis, dokumente soos Darrel Plowes se taksonomiese kontrolelys, en artikels.',
    resBruyns: 'Peter V. Bruyns se tweedelige monografie (Umdaus Press, 2005). Uit druk; soek tweedehandse eksemplare.',
    resPilbeam: 'deur John Pilbeam: ’n galery van 714 foto’s wat al 59 genera dek.',
    termsNote: 'As jy ’n lisensie koop, stem jy in tot die <button type="button" class="linkbtn inline" data-open-terms>bepalings en voorwaardes</button>.',
    codesIntro: 'Elke pot in jou versameling kry ’n permanente kode soos <code>STA-GIG-0012</code>, saamgestel uit die genus- en spesienaam plus ’n unieke nommer. Druk etikette met die kode, naam en ’n QR-kode, en skandeer dan die etiket om daardie plant oop te maak.',
    demo: '<strong>DEMO-WEERGAWE</strong> — dit is ’n voorbeeldversameling. Probeer enigiets: voeg plante by, neem foto’s, teken blomme aan. Skakel <em>Wys gevorderde funksies</em> onder aan die blad aan om plantetikette, QR-kodes, verliese per genus en meer te sien. Niks hier raak ’n regte versameling nie.',
    heroTag: 'Hou rekord van jou stapeliads op jou foon: <strong>foto’s, blomtye, etikette en rugsteun</strong>. Gratis om te probeer.',
    instInApp: '<strong>Jy is binne Facebook.</strong> Om die toep op jou foon te sit, tik bo op <b>⋮</b> of <b>⋯</b> en kies <b>Open in Chrome</b> (iPhone: <b>Open in browser</b>).',
    instPrompt: '<strong>Sit Stapeliad-versamelaar op jou foon</strong> sodat dit soos ’n gewone toep oopmaak, selfs sonder internet.',
    instAndroid: '<strong>Sit die toep op jou foon:</strong> tik regs bo op <b>⋮</b>, dan <b>Add to Home screen</b>, dan <b>Add</b>.',
    instIos: '<strong>Sit die toep op jou iPhone:</strong> tik onder op die Deel-knoppie <b>⬆</b>, dan <b>Add to Home Screen</b>, dan <b>Add</b>.',
    instPc: '<strong>Sit die toep op hierdie skootrekenaar of rekenaar:</strong> klik op die klein installeer-ikoon heel regs in die adresbalk, dan <b>Install</b>. Geen ikoon nie? <b>Chrome:</b> ⋮ → <b>Cast, save and share</b> → <b>Install page as app</b>. <b>Edge:</b> ⋯ → <b>Apps</b> → <b>Install this site as an app</b>.',
    instMac: '<strong>Sit die toep op hierdie Mac:</strong> in Safari, maak die <b>File</b>-kieslys bo oop en kies <b>Add to Dock</b>. In Chrome, klik op die installeer-ikoon heel regs in die adresbalk, dan <b>Install</b>.',
    welcomeTerms: 'Deur die toep te gebruik, stem jy in tot die <button type="button" class="linkbtn inline" data-open-terms>bepalings en voorwaardes</button>.',
    terms: `
      <p class="terms-date">Geldig vanaf: 5 Desember 2026</p>
      <p>Hierdie bepalings geld vir die Stapeliad-versamelaar-toep (“die toep”). Deur die toep te gebruik, stem jy daartoe in. As jy nie instem nie, moet asseblief nie die toep gebruik nie.</p>
      <h3>1. Wie besit die toep</h3>
      <p>Die toep, sy ontwerp, teks, plantlys en kunswerk is © 2026 Henry van der Schyff. Jy mag die demo-kopie gratis vir jou eie plantversameling gebruik en die skakel met ander versamelaars deel. Jy mag nie die toep of sy plantlys kopieer, verkoop, onder ’n ander naam uitgee of as jou eie publiseer sonder skriftelike toestemming nie.</p>
      <h3>2. Betaalde lisensie</h3>
      <p>Die demo-kopie werk volledig maar wys ’n demo-etiket. ’n Eenmalige lisensiefooi, soos in die toep gewys, verwyder die etiket en wys “Gelisensieer aan” met jou naam. Betaling is per EFT; jou ontsluitskakel en -kode word aan jou gestuur sodra die betaling ontvang is. Jou ontsluitkode is persoonlik: jy mag dit op jou eie fone en rekenaars gebruik, maar jy mag dit nie deel of verkoop nie. ’n Kode wat gedeel is, kan in ’n toekomstige weergawe gekanselleer word. As jou kode nie werk nie, kontak die ontwikkelaar.</p>
      <h3>3. Jou data en privaatheid</h3>
      <ul>
        <li>Die toep het geen rekeninge nie en doen geen opsporing of advertensies nie. Jou plante, foto’s, notas en behandelings word <strong>net op jou eie toestel</strong> gestoor; dit word nie aan die ontwikkelaar of enigiemand anders gestuur nie.</li>
        <li>Die kamera word net gebruik wanneer jy ’n plantfoto neem of ’n etiket skandeer. Foto’s bly op jou toestel.</li>
        <li>Jou naam, as jy dit byvoeg, word net in die toep gewys en in lêers wat jy self kies om uit te voer.</li>
        <li>Die naam en kontakbesonderhede wat jy saam met jou bewys van betaling stuur, word net gebruik om jou lisensie uit te reik en, indien nodig, weer te stuur.</li>
        <li>Rugsteun, plantlyste en tabelle wat jy uitvoer of deel, is jou eie verantwoordelikheid. Gedeelde plantlyste laat kodes, lokaliteite, notas, permitte en foto’s weg, maar kyk wat jy stuur.</li>
        <li>Omdat die ontwikkelaar geen van jou plantrekords hou nie, kan die ontwikkelaar nie jou data sien, herwin of vir jou skrap nie. Jy beheer dit op jou toestel.</li>
      </ul>
      <h3>4. Hou jou eie rugsteun</h3>
      <p>Data kan verlore gaan as jy jou blaaier skoonmaak, die toep verwyder, jou foon vervang of verloor, of as die toestel onklaar raak. Maak gereeld ’n rugsteun met <em>Maak nou rugsteun</em> en hou ’n kopie op ’n ander toestel. Die ontwikkelaar is nie verantwoordelik vir verlore rekords of foto’s nie.</p>
      <h3>5. Plantinligting is net ’n riglyn</h3>
      <p>Die plantlys, aanvaarde name, kweekgids en wenke is algemene inligting vir stokperdjiekwekers. Dit kan onvolledig of verouderd wees en is nie professionele tuinbou-, plantkundige of wetenskaplike advies nie. Kontroleer name en identifikasies in ’n huidige naslaanbron.</p>
      <h3>6. Plaagdoders en behandelings</h3>
      <p>Die behandelingsrekord is net ’n hulpmiddel om rekord te hou; die toep beveel geen produk aan nie. Lees en volg altyd die produketiket, gebruik net produkte wat in Suid-Afrika vir daardie gebruik geregistreer is, dra beskermende toerusting en hou chemikalieë weg van kinders en diere.</p>
      <h3>7. Permitte, CITES en die wet</h3>
      <p>Jy is self verantwoordelik om die wet na te kom oor die plante wat jy versamel, hou, vermeerder, verkoop, ruil of stuur, insluitend provinsiale natuurbewaringspermitte en CITES. Die CITES-herinnerings in die toep kan onvolledig of verouderd wees en is nie regsadvies nie. Moet nooit plante uit die natuur verwyder sonder die nodige permitte en die grondeienaar se toestemming nie.</p>
      <h3>8. Geen waarborg</h3>
      <p>Die toep word “soos dit is” verskaf, sonder enige waarborg dat dit foutloos, altyd beskikbaar of vir ’n bepaalde doel geskik sal wees. Dit kan verander of ophou werk, byvoorbeeld wanneer blaaiers verander.</p>
      <h3>9. Beperking van aanspreeklikheid</h3>
      <p>Sover die wet toelaat, is die ontwikkelaar nie aanspreeklik vir enige verlies of skade as gevolg van jou gebruik van die toep nie, insluitend verlore data, plantverliese, boetes of strawwe, of besluite wat jy op grond van inligting in die toep neem. Niks in hierdie bepalings beperk enige reg wat jy het wat nie deur die wet uitgesluit kan word nie.</p>
      <h3>10. Inhoud van ander</h3>
      <p>Name van verskaffers, produkte of plekke wat in die toep genoem word, is net vir inligting en is nie aanbevelings nie. Kontakbesonderhede kan verander.</p>
      <h3>11. Veranderinge aan hierdie bepalings</h3>
      <p>Hierdie bepalings kan in ’n nuwe weergawe van die toep opgedateer word. Die datum hierbo wys die huidige weergawe. As jy die toep ná ’n verandering bly gebruik, geld die opgedateerde bepalings.</p>
      <h3>12. Toepaslike reg</h3>
      <p>Hierdie bepalings word deur die wette van die Republiek van Suid-Afrika beheer.</p>
`
  });
  // ======== end of Stapeliad Collector additions ========

  const norm = (s) => String(s).replace(/\s+/g, ' ').trim();

  function applyPat(list, k) {
    for (const [re, tpl] of list) {
      const m = k.match(re);
      if (m) return typeof tpl === 'function' ? tpl(...m) : k.replace(re, tpl);
    }
    return null;
  }

  function trText(s) {
    const k = norm(s);
    if (!k) return null;
    if (Object.prototype.hasOwnProperty.call(AF, k)) return AF[k];
    // option labels such as "Aloe (66)" or species with a warning sign are left alone
    return applyPat(AF_PAT, k);
  }

  function t(s) {
    if (lang !== 'af') return s;
    const r = trText(s);
    return r == null ? s : r;
  }

  const ATTRS = ['placeholder', 'title', 'aria-label', 'alt', 'label'];
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'CODE']);
  const INLINE = new Set(['STRONG', 'EM', 'B', 'I', 'CODE', 'SPAN', 'BR', 'A', 'BUTTON', 'SMALL']);
  const done = new WeakSet();

  function translateTextNode(node) {
    const p = node.parentNode;
    if (!p || SKIP.has(p.nodeName)) return;
    if (p.closest && p.closest('[data-no-i18n]')) return;
    const raw = node.nodeValue;
    const r = trText(raw);
    if (r == null || r === norm(raw)) return;
    const lead = raw.match(/^\s*/)[0];
    const trail = raw.match(/\s*$/)[0];
    node.nodeValue = lead + r + trail;
  }

  function translateAttrs(el) {
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      const v = el.getAttribute(a);
      const r = trText(v);
      if (r != null && r !== v) el.setAttribute(a, r);
    }
  }

  // Whole-element translation for paragraphs that mix text with bold/italic words.
  function translateHtml(el) {
    if (el.dataset && el.dataset.i18n && AF_HTML[el.dataset.i18n]) {
      if (!done.has(el)) { el.innerHTML = AF_HTML[el.dataset.i18n]; done.add(el); }
      return true;
    }
    if (!el.firstElementChild || el.childNodes.length < 2) return false;
    for (const c of el.children) if (!INLINE.has(c.nodeName)) return false;
    const html = el.innerHTML;
    if (html.length > 900) return false;
    const k = norm(html);
    let r = Object.prototype.hasOwnProperty.call(AF_HTML_EXACT, k) ? AF_HTML_EXACT[k] : null;
    if (r == null) r = applyPat(AF_HTML_PAT, k);
    if (r == null || r === k) return false;
    el.innerHTML = r;
    return true;
  }

  function translateTree(root) {
    if (!root) return;
    if (root.nodeType === 3) { translateTextNode(root); return; }
    if (root.nodeType !== 1 || SKIP.has(root.nodeName)) return;
    const els = [root, ...root.querySelectorAll('*')];
    const handled = [];
    for (const el of els) {
      if (handled.some((h) => h.contains(el) && h !== el)) continue;
      translateAttrs(el);
      if (translateHtml(el)) handled.push(el);
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((n) => {
      if (handled.some((h) => h.contains(n))) return;
      translateTextNode(n);
    });
  }

  let observer = null;
  function observe() {
    observer = new MutationObserver((records) => {
      observer.disconnect();
      const seen = new Set();
      for (const r of records) {
        if (r.type === 'childList') {
          r.addedNodes.forEach((n) => { if (!seen.has(n)) { seen.add(n); translateTree(n.nodeType === 3 && n.parentNode ? n.parentNode : n); } });
          if (r.target && r.target.nodeType === 1 && !seen.has(r.target)) { seen.add(r.target); translateHtml(r.target); }
        } else if (r.type === 'characterData') {
          translateTextNode(r.target);
        } else if (r.type === 'attributes') {
          translateAttrs(r.target);
        }
      }
      start();
    });
    start();
  }
  function start() {
    observer.observe(document.documentElement, {
      childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS
    });
  }

  function setLang(next) {
    try { localStorage.setItem(KEY, next); } catch (_) { /* ignore */ }
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    url.hash = '';
    if (next === 'af') url.searchParams.set('lang', 'af');
    location.replace(url.toString());
  }

  function wireSwitch() {
    document.querySelectorAll('[data-lang]').forEach((b) => {
      b.classList.toggle('active', b.dataset.lang === lang);
      b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
      b.addEventListener('click', () => { if (b.dataset.lang !== lang) setLang(b.dataset.lang); });
    });
  }

  window.I18N = { lang, t, setLang };
  window.t = t;
  document.documentElement.lang = lang;

  document.addEventListener('DOMContentLoaded', () => {
    wireSwitch();
    if (lang !== 'af') return;
    document.querySelectorAll('img[data-src-af]').forEach((img) => { img.src = img.dataset.srcAf; });
    translateTree(document.body);
    if (document.title) document.title = t(document.title);
    observe();
  });
})();
