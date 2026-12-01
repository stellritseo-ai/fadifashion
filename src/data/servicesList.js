export function parseServiceTitle(rawTitle = '') {
  const cleaned = rawTitle.trim();
  const colonIdx = cleaned.indexOf(':');
  if (colonIdx !== -1) {
    const name = cleaned.slice(0, colonIdx).trim();
    const price = cleaned.slice(colonIdx + 1).trim();
    return { fullTitle: cleaned, name, price };
  }
  return { fullTitle: cleaned, name: cleaned, price: '' };
}

export const ALL_SERVICES = [
  'African Hair Braiding',
  'Hair Styling',
  'Cornrow Braiding Services',
  'Knotless Braiding Services',
  'Goddess Knotless : $180+',
  'Single Braid Natural Hair : $60',
  '18 Inch Boho Knotless : $190',
  'French Curls : $180+',
  '18" Senegalese Twist : $190+',
  '20" Senegalese Twist : $200+',
  'Inter Loc : $300+',
  '14" Knotless Braids Medi : $180',
  '16" Box Braid Medium : $180+',
  'Single Braids : $60',
  '20" Knotless Braids Medi : $220+',
  'Senegalese Twist',
  'French Box Braids',
  '20" Box Braid',
  'Faux Locks',
  'Two Strand Twist Long',
  'Cornrows Natural Hair Men',
  'Dread Loc Retwist',
  'Starter Dreadlocks',
  'Passion Twist & Kinky Twist',
  '16 Inch Goddess Braids',
  'Wash and Deep Condition',
  '18 Inch Goddess Braids Me.',
  'Fulani Braid (Depends on L.)',
  'Hair Wash and Blowdryer',
  'Cornrows for Under a Wig.',
  'Haft Knotless Stitch',
  'Kids Braid with Extensions',
  '2 Feeding Braid',
  'Kids Braid Natural Hair',
  'Butterfly Braids',
  'Boho Knotless Bob Box Bra.',
  'Small Cornrows Ponytail',
];

export const TIME_SLOTS = [
  '9:30 AM',
  '10:30 AM',
  '11:30 AM',
  '12:30 PM',
  '1:30 PM',
  '2:30 PM',
  '3:30 PM',
  '4:30 PM',
  '5:30 PM',
  '6:30 PM',
  '7:30 PM',
];
