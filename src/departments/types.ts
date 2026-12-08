export type Department = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  leaderName: string;
  leaderMemberId: string | null;
  leaderUserId?: string | null;
  activities: string[];
  image: string | null;
  hue: string | null;
  isPublic: boolean;
  archived: boolean;
  pendingRequests?: number;
};

export type DepartmentMember = { id: string; firstName: string; lastName: string };
