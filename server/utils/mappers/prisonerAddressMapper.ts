import type { AddressResponseDto as PersonIntegrationAddressResponseDto } from '../../data/interfaces/personIntegrationApi/personIntegrationApiClient'
import type { PersonRecordAddressResponseDto } from '../../data/interfaces/personApi'
import type { PrisonerAddress } from '../../services/interfaces/addressService/PrisonerAddress'

const numericStringRegex = /^[0-9]+$/i
const buildingNumberAtEndOfStringRegex = /^(.*?),? ([0-9]+)$/i

const getBuildingNumberForNomisAddress = (buildingNumber: string, buildingName: string): string => {
  const buildingNameIsTheBuildingNumber = !buildingNumber && numericStringRegex.test(buildingName?.trim())
  const buildingNameContainsTheBuildingNumber =
    !buildingNumber && buildingNumberAtEndOfStringRegex.exec(buildingName?.trim())

  if (buildingNameIsTheBuildingNumber) {
    return buildingName
  }

  if (buildingNameContainsTheBuildingNumber) {
    return buildingNameContainsTheBuildingNumber[2]
  }

  return buildingNumber
}

const getBuildingNameForNomisAddress = (buildingNumber: string, buildingName: string): string => {
  const buildingNameIsTheBuildingNumber = !buildingNumber && numericStringRegex.test(buildingName?.trim())
  const buildingNameContainsTheBuildingNumber =
    !buildingNumber && buildingNumberAtEndOfStringRegex.exec(buildingName?.trim())

  if (buildingNameIsTheBuildingNumber) {
    return null
  }

  if (buildingNameContainsTheBuildingNumber) {
    return buildingNameContainsTheBuildingNumber[1]
  }

  return buildingName
}

const normaliseNomisBuildingFields = (
  buildingNumber: string,
  buildingName: string,
  subBuildingName: string,
): { buildingNumber: string; buildingName: string; subBuildingName: string } => {
  const normalisedBuildingNumber = getBuildingNumberForNomisAddress(buildingNumber, buildingName)?.trim()
  const normalisedBuildingName = getBuildingNameForNomisAddress(buildingNumber, buildingName)?.trim()
  const buildingParts = !subBuildingName && normalisedBuildingName?.split(',')

  return {
    buildingNumber: normalisedBuildingNumber,
    buildingName: buildingParts?.length > 1 ? buildingParts.slice(1).join(',').trim() : normalisedBuildingName,
    subBuildingName: subBuildingName || (buildingParts?.length > 1 ? buildingParts[0]?.trim() : undefined),
  }
}

export const mapPersonIntegrationAddressToPrisonerAddress = (
  address: PersonIntegrationAddressResponseDto,
): PrisonerAddress => {
  const building = normaliseNomisBuildingFields(address.buildingNumber, address.buildingName, address.subBuildingName)

  return {
    addressId: String(address.addressId),
    primaryAddress: !!address.primaryAddress,
    postalAddress: !!address.postalAddress,
    noFixedAbode: address.noFixedAbode,
    startDate: address.fromDate,
    endDate: address.toDate,
    postcode: address.postCode,
    subBuildingName: building.subBuildingName,
    buildingName: building.buildingName,
    buildingNumber: building.buildingNumber,
    thoroughfareName: address.thoroughfareName,
    dependentLocality: address.dependantLocality,
    postTown: address.postTown?.description,
    county: address.county?.description,
    country: address.country?.description,
    countryCode: address.country?.code,
    uprn: address.uprn ? String(address.uprn) : undefined,
    comment: address.comment,
  }
}

export const mapPersonAddressToPrisonerAddress = (address: PersonRecordAddressResponseDto): PrisonerAddress => {
  const statusCode = address.status?.code
  const building = normaliseNomisBuildingFields(
    address.buildingNumber ?? undefined,
    address.buildingName ?? undefined,
    address.subBuildingName ?? undefined,
  )

  return {
    addressId: address.cprAddressId,
    primaryAddress: statusCode === 'M' || statusCode === 'PM',
    postalAddress: statusCode === 'MA' || statusCode === 'PM',
    noFixedAbode: address.noFixedAbode ?? undefined,
    startDate: address.startDate ?? undefined,
    endDate: address.endDate ?? undefined,
    postcode: address.postcode ?? undefined,
    subBuildingName: building.subBuildingName,
    buildingName: building.buildingName,
    buildingNumber: building.buildingNumber,
    thoroughfareName: address.thoroughfareName ?? undefined,
    dependentLocality: address.dependentLocality ?? undefined,
    postTown: address.postTown ?? undefined,
    county: address.county ?? undefined,
    country: address.country ?? undefined,
    countryCode: address.countryCode ?? undefined,
    uprn: address.uprn ?? undefined,
    comment: address.comment ?? undefined,
  }
}
