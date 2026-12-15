import type { Dictionary } from './en';

const plural = new Intl.PluralRules('ro');

export const ro: Dictionary = {
  skip: 'Sari la conținut',
  nav: {
    main: 'Meniu principal',
    apartment: 'Apartamentul',
    reviews: 'Recenzii',
    location: 'Locație',
    book: 'Verifică datele',
    openMenu: 'Deschide meniul',
    closeMenu: 'Închide meniul',
    language: 'Alege limba',
    home: 'Apartment Duri, înapoi sus',
  },
  hero: {
    place: 'Pefkochori · Halkidiki, Grecia',
    title: 'Zile la plajă, seri pe balcon',
    primary: 'Verifică datele',
    secondary: 'Vezi apartamentul',
    imageAlt: 'Pefkochori văzut de sus: satul, debarcaderul și plaja lungă cu nisip',
  },
  facts: {
    label: 'Pe scurt',
    beach: { value: '100 m', label: 'până la plajă' },
    guests: { value: 'Până la 4', label: 'persoane' },
    bedroom: { value: '1 dormitor', label: '+ canapea extensibilă' },
    parking: { value: 'Gratuită', label: 'parcare în față' },
  },
  apartment: {
    eyebrow: 'Apartamentul',
    title: 'Luminos, curat și aproape nou',
    lead: 'Apartament la etajul 1 cu intrare separată: living cu bucătărie, dormitor fonoizolat, baie și terasă lungă umbrită.',
    showAll: (n: number) => `Vezi toate fotografiile (${n})`,
    includedTitle: 'Ce găsiți în apartament',
  },
  rooms: {
    living: {
      title: 'Living',
      text: 'Living luminos cu canapea de colț extensibilă pentru două persoane, Smart TV și ieșire directă pe terasă.',
    },
    balcony: {
      title: 'Terasă',
      text: 'Terasă lungă cu copertină, masă pentru patru, plase de insecte și supermarketul chiar vizavi.',
    },
    kitchen: {
      title: 'Bucătărie',
      text: 'Bucătărie completă cu cuptor, plită vitroceramică, frigider cu congelator, espressor, fierbător și bar pentru patru.',
    },
    bedroom: {
      title: 'Dormitor',
      text: 'Pat dublu confortabil, dulap încastrat și ferestre fonoizolante care țin zgomotul afară.',
    },
    bath: {
      title: 'Baie',
      text: 'Luminoasă și simplă, cu duș tip ploaie, fereastră, uscător de păr, prosoape curate și articole de toaletă.',
    },
  },
  photos: {
    living1: 'Living cu canapea de colț extensibilă',
    living2: 'Canapeaua, gata pentru siesta de după-amiază',
    living3: 'Livingul deschis spre bucătărie',
    living4: 'Livingul și ușa dormitorului',
    living5: 'Peretele cu televizor și barul',
    balcony1: 'Terasa cu masă pentru patru',
    balcony2: 'Colțul umbrit al terasei',
    balcony3: 'Terasa pe toată lungimea ei',
    balcony4: 'Priveliștea de la masa de pe terasă',
    kitchen1: 'Bucătăria cu cuptor, plită și espressor',
    kitchen2: 'Bucătăria și ușa de la intrare',
    kitchen3: 'Barul cu patru scaune',
    bedroom1: 'Dormitor cu pat dublu',
    bedroom2: 'Fereastra dormitorului și noptiera',
    bedroom3: 'Dulap încastrat în dormitor',
    bath1: 'Baia',
    bath2: 'Duș și fereastră',
    bath3: 'Oglinda din baie',
    outside: 'Clădirea văzută din stradă. Apartamentul este la etajul întâi, deasupra magazinului CLIMA CLIMA; scara albă de marmură din stânga urcă până la el.',
  },
  amenities: {
    ac: 'Aer condiționat',
    wifi: 'Wi‑Fi gratuit',
    kitchen: 'Bucătărie utilată',
    coffee: 'Espressor',
    washer: 'Mașină de spălat',
    iron: 'Fier de călcat',
    tv: 'Smart TV',
    hairdryer: 'Uscător de păr',
    linen: 'Prosoape și lenjerie de pat',
    soundproof: 'Ferestre fonoizolante',
    entrance: 'Intrare separată',
    parking: 'Parcare gratuită în față',
  },
  hosts: {
    eyebrow: 'Gazdele dumneavoastră',
    title: 'Un loc de familie, îngrijit de o familie',
    body: [
      'Avem grijă singuri de apartament și vă recomandăm cu drag plajele și tavernele noastre preferate.',
      'Când rezervați direct, vorbiți direct cu noi de la primul mesaj până la plecare.',
    ],
    quote: 'Gazdele sunt o familie minunată. Ne-au făcut să ne simțim în siguranță și ca acasă.',
    quoteBy: 'Kalina, Bulgaria',
  },
  reviews: {
    eyebrow: 'Recenzii',
    title: 'Ce spun oaspeții noștri',
    scoreLabel: 'Recenzii selectate',
    outOf: 'Media din 10',
    readAll: 'Citiți toate recenziile pe Booking.com',
    originalNote: 'Recenziile sunt afișate în engleză, așa cum au fost publicate pe Booking.com.',
  },
  location: {
    eyebrow: 'Locație',
    title: 'Pe strada principală din Pefkochori',
    openMaps: 'Deschide în Google Maps',
    mapTitle: 'Hartă cu Apartment Duri în Pefkochori',
    mapStyleLabel: 'Vizualizare hartă',
    mapSatellite: 'Satelit',
    mapStreet: 'Hartă',
    distances: {
      beach: { value: '100 m', label: 'Plaja Pefkochori' },
      market: { value: '50 m', label: 'Supermarket' },
      tavernas: { value: '2 min', label: 'Taverne și cafenele', detail: 'pe jos' },
      airport: { value: '~75 min', label: 'Aeroportul din Salonic', detail: 'cu mașina' },
    },
    arrivalTitle: 'Cum ne găsiți',
    arrivalText: 'Urcați la primul etaj pe scara albă din stânga firmei albastre CLIMA CLIMA.',
    seeEntrance: 'Vezi intrarea',
    entranceLabel: 'Fotografie cu intrarea în clădire',
  },
  book: {
    eyebrow: 'Rezervare directă',
    title: 'Alegeți datele',
    lead: 'Scrieți-ne pentru a confirma disponibilitatea și prețul. Fără comision.',
  },
  calendar: {
    title: 'Disponibilitate',
    synced: (time: string) => `Sincronizat cu Booking.com · ${time}`,
    stale: 'poate nu este actualizat',
    refresh: 'Actualizează disponibilitatea',
    prevMonth: 'Luna anterioară',
    nextMonth: 'Luna următoare',
    today: 'Înapoi la luna curentă',
    summer: (year: number) => `Vara ${year}`,
    loading: 'Se încarcă disponibilitatea',
    legend: { free: 'Liber', request: 'Întrebați-ne', booked: 'Ocupat', selected: 'Datele dvs.' },
    hints: {
      chooseCheckout: 'Acum alegeți ziua plecării.',
      checkinChanged: 'Ziua sosirii s-a schimbat. Acum alegeți ziua plecării.',
      bookedNight: 'Noaptea aceasta este deja ocupată. Alegeți altă zi.',
      rangeBlocked: 'Datele alese includ nopți ocupate. Alegeți doar nopți libere.',
    },
    requestNote: 'Confirmăm prin mesaj datele marcate „Întrebați-ne”.',
    errorTitle: 'Momentan nu putem încărca calendarul.',
    errorText: 'Puteți totuși să alegeți datele și să ne scrieți sau să verificați pe Booking.com.',
    day: {
      free: 'liber',
      request: 'întrebați-ne',
      booked: 'ocupat',
      past: 'zi trecută',
      unknown: 'neconfirmat',
      checkIn: 'sosire',
      checkOut: 'plecare',
    },
  },
  contact: {
    title: 'Scrieți-ne',
    yourDates: 'Datele dumneavoastră',
    requestNote: 'Pentru unele nopți, vă confirmăm disponibilitatea prin mesaj.',
    clear: 'Șterge',
    whatsapp: 'WhatsApp',
    viber: 'Viber',
    email: 'E-mail',
    copy: 'Copiază mesajul pentru Viber',
    copied: 'Copiat',
    call: 'Sunați-ne',
    pricesTitle: 'Prețuri pe noapte',
  },
  message: {
    withDates: (checkIn: string, checkOut: string, nights: string) =>
      `Bună ziua! Am dori să stăm la Apartment Duri între ${checkIn} și ${checkOut} (${nights}). Sunt libere aceste date și care ar fi prețul?`,
    noDates: 'Bună ziua! Suntem interesați de un sejur la Apartment Duri în Pefkochori. Ne puteți spune ce date sunt libere și care sunt prețurile?',
    subjectWithDates: (checkIn: string, checkOut: string) => `Apartment Duri: ${checkIn} – ${checkOut}`,
  },
  nights: (n: number) => {
    const form = plural.select(n);
    if (form === 'one') return `${n} noapte`;
    if (form === 'few') return `${n} nopți`;
    return `${n} de nopți`;
  },
  photosCount: (n: number) => {
    const form = plural.select(n);
    if (form === 'one') return `${n} fotografie`;
    if (form === 'few') return `${n} fotografii`;
    return `${n} de fotografii`;
  },
  lightbox: {
    label: 'Fotografii cu apartamentul',
    allPhotos: 'Toate fotografiile',
    close: 'Închide',
    prev: 'Fotografia anterioară',
    next: 'Fotografia următoare',
    counter: (i: number, n: number) => `${i} din ${n}`,
  },
  footer: {
    tagline: 'Un apartament luminos și liniștit, la 100 de metri de plajă, în Pefkochori, Halkidiki.',
    contact: 'Contact',
    languages: 'Limbi',
    rights: 'Toate drepturile rezervate.',
    address: 'Pefkochori, Kassandra, Halkidiki, Grecia',
  },
};
