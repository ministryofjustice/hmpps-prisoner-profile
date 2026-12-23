import PrisonApiAddressUsage from './AddressUsage'
import PrisonApiTelephone from './Telephone'

export default interface PrisonApiAddress {
  addressId?: number
  addressType?: string
  flat?: string
  premise?: string
  street?: string
  locality?: string
  town?: string
  postalCode?: string
  county?: string
  country?: string
  comment?: string
  primary: boolean
  mail: boolean
  noFixedAddress: boolean
  startDate?: string
  endDate?: string
  phones?: PrisonApiTelephone[]
  addressUsages?: PrisonApiAddressUsage[]
}
