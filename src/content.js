// Past seasons (from the KnowCode Devfolio pages and kjsit.somaiya.edu.in) and the FAQ.
export const seasons = [
  { n: 1, icon: 'heart', theme: 'Health Tech', when: '26 to 28 January 2024', text: '1,300 teams registered for the very first KnowCode.' },
  { n: 2, icon: 'leaf', theme: 'Sustainable Development', when: '24 to 26 January 2025', text: 'Code, create, conserve: 36 hours on a greener future.' },
  { n: 3, icon: 'cloud', theme: 'Software as a Service', when: '24 to 26 January 2026', text: 'The prize pool reached ₹1,00,000. Deadcode Labs took first.' },
  { n: 4, icon: 'stick', theme: 'Retro Arcade', when: '', text: 'New this year: three tracks to choose from. No high scores yet.' },
];
export const faqs = [
  ['Who can take part?', 'Any student who likes building things. KJSIT hosts, but teams from other colleges in India and abroad are welcome.'],
  ['How big can my team be?', '2 to 4 people.'],
  ['Does it cost anything?', 'Registration is free. Shortlisted teams pay a refundable ₹500 deposit, which you get back at check-in before the hackathon starts.'],
  ['How are teams selected?', 'By your abstract, resume, GitHub and LinkedIn.'],
  ['What will you provide?', 'Food, accommodation and high-speed internet. You bring the laptop and chargers.'],
  ['Can we use libraries and APIs?', 'Yes. External libraries, APIs and tools are allowed as long as they follow the rules.'],
  ['Will there be help if we get stuck?', 'Yes. The team is around to answer questions and support you throughout.'],
  ['Where is it?', 'K J Somaiya Institute of Technology, Sion, Mumbai. <a href="https://www.google.com/maps/search/?api=1&query=K+J+Somaiya+Institute+of+Technology+Sion+Mumbai" target="_blank" rel="noopener">Open in Google Maps</a>'],
];
// Ways to reach campus (from Somaiya's own directions pages). `from` and `mode` fill in the Google Maps link.
export const routes = [
  { id: 'chunabhatti', name: 'Harbour line', label: 'Chunabhatti', line: 'Get off at Chunabhatti', from: 'Chunabhatti railway station, Mumbai', mode: 'walking', text: 'Chunabhatti is the closest station to campus. It sits between Kurla and GTB Nagar, and you can walk from there.' },
  { id: 'sion', name: 'Central line', label: 'Sion', line: 'Get off at Sion', from: 'Sion railway station, Mumbai', mode: 'walking', text: 'Take a slow local to Sion. Campus is about 15 minutes on foot, or take a rickshaw from the station.' },
  { id: 'dadar', name: 'Via Dadar', label: 'Dadar', line: 'Change to a slow local', from: 'Dadar railway station, Mumbai', mode: 'transit', text: 'Change at Dadar for a Central line slow local to Sion, then walk about 15 minutes or take a rickshaw.' },
  { id: 'airport', name: 'Mumbai airport', label: 'Airport', line: 'Take a cab', from: 'Chhatrapati Shivaji Maharaj International Airport, Mumbai', mode: 'driving', text: 'Take a cab to Sion (East) and ask for Somaiya Hospital, the landmark next to campus.' },
  { id: 'road', name: 'By road', label: 'Highway', line: 'Eastern Express Highway', from: '', mode: 'driving', text: 'Campus is on the Eastern Express Highway, near Everard Nagar. Somaiya Hospital is the landmark to look for.' },
];
export const icons = {
  heart: ['..rr...rr..', '.rrrr.rrrr.', 'rrwrrrrrrrr', 'rwrrrrrrrrr', 'rrrrrrrrrrr', '.rrrrrrrrr.', '..rrrrrrr..', '...rrrrr...', '....rrr....', '.....r.....', '...........'],
  leaf: ['.......gggg', '.....gggggg', '.gg.ggggdgg', 'gggg.gggdg.', 'gdggg.gdgg.', 'ggdgg.dgg..', '.ggdg.d....', '...gdd.....', '.....d.....', '..bbbbbbb..', '...bbbbb...'],
  cloud: ['...........', '....www....', '...wwwww...', '.wwwwwwwww.', 'wwwwwwwwwww', 'wwwwwwwwwww', '.wwwwwwwww.', '...c.c.c...', '...c.c.c...', '..cc.c.cc..', '...........'],
  stick: ['....rrr....', '...rrrrr...', '...rwrrr...', '...rrrrr...', '....rrr....', '.....s.....', '.....s.....', '.....s.....', '.yyyyyyyyy.', 'yypyyyypyyy', 'yyyyyyyyyyy'],
};
