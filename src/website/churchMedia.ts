export const uploads = 'https://rccgsouthampton.org/wp-content/uploads';

export const albums = [
  ['2022 International Sunday', '2022IntlSunday-279.jpg', '1'],
  ['2022 Baptism', '2022_Baptism-115.jpg', '5'],
  ['2022 Mothers Day', '2022_Mothers-107.jpg', '3'],
  ['2022 Just Praise', 'JustPraise-181.jpg', '4'],
  ['16th Year Anniversary', 'OOL_16th-169.jpg', '6'],
];

/** The church's leaders, in the order they're shown. Only the parish pastor has a role under their name. Photos are cropped to 4:5 at 800 × 1000. */
export const leaders: { name: string; role?: string; image: string }[] = [
  { name: 'Pastor Temi Oloruntuyi', role: 'Parish Pastor', image: 'pst-temi.jpg' },
  { name: 'Pastor Yemi Oloruntuyi', image: 'mummy-pastor.jpg' },
  { name: 'Pastor Olateju Coker', image: 'pst-coker.jpg' },
  { name: 'Pastor Sunday Ebeye', image: 'pst-ebeye.jpg' },
  { name: 'Pastor Morenikeji Bello', image: 'pst-bello.jpg' },
  { name: 'Deacon Ife Abimbola', image: 'dcn-ife-abimbola.jpg' },
  { name: 'Deaconess Tosin Abimbola', image: 'dcns-tosin-abimbola.jpg' },
  { name: 'Minister Toriola Coker', image: 'min-toriola.jpg' },
  { name: 'Dr. Ayo Itobi', image: 'dr-ayo-itobi.jpg' },
  { name: 'Dr. Emmanuel Ekpo', image: 'dr-ekpo.jpg' },
  { name: 'Dr. Solomon Oladele', image: 'dr-oladele.jpg' },
].map((leader) => ({ ...leader, image: `/assets/leaders/${leader.image}` }));
