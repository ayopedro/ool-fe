export type Gender = 'MALE' | 'FEMALE' | 'UNSPECIFIED'
export type Member = {
  id: string
  firstName: string
  lastName: string
  name: string
  /** Null when the member chose not to share it (admins and the member always see it). */
  email: string | null
  phone: string | null
  gender: Gender
  ageBand: string | null
}

export type OwnMember = Member & {
  dateOfBirth: string | null
  ageVisible: boolean
  weddingDate?: string | null
  celebrationsVisible?: boolean
  emailVisible?: boolean
  phoneVisible?: boolean
}

export type MemberPage = {
  data: Member[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}
