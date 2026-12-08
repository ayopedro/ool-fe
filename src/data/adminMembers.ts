export type MemberStatus = 'Active' | 'New' | 'Inactive';
export type SampleMember = {
  name: string;
  id: string;
  group: string;
  status: MemberStatus;
  email: string;
  phone: string | null;
  lastLogin: string | null;
  gender: 'Men' | 'Women' | 'Unspecified';
  ageBand: 'Under 18' | '18–24' | '25–34' | '35–44' | '45–54' | '55+' | 'Not provided';
};

export const sampleMembers: SampleMember[] = [
  {
    id: 'grace-adeyemi',
    name: 'Grace Adeyemi',
    group: 'Kingdom Builder',
    status: 'Active',
    email: 'grace.adeyemi@example.com',
    phone: '07700 900001',
    lastLogin: '2025-11-24T10:30:00Z',
    gender: 'Women',
    ageBand: '35–44',
  },
  {
    id: 'daniel-okafor',
    name: 'Daniel Okafor',
    group: 'Priest of the Lord',
    status: 'Active',
    email: 'daniel.okafor@example.com',
    phone: '07700 900002',
    lastLogin: '2025-11-23T09:15:00Z',
    gender: 'Men',
    ageBand: '45–54',
  },
  {
    id: 'esther-bello',
    name: 'Esther Bello',
    group: 'Choir & Worship',
    status: 'Active',
    email: 'esther.bello@example.com',
    phone: '07700 900003',
    lastLogin: '2025-11-20T14:00:00Z',
    gender: 'Women',
    ageBand: '25–34',
  },
  {
    id: 'samuel-obi',
    name: 'Samuel Obi',
    group: 'Real & Righteous',
    status: 'New',
    email: 'samuel.obi@example.com',
    phone: '07700 900004',
    lastLogin: null,
    gender: 'Men',
    ageBand: '18–24',
  },
  {
    id: 'ruth-mensah',
    name: 'Ruth Mensah',
    group: 'Blessed Generation',
    status: 'Inactive',
    email: 'ruth.mensah@example.com',
    phone: null,
    lastLogin: '2025-10-12T11:45:00Z',
    gender: 'Unspecified',
    ageBand: 'Not provided',
  },
];
