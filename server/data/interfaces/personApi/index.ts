export interface PersonApiReferenceDataCode {
  code: string
  description: string
  active: boolean
}

export interface PersonRecord {
  // NB: non-exhaustive
  identifiers: {
    prisonNumbers: string[]
  }
  religion: {
    code: string | null
    description: string | null
  }
}

export interface ReligionHistoryItem {
  current: boolean
  religionCode: string
  religionDescription: string | null
  changeReasonKnown: boolean
  comments: string | null
  startDate: string
  endDate: string | null
  createUserId: string
  createDateTime: string
  modifyUserId: string | null
  modifyDateTime: string | null
  // NB: non-exhaustive
}

export interface UpdateReligionRequest {
  userId: string
  religionCode: string
  comment?: string | null
}

export interface PersonRecordAddressResponseDto {
  cprAddressId: string
  noFixedAbode?: boolean | null
  startDate?: string | null
  startDateTime?: string | null
  endDate?: string | null
  endDateTime?: string | null
  postcode?: string | null
  subBuildingName?: string | null
  buildingName?: string | null
  buildingNumber?: string | null
  thoroughfareName?: string | null
  dependentLocality?: string | null
  postTown?: string | null
  county?: string | null
  country?: string | null
  countryCode?: string | null
  uprn?: string | null
  status: {
    code: string | null
    description?: string | null
  }
  comment?: string | null
  typeVerified?: boolean | null
}

export interface PersonApiClient {
  // reference endpoints
  getReligionCodes(activeOnly?: boolean): Promise<PersonApiReferenceDataCode[]>

  // whole record endpoints
  getRecord(prisonerNumber: string): Promise<PersonRecord>

  // address endpoints
  getAddresses(prisonerNumber: string): Promise<PersonRecordAddressResponseDto[]>

  // religion endpoints
  getReligionHistory(prisonerNumber: string): Promise<ReligionHistoryItem[]>
  updateReligion(prisonerNumber: string, request: UpdateReligionRequest): Promise<void>
}
