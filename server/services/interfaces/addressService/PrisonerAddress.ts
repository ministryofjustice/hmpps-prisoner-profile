export interface PrisonerAddress {
  addressId: string
  primaryAddress: boolean
  postalAddress: boolean
  noFixedAbode?: boolean
  startDate?: string
  endDate?: string
  postcode?: string
  subBuildingName?: string
  buildingName?: string
  buildingNumber?: string
  thoroughfareName?: string
  dependentLocality?: string
  postTown?: string
  county?: string
  country?: string
  countryCode?: string
  uprn?: string
  comment?: string
}
