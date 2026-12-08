// Home page content, taken from the original site.

// The banner photo: a wide one for tablets and up, a portrait one for phones.
export const HERO = {
  desktop: { src: '/uploads/2026/01/Self-Main-scaled.jpg', width: 2560, height: 1124 },
  mobile: { src: '/uploads/2026/01/Self-Adhyatm-1-scaled.jpg', width: 1477, height: 2560 },
  alt: 'The Divinee Asstitva consultation centre',
};

// Product rows. Each shows the category's "featured" products first, then its newest.
export const ROWS = {
  rudraksha: { title: 'Rudraksha Products', category: 'rudraksha' },
  gems: { title: 'Gems Products', category: 'gems', muted: true },
  crystals: { title: 'Crystal Products', category: 'crystals', perPage: 10 },
  spiritual: { title: 'Spiritual Connect', category: 'spiritual-connect', muted: true },
  moreGems: { title: 'Gems Products Collections', category: 'gems', page: 2 },
};

// Shown beside the crystal products, counting down to the end of the current week.
export const DEAL = {
  title: '1 Mukhi Rudraksha',
  note: 'Hurry up, sale on!',
  image: '/uploads/2026/03/1-scaled.png',
  to: '/product/1-mukhi-nepal-premium',
};

export const HOME_CATEGORIES = [
  { label: 'Rudraksha', slug: 'rudraksha', image: '/uploads/2026/01/G10A66_1_2.png' },
  { label: 'Gems', slug: 'gems', image: '/uploads/2026/02/Mixed-Gems-9-Ratna_Feb2026.jpg' },
  { label: 'Crystals', slug: 'crystals', image: '/uploads/2026/02/Crystal-Main-Image-1-Feb2026.jpg' },
  { label: 'Vastu – a complete SCIENCE', slug: 'vastu', image: '/uploads/2026/01/28fb6fcf-4779-4a05-9599-579c6999c2be-1.jpg' },
  { label: 'Spiritual Connect', slug: 'spiritual-connect', image: '/uploads/2026/01/G10A69_1_2.png' },
];

export const PROMOS = [
  { title: '1 Mukhi Rudraksha', note: 'Min 15% Discount', slug: '1-mukhi', image: '/uploads/2026/03/1-scaled.png', tone: 'bg-[#efe8d8]' },
  { title: '2 Mukhi Rudraksha', note: 'Min 10% Discount', slug: '2-mukhi', image: '/uploads/2026/03/2.png', tone: 'bg-[#f4e8e6]' },
  { title: 'Shop Rudraksha', note: 'Min 20% Discount', slug: 'rudraksha', image: '/uploads/2026/01/G10A66_1_2.png', tone: 'bg-[#e8ebf6]' },
];

export const WHY_CHOOSE = [
  { title: 'Genuine Spiritual Solutions', text: 'We provide 100% authentic Rudraksha beads, natural gemstones, powerful crystals, and sacred spiritual items like Parad (Mercury) idols, Shaligram, and Shankh. Each product is carefully sourced, energized, and blessed to ensure maximum spiritual efficacy.' },
  { title: 'Harnessing the Power of Panch Tattva', text: 'Our remedies are rooted in the ancient science of the five elements—Earth, Water, Fire, Air, and Ether. By balancing these forces through Rudraksha Naturo Remedies, Crystal WoW healing, and sacred Malas, we help restore health, clarity and spiritual awakening.' },
  { title: 'Connect with Mahadev & Cosmic Consciousness', text: 'From Rudraksha beads blessed by Lord Shiva’s energy to sacred Parad idols and Shaligrams, every offering at Divinee Asstitva helps you tap into cosmic consciousness, divine protection and inner peace.' },
  { title: 'Customized for Your Unique Energy', text: 'Every individual is unique, and so are their planetary influences and chakra imbalances. Our experts give personalized consultations based on your zodiac sign, birth chart and energy field.' },
];

export const TESTIMONIALS = [
  { name: 'Shri Neeraj Garib', place: 'Mayur Vihar, New Delhi', image: '/uploads/2026/02/neeraj.jpg', text: 'The turmoil in TELECOM had taken the toll as I lost my well established job… very few options were featuring for a SENIOR corporate executive like me. Rudraksha Naturo Remedies changed that journey.' },
  { name: 'Shri Harsh AshokBhai Bhat', place: 'Ahmedabad, Gujarat', image: '/uploads/2026/02/harsh.jpg', text: 'For every HINDU who lives with the values of SANATAN DHARM & faith in Mahadev should adopt the most precious & pious element of Mahadev. The wearer of the RUDRAKSHA has to have complete faith in it as it has INFINITE POSITIVE energy.' },
  { name: 'Mrs. Veena Tak', place: '', image: null, text: 'Despite the medication in full swing, the pain continued… In the meanwhile I got connected with Shri Shailendra Singh & he advised the RUDRAKSHA NATURO Remedies to her.' },
];
