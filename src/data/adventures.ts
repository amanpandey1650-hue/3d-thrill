export type AdventureCategory = 'Air' | 'Water' | 'Land' | 'Snow' | 'Extreme';
export type DioramaType = 'bungee' | 'rafting' | 'paragliding' | 'scuba';
export type CardAccentTone = 'orange' | 'teal';
export type DifficultyLevel = 'Beginner Friendly' | 'Moderate' | 'Challenging' | 'Extreme';

export interface ItineraryStep {
  step: string;
  title: string;
  detail: string;
}

export interface AdventureFaq {
  question: string;
  answer: string;
}

export interface HubLocation {
  id: string;
  name: string;
  state: string;
  code: string;
  tagline: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  accentColor: string;
  elevation: string;
  cameraZoomOffset: [number, number, number];
}

export interface Adventure {
  id: string;
  hubId: string;
  dioramaType: DioramaType;
  title: string;
  subtitle: string;
  overview: string;
  location: string;
  state: string;
  hubCode: string;
  category: AdventureCategory;
  difficulty: DifficultyLevel;
  thrillRating: 1 | 2 | 3 | 4 | 5;
  duration: string;
  bestSeason: string;
  elevationOrDepth: string;
  ageLimit: string;
  weightLimit: string;
  reportingPoint: string;
  priceInr: number;
  accentTone: CardAccentTone;
  imageUrl: string;
  imageAlt: string;
  safetyNotes: string[];
  highlights: string[];
  itinerary: ItineraryStep[];
  inclusions: string[];
  exclusions: string[];
  thingsToCarry: string[];
  faqs: AdventureFaq[];
  coordinates: {
    lat: number;
    lng: number;
  };
}

export const ADVENTURE_HUBS: readonly HubLocation[] = [
  {
    id: 'rishikesh',
    name: 'Rishikesh',
    state: 'Uttarakhand',
    code: 'RSK',
    tagline: "India's Bungee & White-Water Capital",
    coordinates: { lat: 30.0869, lng: 78.2676 },
    accentColor: '#EA580C',
    elevation: '372 m · Ganga Gorge',
    cameraZoomOffset: [0.4, 3.1, 3.5],
  },
  {
    id: 'bir-billing',
    name: 'Bir Billing',
    state: 'Himachal Pradesh',
    code: 'BIR',
    tagline: "World's 2nd Highest Paragliding Take-off",
    coordinates: { lat: 32.0434, lng: 76.7161 },
    accentColor: '#EA580C',
    elevation: '2,400 m · Dhauladhar Range',
    cameraZoomOffset: [-0.3, 3.0, 3.4],
  },
  {
    id: 'havelock',
    name: 'Havelock Island',
    state: 'Andaman & Nicobar',
    code: 'HVK',
    tagline: 'Emerald Reefs, Scuba & Sea Walk',
    coordinates: { lat: 11.9761, lng: 92.9876 },
    accentColor: '#EA580C',
    elevation: '-18 m · Andaman Sea',
    cameraZoomOffset: [0.6, 3.2, 3.5],
  },
  {
    id: 'ladakh',
    name: 'Ladakh',
    state: 'Ladakh (J&K)',
    code: 'IXL',
    tagline: 'Chadar Frozen River Trek & Khardung La',
    coordinates: { lat: 34.1526, lng: 77.5771 },
    accentColor: '#EA580C',
    elevation: '5,359 m · Trans-Himalaya',
    cameraZoomOffset: [0.2, 3.2, 3.7],
  },
  {
    id: 'goa',
    name: 'Goa',
    state: 'Goa',
    code: 'GOI',
    tagline: 'Coastal Bungee, Flyboarding & Kayaking',
    coordinates: { lat: 15.4909, lng: 73.8278 },
    accentColor: '#EA580C',
    elevation: 'Sea Level · Arabian Coast',
    cameraZoomOffset: [-0.4, 2.9, 3.4],
  },
  {
    id: 'kolad',
    name: 'Kolad / Lonavala',
    state: 'Maharashtra',
    code: 'KLD',
    tagline: 'Kundalika White-Water & Sahyadri Valley',
    coordinates: { lat: 18.4357, lng: 73.2377 },
    accentColor: '#EA580C',
    elevation: '620 m · Sahyadri Ghats',
    cameraZoomOffset: [-0.3, 2.9, 3.3],
  },
  {
    id: 'meghalaya',
    name: 'Meghalaya',
    state: 'Meghalaya',
    code: 'SHL',
    tagline: 'Dawki Crystal Kayaking & Limestone Caves',
    coordinates: { lat: 25.2702, lng: 91.7323 },
    accentColor: '#EA580C',
    elevation: '1,484 m · Khasi Hills',
    cameraZoomOffset: [0.6, 3.0, 3.4],
  },
  {
    id: 'gulmarg',
    name: 'Gulmarg',
    state: 'Kashmir',
    code: 'GUL',
    tagline: 'Apharwat Gondola Skiing & Powder Runs',
    coordinates: { lat: 34.0484, lng: 74.3805 },
    accentColor: '#EA580C',
    elevation: '3,980 m · Pir Panjal',
    cameraZoomOffset: [-0.5, 3.1, 3.5],
  },
];

export const ADVENTURES: readonly Adventure[] = [
  {
    id: 'rishikesh-bungee-83m',
    hubId: 'rishikesh',
    dioramaType: 'bungee',
    title: '83m Himalayan Canyon Bungee',
    subtitle: "Leap off India's highest fixed cantilever platform over the Hall River",
    overview:
      'Set in the forested Mohanchatti valley near Rishikesh, this 83-meter fixed cantilever bungee platform suspends you directly over the rocky Hall River gorge—a tributary of the Ganga. Engineered to New Zealand SANZ safety standards and led by veteran jump masters, every jump includes calibrated ankle harnesses, a dramatic freefall rebound, and a guided recovery hike back up the canyon.',
    location: 'Mohanchatti, Rishikesh',
    state: 'Uttarakhand',
    hubCode: 'RSK',
    category: 'Extreme',
    difficulty: 'Extreme',
    thrillRating: 5,
    duration: '2 Hours (Incl. Briefing)',
    bestSeason: 'Oct – Jun',
    elevationOrDepth: '83m Vertical Drop',
    ageLimit: '12 – 45 Years',
    weightLimit: '40 kg – 110 kg',
    reportingPoint: 'Tapovan Dispatch Office / Mohanchatti Jump Zone (30 mins prior)',
    priceInr: 3700,
    accentTone: 'orange',
    imageUrl: '/images/adventures/rishikesh-bungee.jpg',
    imageAlt: 'High-altitude canyon bungee jump bridge spanning a lush green valley gorge in daylight',
    safetyNotes: [
      'SANZ-certified New Zealand jump masters & triple-redundancy harness',
      'Weight eligibility: 40 kg – 110 kg; minimum age 12 years',
      'Automated cord lifecycle tracking with post-jump Dare-to-Jump badge',
    ],
    highlights: [
      '83m fixed cantilever cliff launchpad above Hall River',
      'Pure ~95 km/h freefall followed by deep canyon rebound',
      'Guided 15-minute scenic forest hike-back from drop zone',
      'Complimentary shuttle options from Tapovan check-in desk',
    ],
    itinerary: [
      {
        step: '01',
        title: 'Reporting & Check-In',
        detail: 'Arrive 30 minutes prior at Tapovan or Mohanchatti desk for ID verification and weight check.',
      },
      {
        step: '02',
        title: 'Safety Briefing & Waiver',
        detail: 'Complete medical screening and attend a jump-posture orientation by certified marshals.',
      },
      {
        step: '03',
        title: 'Harness & Cord Calibration',
        detail: 'Get fitted with full-body chest and triple-locked ankle harnesses matched to your exact weight.',
      },
      {
        step: '04',
        title: 'The 83m Cantilever Leap',
        detail: 'Step onto the narrow steel bridge edge, hear the 3-2-1 countdown, and dive into the gorge.',
      },
      {
        step: '05',
        title: 'Recovery Hike & Certificate',
        detail: 'Touch down safely in the drop-zone cradle, hike up to the base deck, and collect your Dare-to-Jump badge.',
      },
    ],
    inclusions: [
      '83m cantilever bungee jump slot',
      'SANZ-certified jump master & safety crew',
      'Triple-redundancy ankle & chest harness kit',
      'Official Dare-to-Jump completion certificate',
      'Waiting lounge access & hydration station',
    ],
    exclusions: [
      'Optional DSLR + GoPro action video reel',
      'Personal hotel pickup outside Tapovan hub',
      'Entry fee for accompanying non-jumping spectators',
      'Meals and personal accident insurance',
    ],
    thingsToCarry: [
      'Valid government photo ID (Aadhaar / Passport / DL)',
      'Laced athletic sneakers (no flip-flops or loose sandals)',
      'Comfortable fitted athletic wear (avoid skirts or loose scarves)',
      'Hair ties for long hair & contact lens case if applicable',
    ],
    faqs: [
      {
        question: 'Can I jump if I have glasses or a medical condition?',
        answer:
          'Glasses must be removed or secured with tight sports straps before stepping onto the bridge. Guests with heart conditions, high blood pressure, epilepsy, recent fractures, or pregnancy are not permitted for safety.',
      },
      {
        question: 'What is the cancellation and weather reschedule policy?',
        answer:
          'Cancellations made at least 24 hours before the slot qualify for a 100% refund. If high winds or heavy rain pause jump operations, you receive a free reschedule or full refund.',
      },
      {
        question: 'Are photos and videos included in the base pass?',
        answer:
          'Action video and DSLR photos are optional add-ons that you can toggle during booking or purchase at the jump desk after reviewing your preview.',
      },
    ],
    coordinates: { lat: 30.0869, lng: 78.2676 },
  },
  {
    id: 'rishikesh-ganga-rafting',
    hubId: 'rishikesh',
    dioramaType: 'rafting',
    title: 'Grade-IV Ganga White-Water Rafting',
    subtitle: 'Conquer Roller Coaster, Golf Course & The Wall rapids across 26 km',
    overview:
      'Paddle through the iconic glacial turquoise waters of the upper Ganga from Shivpuri down to NIM Beach. Spanning 26 km and 13 named rapids—from bouncy Grade II warm-ups to the adrenaline-soaked Grade III+/IV Roller Coaster and Golf Course—this expedition blends fast white-water action, a safe cliff-jump halt, and riverbank Maggi breaks.',
    location: 'Shivpuri to NIM Beach, Rishikesh',
    state: 'Uttarakhand',
    hubCode: 'RSK',
    category: 'Water',
    difficulty: 'Moderate',
    thrillRating: 4,
    duration: '3.5 Hours',
    bestSeason: 'Sep – Jun',
    elevationOrDepth: '26 km · 13 Rapids',
    ageLimit: '14 – 55 Years',
    weightLimit: '40 kg – 100 kg',
    reportingPoint: 'Tapovan Rafting Office / Shivpuri Launch Point',
    priceInr: 2500,
    accentTone: 'teal',
    imageUrl: '/images/adventures/ganga-rafting.jpg',
    imageAlt: 'Yellow inflatable river raft navigating turquoise-white Ganga rapids in Rishikesh',
    safetyNotes: [
      'IRF-certified river guides + dedicated safety kayaker escort',
      'High-buoyancy 140N PFD life jackets & impact helmets mandatory',
      'Non-swimmers welcome with compulsory front-row safety briefing',
    ],
    highlights: [
      '13 named rapids including Roller Coaster & Golf Course',
      '20 ft natural rock cliff-jump stop mid-expedition',
      'Dedicated safety kayaker trailing every raft group',
      'Scenic body-surfing stretch through calm Ganga eddies',
    ],
    itinerary: [
      {
        step: '01',
        title: 'Reporting & Shuttle to Shivpuri',
        detail: 'Meet at Tapovan desk, store dry valuables in lockers, and transfer to the Shivpuri river bank.',
      },
      {
        step: '02',
        title: 'Paddle & Swim-Safe Briefing',
        detail: 'Learn forward/back paddle commands, high-side maneuvers, and throw-bag rescue holds.',
      },
      {
        step: '03',
        title: 'Helmet & 140N PFD Fitting',
        detail: 'Strap into certified life jackets, splash helmets, and grip your expedition paddle.',
      },
      {
        step: '04',
        title: '26 km Rapids & Cliff Jump',
        detail: 'Charge through Return to Sender, Roller Coaster, Golf Course, and pause for a 20 ft cliff jump.',
      },
      {
        step: '05',
        title: 'NIM Beach Finish & Return',
        detail: 'Pull ashore near Laxman Jhula / NIM Beach and ride back to the Tapovan reporting hub.',
      },
    ],
    inclusions: [
      '26 km Shivpuri-to-NIM Beach rafting run',
      'IRF-certified guide & safety rescue kayaker',
      '140N buoyancy life jacket, helmet & paddle',
      'Dry-bag storage for phones & keys on the raft',
      'Local shuttle between Tapovan & launch point',
    ],
    exclusions: [
      'Optional GoPro raft-mounted action video',
      'Riverside snacks, chai & Maggi at halting beach',
      'Towel, swimwear & extra dry clothes',
      'Tips or personal travel insurance',
    ],
    thingsToCarry: [
      'Quick-dry shorts & T-shirt (avoid heavy denim or cotton)',
      'Secure river sandals or sports shoes with heel straps',
      'Towel and a full set of dry clothes for post-rafting',
      'Sunscreen & eyewear retainer strap',
    ],
    faqs: [
      {
        question: 'Do I need to know how to swim for Grade-IV rafting?',
        answer:
          'No. Non-swimmers are welcome on the Shivpuri stretch because high-buoyancy 140N PFDs keep you afloat effortlessly and safety kayakers escort every raft.',
      },
      {
        question: 'Is monsoon season open for Ganga rafting?',
        answer:
          'No, Ganga white-water rafting closes annually from July through August due to high monsoon water levels and resumes in mid-September.',
      },
      {
        question: 'Can we book a private raft for our group?',
        answer:
          'Yes, standard rafts accommodate up to 8 guests plus the river guide. Booking 6–8 participants automatically reserves a full raft.',
      },
    ],
    coordinates: { lat: 30.0869, lng: 78.2676 },
  },
  {
    id: 'bir-billing-paragliding',
    hubId: 'bir-billing',
    dioramaType: 'paragliding',
    title: 'Bir Billing Tandem Paragliding',
    subtitle: 'Soar at 2,400m above emerald Kangra tea gardens on thermal updrafts',
    overview:
      "Launch from Billing's 2,400-meter alpine ridge—famous as Asia's premier paragliding site and host of the Paragliding World Cup—and soar smoothly for 25 to 35 minutes toward the Tibetan Colony landing grounds in Bir. Guided by APPI/FAI-licensed tandem pilots, you will ride gentle Himalayan thermals past pine forests, monasteries, and Dhauladhar snowlines.",
    location: 'Billing Take-off to Bir Landing',
    state: 'Himachal Pradesh',
    hubCode: 'BIR',
    category: 'Air',
    difficulty: 'Beginner Friendly',
    thrillRating: 5,
    duration: '25 – 35 Min Flight',
    bestSeason: 'Mar – Jun & Oct – Nov',
    elevationOrDepth: '2,400m ASL Launch',
    ageLimit: '12 – 60 Years',
    weightLimit: '30 kg – 95 kg',
    reportingPoint: 'Bir Tibetan Colony Landing Site / Chougan Chowk',
    priceInr: 3000,
    accentTone: 'orange',
    imageUrl: '/images/adventures/bir-paragliding.jpg',
    imageAlt: 'Paragliders soaring above misty green Himalayan ridges at Bir Billing in daylight',
    safetyNotes: [
      'APPI / FAI-licensed tandem pilots with reserve parachutes',
      'Real-time wind-speed telemetry cleared before every launch',
      '4x4 gypsy transfer from Bir Tibetan Colony to Billing launchpad',
    ],
    highlights: [
      '2,400m take-off above Kangra Valley & Dhauladhar peaks',
      '25–35 minute thermal cross-country glide window',
      'Optional wingover & spiral acro maneuvers on request',
      '4x4 mountain drive up to Billing ridge included',
    ],
    itinerary: [
      {
        step: '01',
        title: 'Bir Check-In & Pilot Pairing',
        detail: 'Meet your licensed tandem pilot at the Bir landing field and verify wind window slots.',
      },
      {
        step: '02',
        title: '4x4 Ascent to Billing (2,400m)',
        detail: 'Enjoy a scenic 45-minute mountain drive through pine forests up to the Billing take-off meadow.',
      },
      {
        step: '03',
        title: 'Wing Check & Harness Clip-In',
        detail: 'Inspect canopy lines, put on your padded flight harness and helmet, and rehearse a short jog.',
      },
      {
        step: '04',
        title: 'Thermal Soar Across Kangra',
        detail: 'Take a few brisk steps off the ridge, lift effortlessly into sky currents, and glide above tea estates.',
      },
      {
        step: '05',
        title: 'Chougan Landing & Media Handoff',
        detail: 'Touch down softly at the Bir landing site and collect your flight certificate and GoPro clips.',
      },
    ],
    inclusions: [
      '25–35 minute tandem flight with APPI/FAI pilot',
      '4x4 gypsy transfer from Bir to Billing take-off',
      'Padded flight harness, reserve chute & certified helmet',
      'Take-off & landing permit fees',
    ],
    exclusions: [
      'Optional GoPro Hero selfie-stick footage package',
      'Extra thermal extension beyond standard 35-min window',
      'Accommodation or meals in Bir',
      'Personal travel & medical insurance',
    ],
    thingsToCarry: [
      'Windproof jacket or fleece (air is crisp at 2,400m)',
      'Closed-toe running shoes or trekking boots with grip',
      'UV sunglasses & lip balm against mountain wind',
      'Light backpack or leave bags safely at Bir office',
    ],
    faqs: [
      {
        question: 'Is prior experience or swimming required for tandem paragliding?',
        answer:
          'No prior experience is needed. Your pilot manages takeoff, thermalling, and landing while you sit comfortably in the front harness.',
      },
      {
        question: 'What is the best time of day to fly at Bir Billing?',
        answer:
          'Mid-morning (10 AM–1 PM) offers smooth thermals for longer flights, while late afternoon (3:30 PM–5 PM) delivers golden sunset views over the Dhauladhar valley.',
      },
      {
        question: 'What happens if wind conditions delay our slot?',
        answer:
          'Pilots monitor wind telemetry continuously. If weather pauses launches, slots are shifted to the next clear window or refunded 100%.',
      },
    ],
    coordinates: { lat: 32.0434, lng: 76.7161 },
  },
  {
    id: 'havelock-scuba-diving',
    hubId: 'havelock',
    dioramaType: 'scuba',
    title: 'Havelock Reef Scuba & Sea Walk',
    subtitle: 'Dive into Nemo Reef & The Wall alongside parrotfish and coral gardens',
    overview:
      'Descend beneath the warm, sapphire-clear waters of Swaraj Dweep (Havelock Island) into vibrant staghorn coral gardens, anemone colonies, and schools of reef fish. Designed specifically for beginners and certified explorers alike, every Discover Scuba session pairs you 1-on-1 with a PADI/SSI dive professional after calm confined-water skill practice.',
    location: 'Swaraj Dweep (Havelock)',
    state: 'Andaman & Nicobar',
    hubCode: 'HVK',
    category: 'Water',
    difficulty: 'Beginner Friendly',
    thrillRating: 4,
    duration: '2.5 Hours (45m Dive)',
    bestSeason: 'Nov – May',
    elevationOrDepth: '12m – 18m Depth',
    ageLimit: '10 – 55 Years',
    weightLimit: 'No strict min · Max 115 kg',
    reportingPoint: 'Govind Nagar / Nemo Reef Dive Center, Havelock',
    priceInr: 4500,
    accentTone: 'teal',
    imageUrl: '/images/adventures/havelock-scuba.jpg',
    imageAlt: 'Bright turquoise coral reef underwater in the Andaman Islands with sunlit ocean surface',
    safetyNotes: [
      '1:1 PADI / SSI certified dive instructor ratio throughout dive',
      'Shallow confined-water skills & buoyancy check before reef descent',
      'Zero swimming skills needed for Discover Scuba & Sea Walk',
    ],
    highlights: [
      '25m crystal-clear Andaman Sea underwater visibility',
      'Guided 45-minute reef descent around Nemo Reef & The Wall',
      'Dedicated 1-on-1 PADI/SSI instructor holding buoyancy control',
      'Spot clownfish, parrotfish, sea turtles & staghorn corals',
    ],
    itinerary: [
      {
        step: '01',
        title: 'Dive Center Check-In & Gear Fit',
        detail: 'Arrive at Nemo Reef base for medical check and fitting of wetsuit, mask, fins, and BCD.',
      },
      {
        step: '02',
        title: 'Hand Signals & Regulator Briefing',
        detail: 'Learn underwater communication signals, ear equalization, and calm regulator breathing.',
      },
      {
        step: '03',
        title: 'Shallow Confined-Water Practice',
        detail: 'Practice breathing comfortably at waist-deep water before wading or boating out to the reef.',
      },
      {
        step: '04',
        title: '45-Min Reef Dive (Up to 12–18m)',
        detail: 'Glide effortlessly beside vibrant coral heads while your instructor manages depth and photos.',
      },
      {
        step: '05',
        title: 'Freshwater Rinse & Debrief',
        detail: 'Surface slowly, rinse off at the dive shack, and review your underwater footage and logbook.',
      },
    ],
    inclusions: [
      'Full PADI / SSI scuba gear (wetsuit, BCD, fins, tank, mask)',
      '1:1 certified dive instructor throughout underwater session',
      'Shallow confined-water training & boat/shore access',
      'Marine park & reef conservation fees',
    ],
    exclusions: [
      'Optional 4K underwater action camera footage package',
      'Ferry tickets from Port Blair to Havelock Island',
      'Personal swimwear, towel & reef-safe sunscreen',
    ],
    thingsToCarry: [
      'Swimwear & quick-dry towel',
      'Change of dry clothes for post-dive shower',
      'Reef-safe sunscreen & reusable water bottle',
      'Government ID for Andaman marine permit log',
    ],
    faqs: [
      {
        question: 'Can non-swimmers do scuba diving at Havelock?',
        answer:
          'Yes! Discover Scuba Diving is built for non-swimmers. Your 1-on-1 instructor guides your buoyancy and direction throughout the entire dive.',
      },
      {
        question: 'Are there flying restrictions after scuba diving?',
        answer:
          'Yes, standard PADI safety guidelines require waiting at least 18 hours after your dive before boarding a commercial flight.',
      },
      {
        question: 'What is the ideal season for underwater visibility?',
        answer:
          'November through May provides the calmest seas and clearest 20–25m visibility around Havelock reefs.',
      },
    ],
    coordinates: { lat: 11.9761, lng: 92.9876 },
  },
  {
    id: 'ladakh-chadar-trek',
    hubId: 'ladakh',
    dioramaType: 'rafting',
    title: 'Chadar Frozen Zanskar Expedition',
    subtitle: 'Walk over a shimmering sheet of frozen river ice deep inside Zanskar Gorge',
    overview:
      'Traverse the legendary frozen Zanskar River ("Chadar"—the blanket of ice) walled by 600-meter vertical canyon cliffs in winter Ladakh. Led by NIM-certified mountaineers after mandatory 48-hour Leh acclimatization, this 8-day sub-zero expedition takes you across crystal ice sheets to the towering frozen Nerak Waterfall.',
    location: 'Leh to Nerak Frozen Waterfall',
    state: 'Ladakh (J&K)',
    hubCode: 'IXL',
    category: 'Snow',
    difficulty: 'Extreme',
    thrillRating: 5,
    duration: '8 Days / 7 Nights',
    bestSeason: 'Jan – Feb',
    elevationOrDepth: '3,850m · -25°C',
    ageLimit: '16 – 55 Years',
    weightLimit: 'Fit BMI · Medical clearance required',
    reportingPoint: 'Leh Base Hotel (Mandatory 48-Hour Acclimatization)',
    priceInr: 18500,
    accentTone: 'teal',
    imageUrl: '/images/adventures/ladakh-chadar.jpg',
    imageAlt: 'Frozen pale-blue Zanskar river curving through steep Ladakh canyon walls in winter daylight',
    safetyNotes: [
      'Mandatory 48-hour Leh acclimatization & SpO2 medical clearance',
      'NIM-certified high-altitude leaders & portable Gamow chamber',
      'Sub-zero -30°C sleeping bags, microspikes & insulated gumboots provided',
    ],
    highlights: [
      'Walk ~100 km across the frozen Zanskar River ice sheet',
      'Witness the 56-ft frozen Nerak Waterfall ice amphitheatre',
      'Winter riverside & cave-shelter camps with hot expedition meals',
      'Daily SpO2 oxygen monitoring & medical backup by NIM leads',
    ],
    itinerary: [
      {
        step: '01',
        title: 'Leh Arrival & 48h Acclimatization',
        detail: 'Rest in Leh (3,500m), complete SpO2 screening, medical clearance, and wildlife permit paperwork.',
      },
      {
        step: '02',
        title: 'Drive to Chilling & Tilat Do Camp',
        detail: 'Transfer along the Indus-Zanskar confluence to the ice edge and test microspikes & gumboots.',
      },
      {
        step: '03',
        title: 'Shingra Koma to Tibb Cave',
        detail: 'Penguin-walk over thick emerald ice sheets framed by towering canyon walls and frozen cascades.',
      },
      {
        step: '04',
        title: 'Nerak Frozen Waterfall Summit',
        detail: 'Reach the iconic frozen Nerak waterfall amphitheatre and traditional Zanskari wooden bridge.',
      },
      {
        step: '05',
        title: 'Return Ice Traverse to Leh',
        detail: 'Retrace the changing ice trail back to Tilat Do and drive back to Leh for celebration dinner.',
      },
    ],
    inclusions: [
      '7 nights accommodation (2N Leh heated guesthouse + 5N alpine winter tents)',
      'All hot nutritious expedition meals from Day 1 dinner to Day 8 breakfast',
      'Sub-zero -30°C sleeping bag, insulated mats, microspikes & gumboots',
      'NIM-certified guides, porters, Gamow bag, oxygen cylinders & permits',
    ],
    exclusions: [
      'Flights to/from Kushok Bakula Rimpochee Airport (IXL), Leh',
      'Mandatory LAHDC environmental & wildlife conservation fee',
      'Personal thermal layers, -20°C down jacket & trekking poles',
      'High-altitude rescue evacuation or personal medical insurance',
    ],
    thingsToCarry: [
      '5-layer thermal system + heavy goose-down parka (-20°C rated)',
      '2 pairs of insulated wool socks & waterproof winter gloves',
      'Polarized UV sunglasses (prevents snow glare) & SPF 50+',
      '2 thermos flasks (1L each) & doctor-signed fitness certificate',
    ],
    faqs: [
      {
        question: 'Why is 48-hour acclimatization in Leh mandatory?',
        answer:
          'Ladakh sits above 3,500m and winter oxygen saturation drops quickly. Government guidelines enforce 48 hours of rest and a medical check in Leh before issuing Chadar Trek permits.',
      },
      {
        question: 'How cold does it get at night inside the Zanskar Gorge?',
        answer:
          'Daytime temperatures hover around -5°C to -10°C, while nights drop to -20°C to -25°C. Dual insulated tent liners and -30°C sleeping bags keep campers warm.',
      },
      {
        question: 'What fitness level is needed for the Chadar Trek?',
        answer:
          'Participants should comfortably jog 5 km in 30–35 minutes before arrival and submit a clean cardiovascular/pulmonary medical fitness certificate.',
      },
    ],
    coordinates: { lat: 34.1526, lng: 77.5771 },
  },
  {
    id: 'ladakh-khardungla-biking',
    hubId: 'ladakh',
    dioramaType: 'paragliding',
    title: 'Khardung La Himalayan Moto Ride',
    subtitle: 'Throttle across high-altitude passes, Pangong shores & Nubra sand dunes',
    overview:
      'Ride across the highest motorable mountain passes on Earth on a Royal Enfield Himalayan 450 convoy. Over 6 unforgettable days, carve switchbacks up to 5,359m Khardung La, cross the Shyok river valley into Nubra’s Bactrian camel dunes, camp beside color-shifting Pangong Tso, and descend via Chang La with a full mechanic & oxygen support van.',
    location: 'Leh – Khardung La – Nubra',
    state: 'Ladakh (J&K)',
    hubCode: 'IXL',
    category: 'Land',
    difficulty: 'Challenging',
    thrillRating: 4,
    duration: '6 Days / 5 Nights',
    bestSeason: 'May – Sep',
    elevationOrDepth: '5,359m Pass Summit',
    ageLimit: '18 – 55 Years (Valid DL)',
    weightLimit: 'Standard riding fitness',
    reportingPoint: 'Leh Moto Fleet Garage, Fort Road',
    priceInr: 14900,
    accentTone: 'orange',
    imageUrl: '/images/adventures/ladakh-biking.jpg',
    imageAlt: 'Adventure motorcycles riding a smooth high-altitude Ladakh pass road with Himalayan peaks behind',
    safetyNotes: [
      'Royal Enfield Himalayan 450 fleet + backup mechanic & oxygen van',
      'CE-certified riding armor, knee guards & cold-weather balaclavas',
      'Inner Line Permits & medical oxygen telemetry included',
    ],
    highlights: [
      'Summit Khardung La (5,359m) & Chang La (5,360m) passes',
      'Ride across double-humped Bactrian camel dunes at Hunder',
      'Lakeside luxury camp sunrise at Pangong Tso (4,225m)',
      'Full backup mechanic, spare parts & medical oxygen van',
    ],
    itinerary: [
      {
        step: '01',
        title: 'Leh Briefing & Test Loop',
        detail: 'Pick up your Himalayan 450, adjust riding armor, and ride a 30 km acclimatization loop to Sangam.',
      },
      {
        step: '02',
        title: 'Leh to Nubra via Khardung La',
        detail: 'Climb sweeping hairpins to the 5,359m Khardung La crest and descend to Diskit & Hunder dunes.',
      },
      {
        step: '03',
        title: 'Turtuk Border Village Ride',
        detail: 'Follow the dramatic Shyok River canyon to Turtuk, India’s northernmost Balti heritage village.',
      },
      {
        step: '04',
        title: 'Shyok Trail to Pangong Tso',
        detail: 'Ride the thrilling river-bed trail directly to the sapphire shoreline camps of Pangong Lake.',
      },
      {
        step: '05',
        title: 'Return via Chang La to Leh',
        detail: 'Cross high-altitude Chang La Pass, visit Thiksey Monastery, and wrap up at Leh.',
      },
    ],
    inclusions: [
      'Royal Enfield Himalayan 450 motorcycle & expedition fuel',
      'Backup mechanic, spare-bike support & medical oxygen van',
      '5 nights hotel & deluxe lakeside camp stays (MAP meals)',
      'CE riding jacket, knee guards, helmet & Inner Line Permits',
    ],
    exclusions: [
      'Flights to/from Leh & refundable bike security deposit',
      'Personal riding gloves, boots & GoPro helmet mounts',
      'Lunches en route and monastery entry tickets',
    ],
    thingsToCarry: [
      'Original valid two-wheeler Driving License & Aadhaar/Passport',
      'Waterproof riding gloves, ankle-high boots & warm neck gaiter',
      'Polarized riding glasses & sunblock for high-altitude UV',
      'Basic Diamox / personal medical kit (consult physician)',
    ],
    faqs: [
      {
        question: 'Can a pillion rider or non-rider join in the backup vehicle?',
        answer:
          'Yes! Guests can join as a pillion rider on a motorcycle or reserve a seat inside the climate-controlled backup SUV accompanying the convoy.',
      },
      {
        question: 'Is fuel and motorcycle servicing included?',
        answer:
          'Yes, expedition fuel for the entire Leh–Nubra–Pangong circuit and daily mechanical check-ups by our sweep technician are included.',
      },
      {
        question: 'Do I need a special permit for Nubra and Pangong?',
        answer:
          'We process all required Inner Line Permits and Ladakh environmental fees in advance using your uploaded ID.',
      },
    ],
    coordinates: { lat: 34.1526, lng: 77.5771 },
  },
  {
    id: 'goa-flyboard-bungee',
    hubId: 'goa',
    dioramaType: 'bungee',
    title: 'Goa Bay Bungee & Jet Flyboarding',
    subtitle: 'Hover 40 ft above Chapora waters & drop 55m over Mayem Lake',
    overview:
      'Combine Goa’s biggest coastal adrenaline icons in a single sunlit combo: take a 55-meter bungee plunge from a hydraulic crane over scenic Mayem Lake in North Goa, then head to Chapora Bay to strap into a hydro-propelled jet flyboard powered by a 180hp jet-ski.',
    location: 'Mayem Lake & Chapora Bay',
    state: 'Goa',
    hubCode: 'GOI',
    category: 'Extreme',
    difficulty: 'Moderate',
    thrillRating: 4,
    duration: '2 Hours Combo',
    bestSeason: 'Oct – May',
    elevationOrDepth: '55m Drop + 12m Hydrojet',
    ageLimit: '14 – 50 Years',
    weightLimit: '40 kg – 105 kg',
    reportingPoint: 'Mayem Lake Jump Park / Chapora Jetty',
    priceInr: 3999,
    accentTone: 'orange',
    imageUrl: '/images/adventures/goa-bay.jpg',
    imageAlt: 'Sunlit coastal palms overlooking calm Arabian Sea bay waters in Goa',
    safetyNotes: [
      'European-standard hydraulic bungee crane & licensed jet-ski pilots',
      'Dual buoyancy vest + helmet required for hydro-flyboarding',
      'Breathalyzer & quick-briefing safety protocol before harness lock',
    ],
    highlights: [
      '55m lakeside bungee plunge above emerald Mayem Lake',
      '20-min hydro-propelled flyboard hover up to 40 ft high',
      'Sunset sea-kayak warm-up session at Chapora Bay',
      'Zero-alcohol safety protocol & certified European rigs',
    ],
    itinerary: [
      {
        step: '01',
        title: 'Mayem Lake Reporting & Breathalyzer Check',
        detail: 'Check in at the lakeside tower desk for weight calibration and mandatory safety verification.',
      },
      {
        step: '02',
        title: '55m Hydraulic Crane Ascent & Jump',
        detail: 'Ride the crane cage up to 55m above Mayem Lake and launch into a crisp water-edge rebound.',
      },
      {
        step: '03',
        title: 'Transfer to Chapora Bay Jetty',
        detail: 'Short coastal drive to Chapora waters where your jet-ski pilot and flyboard instructor await.',
      },
      {
        step: '04',
        title: '20-Min Jet Flyboarding Session',
        detail: 'Find your balance on the water-jet board, rise 15–40 ft above the bay, and try smooth turns.',
      },
      {
        step: '05',
        title: 'Coastal Debrief & Certificate',
        detail: 'Rinse off at the beach shack, collect your combo certificate, and review optional drone shots.',
      },
    ],
    inclusions: [
      '55m lakeside bungee jump + 20-min flyboard session',
      'European-certified harness, impact helmet & buoyancy vest',
      'Licensed jump master & dedicated jet-ski pilot',
      'Digital participation certificate',
    ],
    exclusions: [
      'Optional drone + GoPro action highlight reel',
      'Inter-site taxi transfer (or add during booking)',
      'Meals, swimwear & beach lockers',
    ],
    thingsToCarry: [
      'Swimwear or quick-dry athletic shorts & tee',
      'Valid government photo ID',
      'Towel, extra dry clothes & waterproof phone pouch',
      'Flip-flops for jetty access (barefoot on flyboard)',
    ],
    faqs: [
      {
        question: 'Can I do flyboarding if I cannot swim?',
        answer:
          'Yes! Dual high-buoyancy vests and helmets keep your head safely above water at all times, and your jet-ski pilot stays just meters away.',
      },
      {
        question: 'Is there an alcohol check before the bungee jump?',
        answer:
          'Yes, Goa safety regulations enforce a strict zero-alcohol breathalyzer check prior to harnessing.',
      },
      {
        question: 'Can both activities be split across morning and afternoon?',
        answer:
          'Yes, most guests complete the Mayem bungee in the morning and flyboarding at Chapora during golden afternoon calm.',
      },
    ],
    coordinates: { lat: 15.4909, lng: 73.8278 },
  },
  {
    id: 'kolad-kundalika-rafting',
    hubId: 'kolad',
    dioramaType: 'rafting',
    title: 'Kundalika Dam-Release Rafting',
    subtitle: 'Ride 12 km of monsoon-charged Sahyadri rapids & canyon zip-crossing',
    overview:
      'Just 2.5 hours from Mumbai and Pune, the Kundalika River in Kolad delivers India’s best year-round dam-controlled white-water rafting. Every morning, controlled water releases from the Bhira hydroelectric dam surge across 12 km of lush Western Ghats forest, creating 10 thrilling Grade II–III+ rapids.',
    location: 'Kolad, Raigad',
    state: 'Maharashtra',
    hubCode: 'KLD',
    category: 'Water',
    difficulty: 'Beginner Friendly',
    thrillRating: 4,
    duration: '3 Hours',
    bestSeason: 'Jun – Feb',
    elevationOrDepth: '12 km · Grade III+',
    ageLimit: '14 – 55 Years',
    weightLimit: '40 kg – 105 kg',
    reportingPoint: 'Saje / Kamath Base Camp, Kolad (8:00 AM sharp)',
    priceInr: 1850,
    accentTone: 'teal',
    imageUrl: '/images/adventures/kolad-rafting.jpg',
    imageAlt: 'Inflatable whitewater raft riding clear foaming river rapids along lush green banks',
    safetyNotes: [
      'Timed morning dam-release waves supervised by certified river marshals',
      'Static rope & carabiner checks for optional valley-crossing add-on',
      'Throw-bag rescue drills practiced before launch',
    ],
    highlights: [
      '10 named rapids across 12 km of emerald Sahyadri forest',
      'Reliable daily Bhira Dam wave release year-round',
      'Convenient weekend escape 2.5 hrs from Mumbai & Pune',
      'Throw-bag drills & body-surfing eddy stops included',
    ],
    itinerary: [
      {
        step: '01',
        title: '8:00 AM Base Reporting',
        detail: 'Report at the Kundalika start point near Bhira before the scheduled morning dam wave arrives.',
      },
      {
        step: '02',
        title: 'Paddle & Rescue Drill',
        detail: 'Fit your helmet and life jacket, and practice synchronized forward/back strokes with your marshal.',
      },
      {
        step: '03',
        title: 'Launch on the Dam Wave',
        detail: 'Push off into foaming rapids as the fresh Sahyadri surge transforms the river into white water.',
      },
      {
        step: '04',
        title: '10 Rapids & Calm Float',
        detail: 'Splash through Morning Glory, Boom Boom, and Johnny Walker rapids with a calm float mid-way.',
      },
      {
        step: '05',
        title: 'Kamath End Point & Refreshments',
        detail: 'Exit at Kamath bridge, change into dry gear, and head back to base camp.',
      },
    ],
    inclusions: [
      '12 km Kundalika white-water rafting expedition',
      'Certified river marshal & safety crew',
      'PFD life jacket, helmet & paddle gear',
      'Dry storage pouch for car keys on the raft',
    ],
    exclusions: [
      'Local return transport from Kamath end point to start point',
      'Optional GoPro raft video & riverside zipline add-on',
      'Breakfast, lunch & personal shower towels',
    ],
    thingsToCarry: [
      'Quick-dry sportswear & strapped floaters/water shoes',
      'Complete change of dry clothes & bath towel',
      'Valid photo ID & water bottle',
      'Leave watches and loose jewelry at base camp',
    ],
    faqs: [
      {
        question: 'Why is strict 8:00 AM reporting required at Kolad?',
        answer:
          'Rafting depends on the single morning water release from the Bhira Dam. Late arrivals miss the wave window for the day.',
      },
      {
        question: 'Is Kundalika rafting safe for first-timers and non-swimmers?',
        answer:
          'Yes. Rapids are Grade II to III+—thrilling yet forgiving—and every guest wears a snug buoyancy jacket under guide supervision.',
      },
      {
        question: 'Are changing rooms available at the end point?',
        answer:
          'Yes, basic changing tents and shower facilities are available at the Kamath finish point.',
      },
    ],
    coordinates: { lat: 18.4357, lng: 73.2377 },
  },
  {
    id: 'meghalaya-dawki-caving',
    hubId: 'meghalaya',
    dioramaType: 'scuba',
    title: 'Dawki Cliff Jump & Limestone Caving',
    subtitle: 'Kayak on glass-clear Umngot waters & spelunk ancient Mawmluh caverns',
    overview:
      'Discover Northeast India’s surreal playground in a single curated full-day adventure. Begin inside Cherrapunji’s ancient limestone caverns crawling past stalactites and subterranean streams with Petzl headlamps, then drive to Shnongpdeng (Dawki) to kayak over glass-clear emerald Umngot waters and plunge off progressive 5m–15m river cliff ledges.',
    location: 'Cherrapunji & Dawki',
    state: 'Meghalaya',
    hubCode: 'SHL',
    category: 'Land',
    difficulty: 'Moderate',
    thrillRating: 4,
    duration: 'Full Day (7 Hours)',
    bestSeason: 'Oct – Apr',
    elevationOrDepth: '15m Cliff + 2 km Caves',
    ageLimit: '12 – 55 Years',
    weightLimit: 'No strict min · Agile mobility',
    reportingPoint: 'Shillong Police Bazar / Sohra Cave Trailhead',
    priceInr: 3400,
    accentTone: 'teal',
    imageUrl: '/images/adventures/meghalaya-dawki.jpg',
    imageAlt: 'Crystal-clear Umngot river and suspension bridge surrounded by green hills in Dawki, Meghalaya',
    safetyNotes: [
      'Petzl headlamps, caving helmets & non-slip aqua shoes supplied',
      'Dedicated local Khasi guides & water-rescue certified spotters',
      'Depth-checked cliff-jump ledges (5m, 10m & 15m progression)',
    ],
    highlights: [
      'Crystal-clear transparent river kayaking at Shnongpdeng',
      'Guided 2 km subterranean limestone cave crawl & waterfalls',
      '3-tier cliff jump plunge (5m, 10m, 15m) into emerald pools',
      'Authentic Khasi guides & conservation-safe small groups',
    ],
    itinerary: [
      {
        step: '01',
        title: 'Sohra Cave Trailhead Briefing',
        detail: 'Equip your Petzl headlamp, caving helmet, and grip boots with your Khasi spelunking guide.',
      },
      {
        step: '02',
        title: '2 km Limestone Caving Traverse',
        detail: 'Wedge through sculpted karst passages, wade ankle-deep streams, and admire crystal formations.',
      },
      {
        step: '03',
        title: 'Drive to Shnongpdeng, Dawki',
        detail: 'Scenic Khasi Hills descent to the transparent emerald banks of the Umngot River.',
      },
      {
        step: '04',
        title: 'River Kayaking & Progressive Cliff Jumps',
        detail: 'Paddle across glass-clear river channels and test your nerve on 5m, 10m, and 15m cliff ledges.',
      },
      {
        step: '05',
        title: 'Riverside Bonfire Tea & Wrap-Up',
        detail: 'Dry off by the suspension bridge with hot Khasi red tea before returning.',
      },
    ],
    inclusions: [
      'Guided limestone caving + Dawki kayaking & cliff jumping',
      'Petzl headlamp, helmet, PFD vest & paddle',
      'Local Khasi spelunking guide & water-safety spotter',
      'Village conservation & river entry permits',
    ],
    exclusions: [
      'Inter-city transfers from Guwahati / Shillong (available on request)',
      'Meals & packed lunch along the Khasi trail',
      'Waterproof dry-bag rentals or GoPro clips',
    ],
    thingsToCarry: [
      'Quick-dry full-sleeve tee & trousers (protects knees in caves)',
      'Extra pair of dry clothes & towel for Dawki swim',
      'Non-slip trekking/water shoes with good tread',
      'Small daypack with 1.5L water & energy bars',
    ],
    faqs: [
      {
        question: 'When is the Umngot River at Dawki genuinely crystal clear?',
        answer:
          'October through April offers the famous glass-clear turquoise visibility after monsoon silt settles.',
      },
      {
        question: 'Is caving suitable for guests with mild claustrophobia?',
        answer:
          'We select wider limestone galleries (such as Arwah and Krem Mawmluh segments) with tall vaulted ceilings; tighter crawlways are always optional.',
      },
      {
        question: 'Are cliff jumps mandatory?',
        answer:
          'Not at all—cliff jumps start at a friendly 5m ledge and are completely optional while kayaking and snorkeling remain open to all.',
      },
    ],
    coordinates: { lat: 25.2702, lng: 91.7323 },
  },
  {
    id: 'gulmarg-gondola-skiing',
    hubId: 'gulmarg',
    dioramaType: 'paragliding',
    title: 'Gulmarg Phase-II Powder Skiing',
    subtitle: "Carve deep Himalayan powder from Asia's highest 3,980m Gondola ridge",
    overview:
      "Ride the iconic Gulmarg Gondola up to Kongdoori (Phase I) and Apharwat Peak (Phase II at 3,980m)—one of the highest lift-served ski terrains in the world. Tailored to your skill level with IISG-certified instructors, carve untracked Himalayan dry powder bowls or learn effortless parallel turns on groomed pine-lined alpine runs.",
    location: 'Apharwat Peak, Gulmarg',
    state: 'Kashmir',
    hubCode: 'GUL',
    category: 'Snow',
    difficulty: 'Challenging',
    thrillRating: 5,
    duration: 'Full Day Session',
    bestSeason: 'Dec – Mar',
    elevationOrDepth: '3,980m Alpine Bowl',
    ageLimit: '12 – 55 Years',
    weightLimit: 'Gear calibrated to height & weight',
    reportingPoint: 'Gulmarg Gondola Base Station & Gear Chalet',
    priceInr: 6800,
    accentTone: 'orange',
    imageUrl: '/images/adventures/gulmarg-skiing.jpg',
    imageAlt: 'Snow-covered mountain slopes and evergreen pine trees at Kongdoori in Gulmarg, Kashmir',
    safetyNotes: [
      'IISG-certified ski & snowboard instructors with avalanche transceivers',
      'Phase-I beginner slope & Phase-II backcountry track options',
      'Full Rossignol / Burton ski, boot, pole & helmet kit included',
    ],
    highlights: [
      'Gondola Phase I & II ascent to 3,980m Apharwat crest',
      'Deep Himalayan dry powder bowls & pine-glade runs',
      'Custom DIN-calibrated Rossignol / Burton ski & boot kit',
      'Slope-side steaming Kashmiri Kahwa break included',
    ],
    itinerary: [
      {
        step: '01',
        title: 'Gear Calibration at Base Chalet',
        detail: 'Match ski length, boot flex, bindings, and helmet size to your height, weight, and skill level.',
      },
      {
        step: '02',
        title: 'Gondola Ascent to Kongdoori & Apharwat',
        detail: 'Board the Gulmarg Gondola past snow-laden deodar pines up toward the 3,980m alpine bowl.',
      },
      {
        step: '03',
        title: 'Morning Technique & Powder Runs',
        detail: 'First-timers master snowplow & turns at Kongdoori; intermediate skiers drop Apharwat bowls.',
      },
      {
        step: '04',
        title: 'Kashmiri Kahwa & Alpine Lunch Break',
        detail: 'Warm up at a high-altitude ridge hut with saffron Kahwa and panoramic Pir Panjal views.',
      },
      {
        step: '05',
        title: 'Afternoon Descent & Gear Return',
        detail: 'Carve the long forest run back toward Gulmarg bowl and wrap up by 4:00 PM.',
      },
    ],
    inclusions: [
      'Full-day IISG-certified ski or snowboard instructor',
      'Rossignol / Burton skis, boots, poles & ski helmet',
      'Avalanche safety briefing & slope transceiver (Phase II)',
      'Slope-side hot Kashmiri Kahwa break',
    ],
    exclusions: [
      'Gulmarg Gondola Phase I / II lift pass tickets (booked by slot)',
      'Snow jacket, ski pants & UV goggles (available to rent on-site)',
      'Personal meals and Srinagar airport transfers',
    ],
    thingsToCarry: [
      'Waterproof ski jacket, snow pants & thermal base layers',
      'Polarized UV ski goggles or snow sunglasses',
      'Waterproof insulated gloves & high-SPF sunblock',
      'Long ski socks (avoid short ankle socks inside ski boots)',
    ],
    faqs: [
      {
        question: 'Can complete beginners join this Gulmarg ski session?',
        answer:
          'Yes! Beginners start on gentle Phase-I Kongdoori slopes with 1-on-1 instructor coaching, while seasoned skiers tackle Phase-II Apharwat powder bowls.',
      },
      {
        question: 'Are Gondola lift tickets included?',
        answer:
          'Gondola tickets are government-regulated by slot ID and billed separately at actuals, though we help coordinate your exact morning slot.',
      },
      {
        question: 'Can I choose snowboarding instead of skiing?',
        answer:
          'Yes, just note Snowboarding under your experience preferences or at base check-in and we fit a Burton board setup.',
      },
    ],
    coordinates: { lat: 34.0484, lng: 74.3805 },
  },
  {
    id: 'meghalaya-nohkalikai-rappel',
    hubId: 'meghalaya',
    dioramaType: 'bungee',
    title: 'Nohkalikai Cliff Rappel & Gorge Trek',
    subtitle: 'Descend dramatic basalt cliff faces overlooking India’s tallest plunge waterfall',
    overview:
      'Step off the lush Khasi Plateau rim above Sohra (Cherrapunji) for a heart-pounding dual-rope rappel down sheer basalt cliff faces overlooking the 340-meter Nohkalikai cascade—India’s tallest plunge waterfall. Guided by UIAA-certified mountaineering instructors, combine technical abseiling with a misty canyon ridge trek.',
    location: 'Sohra (Cherrapunji)',
    state: 'Meghalaya',
    hubCode: 'SHL',
    category: 'Extreme',
    difficulty: 'Challenging',
    thrillRating: 4,
    duration: '5 Hours',
    bestSeason: 'Oct – Mar',
    elevationOrDepth: '340m Waterfall Rim',
    ageLimit: '14 – 50 Years',
    weightLimit: '40 kg – 100 kg',
    reportingPoint: 'Nohkalikai Viewpoint Trailhead, Sohra',
    priceInr: 4200,
    accentTone: 'teal',
    imageUrl: '/images/adventures/meghalaya-nohkalikai.jpg',
    imageAlt: 'Nohkalikai waterfall plunging down steep green basalt cliffs into a turquoise pool in Cherrapunji',
    safetyNotes: [
      'UIAA-certified dual-rope rappel anchors & Petzl descenders',
      'Certified Khasi mountaineering instructors & spotter belay',
      'Weather-cleared cliff ledges with full harness & helmet kit',
    ],
    highlights: [
      'Guided cliff-edge rappel beside India’s tallest 340m cascade',
      'UIAA dual-rope belay safety redundancy throughout descent',
      'Panoramic Khasi Plateau forest ridge & viewpoint trek',
      'Turquoise plunge-pool canyon overlook stops',
    ],
    itinerary: [
      {
        step: '01',
        title: 'Sohra Trailhead Meet & Gear Check',
        detail: 'Check in at the Nohkalikai rim station and fit your UIAA climbing harness, gloves, and helmet.',
      },
      {
        step: '02',
        title: 'Practice Slope & Brake Technique',
        detail: 'Learn Petzl descender control, body posture, and top-belay safety rules on a gentle training boulder.',
      },
      {
        step: '03',
        title: 'Forest Ridge Trek to Rappel Anchor',
        detail: 'Hike 35 minutes along emerald plateau trails to the dramatic canyon cliff anchor.',
      },
      {
        step: '04',
        title: 'Dual-Rope Basalt Cliff Rappel',
        detail: 'Lean back over the chasm and abseil steadily down 45m of rock face overlooking the waterfall mist.',
      },
      {
        step: '05',
        title: 'Canyon Ascent & Tea Wrap-Up',
        detail: 'Ascend the trail steps back to the rim plateau for hot ginger tea and certificate signing.',
      },
    ],
    inclusions: [
      'UIAA-certified dual-rope cliff rappel & guided canyon trek',
      'Climbing harness, Petzl descender, rappel gloves & helmet',
      'Top-belay safety instructor & bottom spotter marshal',
      'Hot local ginger tea & participation badge',
    ],
    exclusions: [
      'Vehicle transfers from Shillong to Sohra',
      'Optional action-cam chest mount video package',
      'Personal packed lunch & rain poncho',
    ],
    thingsToCarry: [
      'High-traction hiking shoes (basalt rock can be damp)',
      'Flexible athletic pants & breathable long-sleeve shirt',
      'Light wind/rain shell & 1L drinking water',
      'Hair tie & valid photo ID',
    ],
    faqs: [
      {
        question: 'Do I need prior rock climbing experience to rappel?',
        answer:
          'No prior climbing is needed. You complete a hands-on practice descent first, and our instructor holds an independent safety belay line on you at all times.',
      },
      {
        question: 'What if mist or heavy rain rolls over Cherrapunji?',
        answer:
          'Light mist adds dramatic atmosphere, while heavy rain or lightning pauses cliff operations with a free reschedule or full refund.',
      },
      {
        question: 'Is there a weight or height requirement?',
        answer:
          'Participants must be 14+ years old and weigh between 40 kg and 100 kg so harnesses and descenders engage smoothly.',
      },
    ],
    coordinates: { lat: 25.2702, lng: 91.7323 },
  },
  {
    id: 'himachal-spiti-traverse',
    hubId: 'bir-billing',
    dioramaType: 'paragliding',
    title: 'Pin Valley High-Altitude Ridge Trek',
    subtitle: 'Cross stark trans-Himalayan mountain passes & alpine meadows in Himachal',
    overview:
      'Bridge lush green Kangra divides and the moonlit trans-Himalayan desert of Spiti on this 4-day high-altitude alpine traverse up to 4,280m. Guided by IMF-certified mountain leaders with daily pulse-oximeter checks and 4-season camps, trek across glacial moraines, wildflower meadows, and towering snow-dusted ridgelines.',
    location: 'Pin Valley & Kangra Divide',
    state: 'Himachal Pradesh',
    hubCode: 'BIR',
    category: 'Land',
    difficulty: 'Challenging',
    thrillRating: 4,
    duration: '4 Days / 3 Nights',
    bestSeason: 'Jun – Sep',
    elevationOrDepth: '4,280m Alpine Pass',
    ageLimit: '15 – 55 Years',
    weightLimit: 'Trek fitness · Basic medical check',
    reportingPoint: 'Bir / Manali Base Trailhead Hub (7:00 AM)',
    priceInr: 9800,
    accentTone: 'orange',
    imageUrl: '/images/adventures/himachal-spiti.jpg',
    imageAlt: 'High-altitude Pin Valley mountain corridor with snow-dusted ridges under crisp blue sky in Himachal Pradesh',
    safetyNotes: [
      'IMF-certified mountain guides with pulse-oximeter & satellite SOS',
      'Gradual altitude staging with insulated 4-season alpine tents',
      'Emergency evacuation jeep support at base trailhead',
    ],
    highlights: [
      'Cross a 4,280m trans-Himalayan ridge pass into Pin Valley',
      'Camp across emerald alpine meadows & glacial moraine lakes',
      'IMF-certified lead guides with pulse-oximeter & satellite SOS',
      'Freshly cooked high-altitude mountain meals at every camp',
    ],
    itinerary: [
      {
        step: '01',
        title: 'Trailhead Drive & Meadow Base Camp',
        detail: 'Transfer from Bir/Manali hub to trailhead, hike 3 hours through pine woods to Base Camp (3,100m).',
      },
      {
        step: '02',
        title: 'Acclimatization Ridge Hike',
        detail: 'Ascend alpine pastures past shepherd stone huts, monitoring SpO2 and hydrating well.',
      },
      {
        step: '03',
        title: '4,280m Pass Summit & Spiti Overlook',
        detail: 'Pre-dawn push across snow-dusted moraine to the pass crest overlooking stark Pin Valley peaks.',
      },
      {
        step: '04',
        title: 'Descend to Pin River Valley',
        detail: 'Follow crystal meltwater streams down to Mudh/Sagnam roadhead for hot tea and return.',
      },
    ],
    inclusions: [
      '3 nights insulated 4-season alpine tents & sleeping bags',
      'All freshly cooked vegetarian mountain meals & hot soups',
      'IMF-certified mountain guide, kitchen crew & mule/porter support',
      'Forest/wildlife camping permits & oxygen/SOS medical kit',
    ],
    exclusions: [
      'Personal backpack offloading (available at nominal per-day fee)',
      'Transport beyond base hub pickup/drop point',
      'Personal trekking poles, headlamp & snacks',
    ],
    thingsToCarry: [
      'Ankle-support waterproof trekking boots (broken in)',
      '50L backpack with rain cover + insulated fleece & down jacket',
      'UV sunglasses, wool cap, quick-dry socks & headlamp',
      '2L hydration bottles & personal blister/first-aid kit',
    ],
    faqs: [
      {
        question: 'How tough is the 4,280m pass crossing?',
        answer:
          'Expect 5–7 hours of steady uphill and moraine trekking on summit day. A steady aerobic base (jogging 4–5 km comfortably) makes the climb very enjoyable.',
      },
      {
        question: 'Is there mobile connectivity on the Pin Valley traverse?',
        answer:
          'Connectivity drops after Base Camp, so our IMF lead guide carries a two-way satellite SOS communicator for emergency coordination.',
      },
      {
        question: 'Can we rent trekking poles or jackets at the hub?',
        answer:
          'Yes, trekking boots, poles, and down jackets can be reserved at our Bir base office prior to departure.',
      },
    ],
    coordinates: { lat: 32.0434, lng: 76.7161 },
  },
];

export const ALL_CATEGORIES: readonly ('All' | AdventureCategory)[] = [
  'All',
  'Air',
  'Water',
  'Land',
  'Snow',
  'Extreme',
];

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
