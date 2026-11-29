// stories.mjs — the day's news as DATA, read by render.mjs.
//
// Every line traces to one named source, verified against live reporting
// on 29 Nov 2026 (AP / Reuters / AFP / Xinhua / USGS / CEC / F1 / RFE-RL).
// Confidence: OFFICIAL = government / court / official data;
// CONFIRMED = reported by two or more wires; REPORTED = single-source
// reporting; CLAIM = one side's claim, not independently verified.
// All events happened, or were first reported, on Sat 28 Nov 2026.
// lat/lon place each story's pin on the mini world map. utc is the
// story's time in UTC where it is known (used by the timeline strip).

export const META = {
  date: 'SATURDAY 28 NOVEMBER 2026',
  edition: 'WORLD EDITION',
  masthead: 'The World Today',
  totalStories: 30,
};

// --- Six featured stories -------------------------------------------------
export const FEATURED = [
  {
    n: 1,
    region: 'AFGHANISTAN',
    topic: 'DISASTER',
    conf: 'OFFICIAL',
    head: 'School blast kills 10, wounds 110',
    deck: 'An explosion at a depot beside a primary school in Asadabad, Kunar, killed 10 people and wounded 110 more, most of them children. Officials blame negligence at a mining explosives store.',
    src: 'AP',
    lat: 35.0,
    lon: 71.1,
    utc: '05:30',
  },
  {
    n: 2,
    region: 'UKRAINE',
    topic: 'WAR',
    conf: 'CLAIM',
    head: 'Near-record drone night over Ukraine',
    deck: 'Russia claims it downed 1,246 Ukrainian drones overnight, one of its highest tallies of the war. At least 10 civilians were killed across Ukraine, and Kyiv says it is ready for a Black Sea ceasefire.',
    src: 'AP',
    lat: 50.45,
    lon: 30.52,
    utc: null,
  },
  {
    n: 3,
    region: 'TAIWAN',
    topic: 'ELECTION',
    conf: 'OFFICIAL',
    head: 'Taiwan splits its vote, DPP gains',
    deck: 'The KMT held Taipei and took 11 of 22 mayoral races, but the ruling DPP doubled its haul to 10, retaking Taichung after eight years. Voters also backed nuclear power. China sent 33 planes and 8 ships around the island.',
    src: 'REUTERS',
    lat: 23.7,
    lon: 121.0,
    utc: '08:00',
  },
  {
    n: 4,
    region: 'SPAIN',
    topic: 'ELECTION',
    conf: 'REPORTED',
    head: 'Spain votes on Sunday',
    deck: 'Spain votes tomorrow: the PP leads the polls, Vox third and likely kingmaker after eight years of Sanchez.',
    src: 'REUTERS',
    lat: 40.4,
    lon: -3.7,
    utc: null,
  },
  {
    n: 5,
    region: 'AUSTRALIA',
    topic: 'POLITICS',
    conf: 'CONFIRMED',
    head: 'Victoria flips after 12 years',
    deck: "Jess Wilson, 36, will be Victoria's first elected female premier after the coalition's landslide. Premier Ben Carroll lost his own seat.",
    src: 'REUTERS',
    lat: -37.8,
    lon: 145.0,
    utc: null,
  },
  {
    n: 6,
    region: 'MYANMAR',
    topic: 'CONFLICT',
    conf: 'REPORTED',
    head: 'Wedding strike kills 21',
    deck: 'A wedding strike in Moe Bye killed 21 including five children. A Rakhine market strike killed nine more; a Magway school strike killed 29.',
    src: 'AFP',
    lat: 19.9,
    lon: 97.1,
    utc: null,
  },
];

// --- Also on Saturday: 24 more dated stories ------------------------------
// text: one line, sentence case, kept short so it fits one line per column.
export const ALSO = [
  { n: 7, region: 'USA', conf: 'CONFIRMED', text: "Macy's 100th parade steps off in New York", src: 'AP', lat: 40.7, lon: -74.0 },
  { n: 8, region: 'USA', conf: 'CONFIRMED', text: 'Black Friday online sales: a record $13.1bn', src: 'REUTERS', lat: 39.0, lon: -98.0 },
  { n: 9, region: 'USA', conf: 'OFFICIAL', text: 'Magnitude 5.0 quake rattles Los Angeles', src: 'USGS', lat: 34.0, lon: -118.5 },
  { n: 10, region: 'GREECE', conf: 'OFFICIAL', text: 'About 1,000 migrants rescued off Crete', src: 'REUTERS', lat: 35.2, lon: 24.8 },
  { n: 11, region: 'ALBANIA', conf: 'CONFIRMED', text: 'Student protest turns violent in Tirana', src: 'REUTERS', lat: 41.3, lon: 19.8 },
  { n: 12, region: 'SPACE', conf: 'OFFICIAL', text: 'Shenzhou crews complete Tiangong handover', src: 'XINHUA', lat: 39.9, lon: 116.4 },
  { n: 13, region: 'SPORT', conf: 'CONFIRMED', text: 'All Blacks beat England 26-8 at Twickenham', src: 'REUTERS', lat: 51.5, lon: -0.1 },
  { n: 14, region: 'SPORT', conf: 'CONFIRMED', text: 'Russell takes Qatar GP pole in 1:21.695', src: 'REUTERS', lat: 25.5, lon: 51.5 },
  { n: 15, region: 'SPORT', conf: 'CONFIRMED', text: 'Piastri wins Qatar sprint, keeps title alive', src: 'F1', lat: 25.5, lon: 51.5 },
  { n: 16, region: 'FALKLANDS', conf: 'OFFICIAL', text: "Sea court rejects Argentina's oil bid, 18-3", src: 'REUTERS', lat: -51.7, lon: -57.8 },
  { n: 17, region: 'ISRAEL', conf: 'CONFIRMED', text: 'Netanyahu offers Eisenkot first turn as PM', src: 'REUTERS', lat: 31.8, lon: 35.2 },
  { n: 18, region: 'SPORT', conf: 'CONFIRMED', text: 'Wales thrash Japan 40-10 in autumn finale', src: 'TIMES', lat: 51.5, lon: -0.1 },
  { n: 19, region: 'SPORT', conf: 'CONFIRMED', text: "Brentford stun Man Utd 4-0 at Old Trafford", src: 'REUTERS', lat: 53.5, lon: -2.2 },
  { n: 20, region: 'SPORT', conf: 'CONFIRMED', text: 'Leeds beat Coventry 3-0; Longstaff scores twice', src: 'REUTERS', lat: 53.8, lon: -1.5 },
  { n: 21, region: 'SPORT', conf: 'CONFIRMED', text: 'Ipswich hold Aston Villa 2-2 at Portman Road', src: 'REUTERS', lat: 52.1, lon: 1.2 },
  { n: 22, region: 'FRANCE', conf: 'OFFICIAL', text: '44,500 march across France over living costs', src: 'REUTERS', lat: 48.85, lon: 2.35 },
  { n: 23, region: 'MIDEAST', conf: 'CONFIRMED', text: 'Eight nations urge Palestinian Authority polls', src: 'REUTERS', lat: 31.9, lon: 35.2 },
  { n: 24, region: 'EU', conf: 'OFFICIAL', text: 'EU delays hybrid emissions rating to 2030', src: 'REUTERS', lat: 50.85, lon: 4.35 },
  { n: 25, region: 'MIDEAST', conf: 'REPORTED', text: 'Iran urges Iraq to reject US interference', src: 'REUTERS', lat: 33.3, lon: 44.4 },
  { n: 26, region: 'SPAIN', conf: 'REPORTED', text: 'Fourteen found dead on migrant boat off Canaries', src: 'REUTERS', lat: 28.3, lon: -16.6 },
  { n: 27, region: 'TAIWAN', conf: 'OFFICIAL', text: 'Nuclear referendum passes: 7.43m vote yes', src: 'CEC', lat: 23.7, lon: 121.0 },
  { n: 28, region: 'SPORT', conf: 'CONFIRMED', text: 'Stenshorne wins Qatar F2 sprint by 10 seconds', src: 'FIA', lat: 25.5, lon: 51.5 },
  { n: 29, region: 'INDIA', conf: 'REPORTED', text: 'India warns inflation may pick up on supplies', src: 'REUTERS', lat: 28.6, lon: 77.2 },
  { n: 30, region: 'UKRAINE', conf: 'REPORTED', text: 'Ukraine says it hit refineries deep in Russia', src: 'RFE/RL', lat: 47.2, lon: 39.7 },
];

// --- The day in UTC --------------------------------------------------------
export const TIMELINE = [
  { utc: '05:30', label: 'Kunar blast' },
  { utc: '08:00', label: 'Taiwan polls close' },
  { utc: '13:30', label: "Macy's parade" },
  { utc: '15:00', label: 'Brentford 4-0 Man Utd' },
  { utc: '17:30', label: 'LA quake M5.0' },
  { utc: '19:41', label: 'LA aftershock M4.5' },
];

// --- Date check: what was kept out, and why -------------------------------
export const DATECHECK = {
  title: 'DATE CHECK — SATURDAY ONLY',
  kept: '30 stories, all dated Sat 28 Nov 2026',
  excluded: [
    'Uganda Ebola trial — announced Fri 27',
    'Peru helicopter crash — Thu 26, confirmed Fri',
    'N. Korea nuclear tour — KCNA Thu 26',
    'Germany budget, Kenya verdict, MSF Gaza — Fri',
  ],
  note: 'Black Friday sales were Fri; only Adobe’s Sat figures count.',
};

export const CONF_KEY =
  'O OFFICIAL = GOVT / COURT DATA · C CONFIRMED = 2+ WIRES · R REPORTED = SINGLE SOURCE · K CLAIM = ONE SIDE ONLY';
