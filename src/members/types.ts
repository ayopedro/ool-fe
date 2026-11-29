export type Gender = 'MALE' | 'FEMALE' | 'UNSPECIFIED'
export type Member = {
  id: string
  firstName: string
  lastName: string
  name: string
  email: string
  phone: string | null
  gender: Gender
  ageBand: string | null
}

export type OwnMember = Member & {
  dateOfBirth: string | null
  ageVisible: boolean
  weddingDate?: string | null
  celebrationsVisible?: boolean
}

export type MemberPage = {
  data: Member[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}
