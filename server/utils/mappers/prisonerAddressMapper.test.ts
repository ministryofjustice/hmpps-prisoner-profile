import {
  mapPersonAddressToPrisonerAddress,
  mapPersonIntegrationAddressToPrisonerAddress,
} from './prisonerAddressMapper'
import { mockAddressResponseDto } from '../../data/localMockData/personIntegrationApi/addresses'
import { PersonRecordAddressResponseDto } from '../../data/interfaces/personApi'

type BuildingFields = { buildingNumber?: string; buildingName?: string; subBuildingName?: string }

const nomisBuildingFieldCases: [string, BuildingFields, BuildingFields][] = [
  [
    'trims the building number and building name',
    { buildingNumber: ' 10 ', buildingName: ' Kingsway House ', subBuildingName: undefined },
    { buildingNumber: '10', buildingName: 'Kingsway House' },
  ],
  [
    'moves a numeric building name into the building number when there is no building number',
    { buildingNumber: undefined, buildingName: '14', subBuildingName: undefined },
    { buildingNumber: '14', buildingName: undefined },
  ],
  [
    'pulls a trailing building number out of the building name when there is no building number',
    { buildingNumber: undefined, buildingName: 'Kingsway House, 14', subBuildingName: undefined },
    { buildingNumber: '14', buildingName: 'Kingsway House', subBuildingName: undefined },
  ],
  [
    'splits a comma-separated building name into sub-building and building when there is no sub-building',
    { buildingNumber: '10', buildingName: 'Flat 2, Kingsway House', subBuildingName: undefined },
    { subBuildingName: 'Flat 2', buildingName: 'Kingsway House', buildingNumber: '10' },
  ],
  [
    'keeps the building name as it is when a sub-building is already set',
    { buildingNumber: '10', buildingName: 'Flat 2, Kingsway House', subBuildingName: 'Flat 3' },
    { subBuildingName: 'Flat 3', buildingName: 'Flat 2, Kingsway House' },
  ],
  [
    'splits only the first comma into sub-building when the building name has multiple commas',
    { buildingNumber: undefined, buildingName: 'Thing 1, Thing 2, Thing 3, The Place, 1', subBuildingName: undefined },
    { subBuildingName: 'Thing 1', buildingName: 'Thing 2, Thing 3, The Place', buildingNumber: '1' },
  ],
]

describe('prisonerAddressMapper', () => {
  describe('mapPersonAddressToPrisonerAddress', () => {
    const personRecordAddress = (code?: string): PersonRecordAddressResponseDto =>
      ({
        cprAddressId: 'a1b2c3d4-0000-4000-8000-000000000001',
        buildingName: 'Main House',
        thoroughfareName: 'Station Road',
        postTown: 'Some Town',
        postcode: 'CS1 1CS',
        country: 'England',
        countryCode: 'ENG',
        startDate: '2024-01-01',
        status: code ? { code, description: 'Description' } : undefined,
      }) as PersonRecordAddressResponseDto

    it('maps a Main (M) status to a primary address only', () => {
      const result = mapPersonAddressToPrisonerAddress(personRecordAddress('M'))

      expect(result).toEqual(expect.objectContaining({ primaryAddress: true, postalAddress: false }))
    })

    it('maps a Mail (MA) status to a postal address only', () => {
      const result = mapPersonAddressToPrisonerAddress(personRecordAddress('MA'))

      expect(result).toEqual(expect.objectContaining({ primaryAddress: false, postalAddress: true }))
    })

    it('maps a Primary and Mail (PM) status to both primary and postal', () => {
      const result = mapPersonAddressToPrisonerAddress(personRecordAddress('PM'))

      expect(result).toEqual(expect.objectContaining({ primaryAddress: true, postalAddress: true }))
    })

    it('maps a missing status to neither primary nor postal', () => {
      const result = mapPersonAddressToPrisonerAddress(personRecordAddress())

      expect(result).toEqual(expect.objectContaining({ primaryAddress: false, postalAddress: false }))
    })

    it('maps the address fields onto the prisoner address', () => {
      const result = mapPersonAddressToPrisonerAddress(personRecordAddress('PM'))

      expect(result).toEqual({
        addressId: 'a1b2c3d4-0000-4000-8000-000000000001',
        primaryAddress: true,
        postalAddress: true,
        noFixedAbode: undefined,
        startDate: '2024-01-01',
        endDate: undefined,
        postcode: 'CS1 1CS',
        subBuildingName: undefined,
        buildingName: 'Main House',
        buildingNumber: undefined,
        thoroughfareName: 'Station Road',
        dependentLocality: undefined,
        postTown: 'Some Town',
        county: undefined,
        country: 'England',
        countryCode: 'ENG',
        uprn: undefined,
        comment: undefined,
      })
    })

    describe('NOMIS building field normalisation', () => {
      it.each(nomisBuildingFieldCases)('%s', (_description, input, expected) => {
        expect(mapPersonAddressToPrisonerAddress({ ...personRecordAddress('M'), ...input })).toEqual(
          expect.objectContaining(expected),
        )
      })
    })
  })

  describe('mapPersonIntegrationAddressToPrisonerAddress', () => {
    it('maps the primary and postal flags and reference data descriptions', () => {
      const result = mapPersonIntegrationAddressToPrisonerAddress(mockAddressResponseDto)

      expect(result).toEqual(
        expect.objectContaining({
          addressId: '123',
          primaryAddress: true,
          postalAddress: true,
          noFixedAbode: true,
          startDate: '2024-06-16',
          endDate: '2099-06-16',
          postcode: 'A1 2BC',
          buildingName: 'The Flats',
          thoroughfareName: 'The Road',
          dependentLocality: 'The Area',
          postTown: 'Sheffield',
          county: 'South Yorkshire',
          country: 'England',
          countryCode: 'ENG',
          uprn: '321',
          comment: 'Some comment',
        }),
      )
    })

    it('treats unset primary and postal flags as false', () => {
      const result = mapPersonIntegrationAddressToPrisonerAddress({
        ...mockAddressResponseDto,
        primaryAddress: undefined,
        postalAddress: undefined,
      })

      expect(result).toEqual(expect.objectContaining({ primaryAddress: false, postalAddress: false }))
    })

    describe('NOMIS building field normalisation', () => {
      it.each(nomisBuildingFieldCases)('%s', (_description, input, expected) => {
        expect(mapPersonIntegrationAddressToPrisonerAddress({ ...mockAddressResponseDto, ...input })).toEqual(
          expect.objectContaining(expected),
        )
      })
    })
  })
})
