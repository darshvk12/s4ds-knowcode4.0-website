// ─────────────────────────────────────────────────────────────
//  EDIT THIS FILE to update the site. Leave a value as '' or null
//  until it is confirmed: the page then says "announced soon".
// ─────────────────────────────────────────────────────────────
export const config = {
  // e.g. 'https://knowcode-4.devfolio.co/overview'. While empty, every
  // register button points to Instagram instead.
  registerUrl: '',
  abstractUrl: '',                 // Google Form for idea abstracts
  whatsappUrl: '',                 // 4.0 participants' group invite link

  dates: '22 to 24 January 2027',
  startsAt: '2027-01-22',          // day 1. Add a time once confirmed ('2027-01-22T12:00:00+05:30')
                                   // to turn the day count into a live countdown.
  prizePool: '₹1,00,000',
  // How the pool is shared: 1st, 2nd, 3rd. Confirmed for 4.0, same as KnowCode 3.0.
  // If it ever changes, set prizeSplitConfirmed to false until the new split is final.
  prizeSplit: [50000, 30000, 20000],
  prizeSplitConfirmed: true,
  venue: 'KJSIT, Sion, Mumbai',
  address: 'Somaiya Ayurvihar Complex, Eastern Express Highway, near Everard Nagar, Sion (East), Mumbai 400022',

  // The three season 4 tracks.
  // `scene` is the pixel animation: cloud, ai, data, chain, xr, web or sec.
  tracks: [
    { name: 'Community Wellbeing', text: '', scene: 'ai' },
    { name: 'Automation & Industrial Productivity', text: '', scene: 'web' },
    { name: 'Explainable AI', text: '', scene: 'cloud' },
  ],

  instagram: 'https://www.instagram.com/kjsit.s4ds/',
  linkedin: 'https://www.linkedin.com/company/145646138/',
  website: 'https://s4ds.kjsieit.in/',
  email: 'community.s4ds@somaiya.edu',

  // FAQ answers and entry steps come from KnowCode 3.0's Devfolio page.
  // Check them in src/content.js, then set this to true.
  faqConfirmed: false,

  // Carried over from KnowCode 3.0. Set scheduleConfirmed to true once
  // the 4.0 times are final. `h` = hours since midnight at the start of day 1.
  scheduleConfirmed: false,
  schedule: [
    { h: 12,   title: 'Reporting',         note: 'Check in and collect your kit.' },
    { h: 16,   title: 'Round 1 begins',    note: 'Clocks start. Build the first version.' },
    { h: 32,   title: 'Round 1 ends',      note: 'Submissions close.' },
    { h: 35.5, title: 'Results announced', note: 'The shortlist for round 2 goes up.' },
    { h: 36,   title: 'Round 2 begins',    note: 'Finalists keep building.' },
    { h: 56,   title: 'Round 2 ends',      note: 'Code freeze. Final commits only.' },
    { h: 57,   title: 'Closing ceremony',  note: 'Winners go on the high-score table.' },
  ],
};
