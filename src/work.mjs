// Every project names one of these. A new project shows up under its industry by itself,
// and an industry shows up as soon as it has a project.
export const CATEGORIES = {
  health: { name: { en: "Health", am: "ጤና" }, line: { en: "Pharmacies, clinics and medical suppliers.", am: "መድኃኒት ቤቶች፣ ክሊኒኮች እና አከፋፋዮች።" } },
  hospitality: { name: { en: "Bars and restaurants", am: "ባር እና ምግብ ቤት" }, line: { en: "Orders, stock and cash, every shift.", am: "ትዕዛዝ፣ ክምችት እና ገንዘብ፣ በየፈረቃው።" } },
  games: { name: { en: "Games and payments", am: "ጨዋታ እና ክፍያ" }, line: { en: "Live play with a birr wallet.", am: "ቀጥታ ጨዋታ ከብር ዋሌት ጋር።" } },
  office: { name: { en: "Learning and documents", am: "ትምህርት እና ሰነዶች" }, line: { en: "Staff training, and AI that reads your files.", am: "የሠራተኛ ሥልጠና፣ እና ሰነዶችዎን የሚያነብ AI።" } },
  web: { name: { en: "Websites", am: "ድረ-ገጾች" }, line: { en: "Sites your own staff can update.", am: "ሠራተኞችዎ ራሳቸው የሚያዘምኗቸው ድረ-ገጾች።" } },
};

// Portfolio. Client names stay out unless the client agreed.
// `am` is the short text used on Amharic pages; the case study itself is in English.
export const WORK = [
  {
    slug: "suqrx-pharmacy-stock-app",
    category: "health",
    line: { en: "Know what expires before it does.", am: "ጊዜው ከማለፉ በፊት ይወቁ።" },
    before: { en: "A paper stock ledger, and medicine that expired before anyone noticed.", am: "የወረቀት የክምችት መዝገብ፣ እና ማንም ሳያስተውል ጊዜው ያለፈበት መድኃኒት።" },
    status: { en: "Our own product, in testing before release.", am: "የራሳችን ምርት፤ ከመውጣቱ በፊት በሙከራ ላይ ነው።" },
    name: "SuqRx",
    kind: { en: "Pharmacy stock and sales app", am: "የመድኃኒት ቤት ክምችትና ሽያጭ መተግበሪያ" },
    summary: {
      en: "Tracks every batch and expiry date, so small pharmacies stop throwing away expired stock.",
      am: "እያንዳንዱን የመድኃኒት ባች እና የሚያበቃበትን ቀን ይከታተላል፤ አነስተኛ መድኃኒት ቤቶች ጊዜው ያለፈበት ዕቃ እንዳይጥሉ ይረዳል።",
    },
    title: "SuqRx: pharmacy stock and expiry app for Ethiopia",
    desc: "SuqRx is our Android app for small pharmacies in Ethiopia. It tracks stock, expiry dates and sales, and works without internet.",
    facts: [["For", "Small pharmacies"], ["Runs on", "Android phones"], ["Takes over from", "The paper stock ledger"], ["Status", "Our own product, in testing before release"]],
    problem: "In a small pharmacy, medicine expires on the shelf because nobody saw the date coming. The paper ledger says what was bought, not what is about to be lost.",
    built: [
      "Stock received by batch, each with its own expiry date.",
      "A list of what expires next, and a block on selling what already has.",
      "Sales, refunds, write-offs and daily expenses on one phone.",
      "Bank transfers ticked off against the bank statement.",
      "Everything works offline.",
    ],
    note: "Stock levels are always worked out from the full history of deliveries and sales, so a number on screen can be traced back to where it came from.",
    image: { file: "suqrx", w: 720, h: 1427, alt: "SuqRx home screen with today's takings, sales, and products expired or expiring soon", device: "phone" },
  },
  {
    slug: "clinic-patient-card-system",
    category: "health",
    line: { en: "Lost the card? Search the name.", am: "ካርዱ ጠፋ? በስም ይፈልጉ።" },
    before: { en: "Searching the shelves by hand when a patient lost their card.", am: "ታካሚው ካርዱን ሲጥል ፋይሉን በእጅ ከመደርደሪያ መፈለግ።" },
    name: "Clinic card system",
    kind: { en: "Patient records for a clinic", am: "ለክሊኒክ የታካሚ ካርድ ሲስተም" },
    summary: {
      en: "Finds a patient's paper folder by name or phone when the card is lost.",
      am: "ታካሚው ካርዱን ሲጥል በስም ወይም በስልክ ቁጥር ፈልጎ ፋይሉን ያገኛል።",
    },
    title: "Clinic patient card system in Ethiopia",
    desc: "An offline Windows program that finds a patient's folder by name or phone. Encrypted records, Ethiopian calendar and USB backup.",
    facts: [["For", "A small clinic"], ["Runs on", "One Windows PC, no internet"], ["Takes over from", "Searching the shelves by hand"]],
    problem: "The clinic files its paper folders by card number. When a patient lost their card, staff had no quick way to find the folder.",
    built: [
      "Search by name, phone or card number.",
      "Birth dates picked from the Ethiopian calendar, with ages that stay correct every year.",
      "Encrypted patient records, with separate accounts for staff and administrators.",
      "Backup to the PC and to a USB drive.",
      "Import from Excel, so existing lists did not need retyping.",
    ],
    note: "It installs from a USB drive on a computer that has never been online.",
    image: { file: "clinic", w: 1280, h: 1248, alt: "Patient list with card numbers, names, ages and cities, and a search box above", device: "tablet" },
  },
  {
    slug: "servepoint-bar-restaurant-pos",
    category: "hospitality",
    line: { en: "Every order, down to the last birr.", am: "እያንዳንዱ ትዕዛዝ፣ እስከ መጨረሻዋ ብር።" },
    before: { en: "Handwritten slips, and a cash count at the end of the night.", am: "በእጅ የተጻፉ ወረቀቶች፣ እና በሌሊቱ መጨረሻ የገንዘብ ቆጠራ።" },
    name: "ServePoint",
    kind: { en: "Point of sale for bars and clubs", am: "ለባር እና ክለብ የሽያጭ ሲስተም" },
    summary: {
      en: "Follows every order from the printed slip to the cash in the drawer.",
      am: "እያንዳንዱን ትዕዛዝ ከታተመው ወረቀት እስከ ካዝናው ገንዘብ ድረስ ይከታተላል።",
    },
    title: "ServePoint: POS system for bars and clubs in Ethiopia",
    desc: "ServePoint is an offline point of sale and stock system for bars and clubs. It tracks orders, stock, waiters' cash and the end of each shift.",
    facts: [["For", "Bars and clubs"], ["Runs on", "One Windows PC, no internet"], ["Takes over from", "Handwritten slips and the night's cash count"]],
    problem: "In a busy bar the customer pays the waiter, not the till. By the end of the night it is hard to say who still owes what, and which drinks left the shelf.",
    built: [
      "A printed slip for every order; the bartender releases drinks only against it.",
      "Stock that goes down when the slip prints.",
      "A running balance for each waiter until they hand in the cash.",
      "A shift report that cannot be changed after closing.",
      "Prices, items and recipes the owner can edit.",
    ],
    note: "The system separates two moments that paper mixes up: the customer paying the waiter, and the waiter paying the cashier.",
    image: { file: "servepoint", w: 1520, h: 870, alt: "Till screen listing open tables with the waiter's name and running total in birr", device: "laptop" },
  },
  {
    slug: "pharmacy-wholesale-system",
    category: "health",
    line: { en: "Cash, credit and consignment in one place.", am: "ጥሬ ገንዘብ፣ ዱቤ እና አደራ በአንድ ቦታ።" },
    name: "Pharmacy wholesale system",
    kind: { en: "Stock, credit and consignment for a wholesaler", am: "ለመድኃኒት ጅምላ አከፋፋይ የክምችትና የብድር ሲስተም" },
    summary: {
      en: "Tracks goods sold for cash, on credit, or left with pharmacies on consignment.",
      am: "በጥሬ ገንዘብ፣ በዱቤ ወይም በአደራ ለመድኃኒት ቤቶች የተሰጡ ዕቃዎችን ይከታተላል።",
    },
    title: "Pharmacy wholesale and consignment system, Ethiopia",
    desc: "A stock and accounts system for an Ethiopian medical wholesaler, covering cash, credit and consignment sales, batches, expiry dates and tax.",
    facts: [["For", "A medical supplies wholesaler"], ["Runs on", "A server in the client's own office"], ["Takes over from", "Consignment notes and credit books"]],
    problem: "The wholesaler leaves goods with pharmacies and is paid months later for what sold. Until then the goods still belong to the wholesaler, and so does the loss if they expire.",
    built: [
      "Cash, credit and consignment sales, each with its own rules.",
      "Reminders before a consignment is due, and a flag when it is late.",
      "Settlement that splits goods into sold, returned and expired.",
      "Batch numbers, expiry dates and the exact place of every box.",
      "Tax worked out at the point each sale becomes final.",
    ],
    note: "Ready-made packages did not match how consignment works here, which is the kind of case where custom software earns its cost.",
    icon: 1,
  },
  {
    slug: "real-time-bingo-platform",
    category: "games",
    line: { en: "Live rounds. Draws anyone can check.", am: "ቀጥታ ጨዋታ። ሊረጋገጥ የሚችል ዕጣ።" },
    dark: true,
    name: "Bingo platform",
    kind: { en: "Real-time game with wallet and payments", am: "የቀጥታ ጨዋታ ከዋሌት እና ክፍያ ጋር" },
    summary: {
      en: "Live rounds, a birr wallet and draws that any player can check for fairness.",
      am: "ቀጥታ ጨዋታ፣ የብር ዋሌት፣ እና ማንኛውም ተጫዋች ትክክለኛነቱን ሊያረጋግጥ የሚችል ዕጣ።",
    },
    title: "Real-time bingo platform with wallet and payments",
    desc: "A real-time bingo platform for the Ethiopian market, with an Android app, a birr wallet, local payments and draws players can verify.",
    facts: [["For", "The Ethiopian market"], ["Runs on", "Android, with a Go and PostgreSQL server"], ["Built around", "Money that always adds up"]],
    problem: "When many people play the same round for money, two things must never go wrong: the balance and the draw.",
    built: [
      "Live rounds sent to every phone at the same moment.",
      "A wallet where each birr is recorded, and a repeated request is never charged twice.",
      "Draws fixed before the round starts, with proof that players can check afterwards.",
      "Deposits through Ethiopian payment providers, and reviewed withdrawals.",
      "Screens for the operator to run rooms and review payments.",
    ],
    note: "The same approach to balances suits any business that holds customers' money: savings groups, wallets, prepaid services.",
    image: { file: "bingo", w: 540, h: 1170, alt: "Phone screen of a live bingo round with the numbers called and two player cards", device: "phone" },
  },
];

export const SMALLER = [
  {
    category: "office", icon: 7, name: { en: "Handbook generator", am: "የመመሪያ መጽሐፍ አዘጋጅ" },
    text: {
      en: "Reads a company's PDF documents, answers questions with sources, and drafts long handbooks using AI.",
      am: "የድርጅት PDF ሰነዶችን አንብቦ ምንጭ ጠቅሶ ጥያቄዎችን ይመልሳል፤ በAI ረጅም መመሪያዎችን ያዘጋጃል።",
    },
  },
  {
    category: "web", icon: 8, name: { en: "Website for a non-profit", am: "ለበጎ አድራጎት ድርጅት ድረ-ገጽ" },
    text: {
      en: "A WordPress site the organisation's own staff can update with news and events.",
      am: "የድርጅቱ ሠራተኞች ዜና እና ዝግጅቶችን ራሳቸው የሚያዘምኑት የWordPress ድረ-ገጽ።",
    },
  },
  {
    category: "office", icon: 5, name: { en: "Moodle packaged for servers", am: "Moodle ለሰርቨር የተዘጋጀ" },
    text: {
      en: "The Moodle learning platform packaged so it installs the same way on any server.",
      am: "የMoodle የመማሪያ ሲስተም በማንኛውም ሰርቨር ላይ በተመሳሳይ መንገድ እንዲጫን የተዘጋጀ።",
    },
  },
];
