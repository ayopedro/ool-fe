import type { ChurchProfile } from '../settings/churchProfile';

/**
 * What the site shows until the church profile loads (or if it can't). Admins change the real
 * details in Church settings.
 */
export const fallbackProfile: ChurchProfile = {
  name: 'Oasis of Life',
  formalName: 'RCCG Oasis of Life',
  venueName: 'Oasis of Life Centre',
  streetAddress: '118-120 Lodge Road',
  town: 'Southampton',
  postcode: 'SO14 6QS',
  email: 'info@rccgsouthampton.org',
  phone: '+44 (0) 2382549777',
  mapUrl:
    'https://www.google.com/maps/search/?api=1&query=Oasis%20of%20Life%20Centre%2C%20118-120%20Lodge%20Road%2C%20Southampton%20SO14%206QS',
  foundedYear: 2006,
  address: 'Oasis of Life Centre, 118-120 Lodge Road, Southampton SO14 6QS',
  services: [
    {
      name: 'Sunday Services',
      day: 'Sundays',
      times: ['9:00am - 10:45am', '11:00am - 1:00pm'],
      online: true,
      note: null,
    },
    {
      name: 'Midweek Service',
      day: 'Wednesdays',
      times: ['7:00pm - 8:00pm'],
      online: true,
      note: null,
    },
    {
      name: 'Prayer Hour',
      day: 'Fridays',
      times: ['6:00pm - 7:00pm'],
      online: true,
      note: null,
    },
  ],
};

/** The church's social media pages, shown in the website footer. One left empty is not shown. */
export const socialLinks: {
  network: 'facebook' | 'instagram' | 'youtube';
  label: string;
  url: string;
}[] = [
  {
    network: 'facebook',
    label: 'Facebook',
    url: 'https://www.facebook.com/profile.php?id=100064797903705',
  },
  {
    network: 'instagram',
    label: 'Instagram',
    url: 'https://www.instagram.com/rccgoasisoflife/',
  },
  {
    network: 'youtube',
    label: 'YouTube',
    url: 'https://www.youtube.com/@rccgoasisoflifesouthampton5320',
  },
];
