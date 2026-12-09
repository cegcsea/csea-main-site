import rawBearers from './bearers.js';

export const EXCHANGE_CATEGORIES = [
  'Chairpersons',
  'Gen Sec',
  'Contents',
  'Courses',
  'Design',
  'Events',
  'HR',
  'IR',
  'Logistics',
  'MNM',
  'QAC',
  'Tech',
  'CD',
];

function resolveCategory(person) {
  if (person.category && EXCHANGE_CATEGORIES.includes(person.category)) {
    return person.category;
  }

  const role = (person.designation || '').toLowerCase();

  if (role.includes('chairperson')) return 'Chairpersons';
  if (role.includes('general secretary')) return 'Gen Sec';
  if (role.includes('contents')) return 'Contents';
  if (role.includes('courses')) return 'Courses';
  if (role.includes('design')) return 'Design';
  if (role.includes('events')) return 'Events';
  if (role.includes('hr')) return 'HR';
  if (role.includes('industrial relations')) return 'IR';
  if (role.includes('logistics')) return 'Logistics';
  if (role.includes('marketing') || role.includes('media')) return 'MNM';
  if (role.includes('quality assurance')) return 'QAC';
  if (role.includes('tech')) return 'Tech';
  if (role.includes('community development')) return 'CD';

  return 'Chairpersons';
}

export const officeBearersList = rawBearers.map((person) => {
  const details = {};
  if (person.linkedin && person.linkedin !== '#') {
    details.linkedin = person.linkedin;
  }

  return {
    id: person.id,
    name: person.name,
    designation: person.designation,
    category: resolveCategory(person),
    image: person.imgUrl,
    ...(Object.keys(details).length > 0 ? { additionalDetails: details } : {}),
  };
});

export function getBearersByCategory(category) {
  if (!category) return officeBearersList;
  const seenIds = new Set();
  return officeBearersList.filter((member) => {
    if (member.category !== category || seenIds.has(member.id)) return false;
    seenIds.add(member.id);
    return true;
  });
}