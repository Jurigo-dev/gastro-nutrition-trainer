/*
 * Dataset for Gastro‑Nutrition Trainer.
 * Each card contains a unique id, question, answer and category.
 */

const initialCards = [
  {
    id: 'ibd1',
    category: 'IBD',
    question: 'Vid aktiv Crohns hos unga, vad är förstahandsval för att skapa remission?',
    answer: 'Exklusiv enteral nutrition (EEN) – lika effektivt som kortison.'
  },
  {
    id: 'ibd2',
    category: 'IBD',
    question: 'Inför IBD‑kirurgi, hur länge bör preoperativt nutritionsstöd ges?',
    answer: 'Minst 7 dagar; preoperativt nutritionsstöd minskar komplikationer drastiskt.'
  },
  {
    id: 'ibd3',
    category: 'IBD',
    question: 'Hur behandlas remission med IBS‑symtom när F‑kalprotektin är lågt?',
    answer: 'Som IBS – prova låg‑FODMAP‑kost för symtomlindring.'
  },
  {
    id: 'lever1',
    category: 'Leversjukdom',
    question: 'Hur behandlas sarkopeni vid levercirros?',
    answer: 'Högt proteinintag (1,2–1,5 g/kg), undvik nattfasta och ge ett sent kvällsmål.'
  },
  {
    id: 'lever2',
    category: 'Leversjukdom',
    question: 'Vilken modern behandling används vid encefalopati?',
    answer: 'Grenade aminosyror (BCAA) och laktulos; strikt proteinrestriktion är förlegad och skadlig.'
  },
  {
    id: 'lever3',
    category: 'Leversjukdom',
    question: 'Varför är PEG kontraindicerat vid ascites?',
    answer: 'Risken för peritonit är hög; därför är PEG kontraindicerat.'
  },
  {
    id: 'pank1',
    category: 'Pankreas',
    question: 'Vad står VON för i handläggningen av akut pankreatit?',
    answer: 'Vätska (intravenöst och rikligt), Oxygen och Näring (tidig sondmat).'
  },
  {
    id: 'pank2',
    category: 'Pankreas',
    question: 'Hur doseras PERT vid kronisk pankreatit?',
    answer: 'Efter fettinnehåll: snack = liten dos, måltid = stor dos; ge tillskott av fettlösliga vitaminer (DEKA).'
  },
  {
    id: 'pank3',
    category: 'Pankreas',
    question: 'När ska PERT initieras vid pankreascancer och varför?',
    answer: 'Direkt vid diagnos; nästan alla har exokrin svikt och behandlingen motverkar kakexi.'
  },
  {
    id: 'refeed1',
    category: 'Refeeding & Stöd',
    question: 'Vilka tre elektrolyter ingår i den dödliga trion vid refeeding‑syndrom?',
    answer: 'Fosfat, magnesium och kalium (P‑M‑K) sjunker kraftigt.'
  },
  {
    id: 'refeed2',
    category: 'Refeeding & Stöd',
    question: 'Vad betyder förkortningen TLS i hanteringen av refeeding‑risk?',
    answer: 'Tiamin (vitamin B1) före nutrition, starta näring på låg nivå och öka sakta – Low & Slow.'
  },
  {
    id: 'refeed3',
    category: 'Refeeding & Stöd',
    question: 'När väljer man NG‑sond respektive PEG?',
    answer: 'NG‑sond är tillfällig (<4–6 veckor) via näsan; PEG används vid behov >4–6 veckor och placeras gastriskt.'
  },
  {
    id: 'motil1',
    category: 'Motilitet & Obesitas',
    question: 'Vilka är kostråden vid gastropares?',
    answer: '3F: finfördelad, fiberfattig, fettreducerad kost; små och täta måltider.'
  },
  {
    id: 'motil2',
    category: 'Motilitet & Obesitas',
    question: 'Beskriv skillnaden mellan tidig och sen dumping efter bariatrisk kirurgi.',
    answer: 'Tidig dumping (<30 min) beror på osmotisk chock ("vattensmäll"); sen dumping (1–3 h) beror på reaktiv hypoglykemi ("sockerkrasch").'
  },
  {
    id: 'motil3',
    category: 'Motilitet & Obesitas',
    question: 'Vilka kosttillskott krävs livslångt efter bariatrisk kirurgi?',
    answer: 'Järn, vitamin B12 samt kalcium och vitamin D.'
  }
];

// Text for the "Om" section – the quick guide as presented in the exercise.
const quickguide = `IBD (Crohns & Kolit)\n\n* Aktiv Crohns (unga): EEN (Exklusiv Enteral Nutrition) är förstahandsval för att skapa remission. Tänk: \"Mat som medicin\", lika effektivt som kortison.\n* Inför IBD-kirurgi: ALLTID preoperativt nutritionsstöd i minst 7 dagar. Minskar komplikationer drastiskt.\n* Remission + IBS-symtom: Om F-Kalprotektin är lågt, behandla som IBS. Prova Låg-FODMAP-kost för symtomlindring.\n\nLeversjukdom (Cirros)\n\n* Sarkopeni (muskelförlust): Fienden är nattfastan. Behandla med högt proteinintag (1.2-1.5 g/kg) och ett sent kvällsmål.\n* Encefalopati: Modern behandling är BCAA (grenade aminosyror) och Laktulos. Strikt proteinrestriktion är ett förlegat och skadligt koncept.\n* Ascites: PEG är absolut kontraindicerat! Den höga risken för peritonit gör detta till en dödssynd.\n\nPankreassjukdom\n\n* Akut Pankreatit: Initial handläggning är VON: Vätska i.v. (mycket!), Oxygen, Näring (tidig sondmat, \"if the gut works, use it!\").\n* Kronisk Pankreatit: Hörnstenen är PERT (pankreasenzymer). Dosera efter fettinnehåll i maten. Tänk: \"Snack = liten dos, Måltid = stor dos\". Glöm inte tillskott av fettlösliga vitaminer (DEKA).\n* Pankreascancer: Starta PERT direkt vid diagnos. Nästan alla har exokrin svikt, och att behandla den är avgörande för att motverka kakexi.\n\nRefeeding & Artificiellt Stöd\n\n* Refeeding-risk: Se upp för den dödliga trion av elektrolyter som störtdyker: P-M-K (P-fosfat, Magnesium, Kalium).\n* Refeeding-hantering: Kom ihåg \"T\"hiamin, \"L\"ow & \"S\"low. Ge Tiamin (B1) före nutrition, starta sedan näringstillförseln på en Låg nivå och öka Sakta.\n* Val av sond/infart: NG-sond = Näsan, Ganska Tillfälligt (<4-6 veckor). PEG = Perforerar, Endast Gastriskt (långtidsbehov >4-6 veckor).\n\nMotilitet & Obesitas\n\n* Gastropares: Kostråd är 3F: Finfördelad, Fiberfattig, Fettreducerad. Små, täta måltider är A och O.\n* Dumping (post-bariatrik): TIDIG (inom 30 min) = Osmotisk \"vattensmäll\". SEN (1-3 timmar) = Reaktiv hypoglykemi (\"sockerkrasch\").\n* Post-bariatrik: Livslång uppföljning och substitution av järn, B12 och Kalcium/D-vitamin är obligatoriskt.`;