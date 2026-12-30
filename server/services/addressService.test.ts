import { subDays } from 'date-fns'
import { NotFound } from 'http-errors'
import { OsAddress, OsPlacesAddressService } from '@ministryofjustice/hmpps-connect-dps-shared-items'
import { PrisonApiClient } from '../data/interfaces/prisonApi/prisonApiClient'
import { prisonApiClientMock } from '../../tests/mocks/prisonApiClientMock'
import AddressService from './addressService'
import { osPlacesAddressServiceMock } from '../../tests/mocks/osPlacesAddressServiceMock'
import { mockAddresses } from '../data/localMockData/addresses'
import { PersonIntegrationApiClient } from '../data/interfaces/personIntegrationApi/personIntegrationApiClient'
import { personIntegrationApiClientMock } from '../../tests/mocks/personIntegrationApiClientMock'
import { mockAddressRequestDto, mockAddressResponseDto } from '../data/localMockData/personIntegrationApi/addresses'
import ReferenceDataService from './referenceData/referenceDataService'
import MetricsService from './metrics/metricsService'
import { PrisonerMockDataA } from '../data/localMockData/prisoner'
import { prisonUserMock } from '../data/localMockData/user'
import { ReferenceDataCodeDto } from '../data/interfaces/referenceData'
import { AddressLocation } from './mappers/addressMapper'
import { formatDateISO } from '../utils/dateHelpers'
import { mockOsAddresses } from '../data/localMockData/osAddressesMock'
import { PersonApiClient } from '../data/interfaces/personApi'
import { personApiClientMock } from '../../tests/mocks/personApiClientMock'
import { mapPersonIntegrationAddressToPrisonerAddress } from '../utils/mappers/prisonerAddressMapper'
import { personRecordApiAddressesEnabled } from '../utils/featureFlags'

jest.mock('../utils/featureFlags')

const clientToken = 'CLIENT_TOKEN'

describe('addressService', () => {
  let metricsService: MetricsService
  let referenceDataService: ReferenceDataService
  let osPlacesAddressService: OsPlacesAddressService
  let prisonApiClient: jest.Mocked<PrisonApiClient>
  let personIntegrationApiClient: PersonIntegrationApiClient
  let personApiClient: PersonApiClient
  let addressService: AddressService

  beforeEach(() => {
    prisonApiClient = prisonApiClientMock()
    personIntegrationApiClient = personIntegrationApiClientMock()
    personApiClient = personApiClientMock()
    osPlacesAddressService = osPlacesAddressServiceMock()

    metricsService = new MetricsService() as jest.Mocked<MetricsService>
    referenceDataService = new ReferenceDataService(null, null) as jest.Mocked<ReferenceDataService>
    referenceDataService.getReferenceData = jest.fn()
    referenceDataService.getActiveReferenceDataCodes = jest.fn()

    addressService = new AddressService(
      metricsService,
      referenceDataService,
      osPlacesAddressService,
      () => prisonApiClient,
      () => personIntegrationApiClient,
      () => personApiClient,
    )
  })

  describe('createAddress', () => {
    it('submits request to create address to person integration API', async () => {
      personIntegrationApiClient.createAddress = jest.fn().mockResolvedValue(mockAddressResponseDto)
      metricsService.trackPersonIntegrationUpdate = jest.fn()

      const response = await addressService.createAddress(
        clientToken,
        PrisonerMockDataA.prisonerNumber,
        mockAddressRequestDto,
        prisonUserMock,
      )

      expect(response).toEqual(mockAddressResponseDto)
      expect(metricsService.trackPersonIntegrationUpdate).toHaveBeenCalledWith({
        fieldsUpdated: ['address'],
        prisonerNumber: PrisonerMockDataA.prisonerNumber,
        user: prisonUserMock,
      })
    })
  })

  describe('getAddressesFromPrisonAPI', () => {
    it('Handles address data from prison API correctly', async () => {
      prisonApiClient.getAddresses.mockResolvedValue(mockAddresses)
      const addresses = await addressService.getAddressesFromPrisonAPI('token', 'A1234AA')
      expect(addresses).toEqual(mockAddresses)
    })
  })

  describe('getAddresses', () => {
    it('Handles address data from person integration API correctly when the feature flag is off', async () => {
      jest.mocked(personRecordApiAddressesEnabled).mockReturnValue(false)
      personIntegrationApiClient.getAddresses = jest.fn(async () => [mockAddressResponseDto])
      const addresses = await addressService.getAddresses('token', 'A1234AA', 'MDI')
      expect(addresses).toEqual([mapPersonIntegrationAddressToPrisonerAddress(mockAddressResponseDto)])
      expect(personApiClient.getAddresses).not.toHaveBeenCalled()
    })

    it('Gets addresses from the person API when the feature flag is on for the prison', async () => {
      jest.mocked(personRecordApiAddressesEnabled).mockReturnValue(true)
      personApiClient.getAddresses = jest.fn(async () => [
        {
          cprAddressId: 'abc',
          status: { code: 'PM' },
          startDate: '2020-01-01',
        },
      ])
      const addresses = await addressService.getAddresses('token', 'A1234AA', 'MDI')
      expect(personRecordApiAddressesEnabled).toHaveBeenCalledWith('MDI')
      expect(addresses).toEqual([
        expect.objectContaining({
          addressId: 'abc',
          primaryAddress: true,
          postalAddress: true,
          startDate: '2020-01-01',
        }),
      ])
      expect(personIntegrationApiClient.getAddresses).not.toHaveBeenCalled()
    })
  })

  describe('getAddressesForDisplay', () => {
    it('gets addresses from the prison API', async () => {
      prisonApiClient.getAddresses.mockResolvedValue(mockAddresses)

      await addressService.getAddressesForDisplay('token', 'A1234AA')

      expect(prisonApiClient.getAddresses).toHaveBeenCalledWith('A1234AA')
      expect(personIntegrationApiClient.getAddresses).not.toHaveBeenCalled()
    })

    it('Handles the API returning 404 for addresses', async () => {
      prisonApiClient.getAddresses.mockResolvedValue(null)

      const addresses = await addressService.getAddressesForDisplay('token', 'A1234AA')
      expect(addresses).toEqual([])
    })

    it('Filters out expired addresses', async () => {
      prisonApiClient.getAddresses.mockResolvedValue([
        { ...mockAddresses[0], endDate: formatDateISO(subDays(new Date(), 1)) },
      ])

      const addresses = await addressService.getAddressesForDisplay('token', 'A1234AA')
      expect(addresses).toEqual([])
    })

    it('maps Prison API addresses and phone numbers for display', async () => {
      const address = { ...mockAddresses[0], phones: [mockAddresses[0].phones[0]] }
      prisonApiClient.getAddresses.mockResolvedValue([address])
      referenceDataService.getActiveReferenceDataCodes = jest
        .fn()
        .mockResolvedValue([{ code: 'VISIT', description: 'Visit' } as ReferenceDataCodeDto])

      const [displayAddress] = await addressService.getAddressesForDisplay('token', 'A1234AA')

      expect(displayAddress).toEqual(
        expect.objectContaining({
          addressId: address.addressId,
          subBuildingName: '7',
          buildingName: 'premises address',
          thoroughfareName: 'street field',
          dependantLocality: 'locality field',
          postTown: { description: 'Leeds' },
          county: { description: 'West Yorkshire' },
          country: { description: 'England' },
          postCode: 'LS1 AAA',
          comment: address.comment,
          addressTypes: expect.arrayContaining([
            expect.objectContaining({
              addressUsageType: { code: 'DPH', description: 'Discharge - Permanent Housing' },
            }),
          ]),
          addressPhoneNumbersForDisplay: [
            expect.objectContaining({
              id: 1324254,
              typeDescription: 'Visit',
              number: '4444555566',
            }),
          ],
        }),
      )
    })

    it.each([
      ['2023-07-19T10:00:00', '2023-07-20T11:00:00', '2023-07-20T11:00:00'],
      ['2023-07-19T10:00:00', undefined, '2023-07-19T10:00:00'],
      ['2023-07-20T11:00:00', '2023-07-19T10:00:00', '2023-07-20T11:00:00'],
      ['2023-07-19T10:00:00', '2023-07-19T10:00:00', '2023-07-19T10:00:00'],
      [undefined, undefined, undefined],
    ])('uses the latest Prison API audit date (%s, %s)', async (createDatetime, modifyDatetime, updatedOn) => {
      prisonApiClient.getAddresses.mockResolvedValue([
        {
          ...mockAddresses[0],
          phones: [{ ...mockAddresses[0].phones[0], createDatetime, modifyDatetime }],
        },
      ])

      const [result] = await addressService.getAddressesForDisplay('token', 'A1234AA')

      expect(result.addressPhoneNumbersForDisplay[0]).toEqual(expect.objectContaining({ updatedOn }))
    })
  })

  describe('getCityCode', () => {
    it('Returns city data from the reference data service', async () => {
      referenceDataService.getReferenceData = jest.fn().mockResolvedValue({ code: 'CITY1' } as ReferenceDataCodeDto)
      expect(await addressService.getCityCode('CITY1', clientToken)).toEqual({ code: 'CITY1' })
    })

    it.each([undefined, null])('Handles falsy code: %s', async code => {
      expect(await addressService.getCityCode(code, clientToken)).toBeFalsy()
      expect(referenceDataService.getReferenceData).not.toHaveBeenCalled()
    })
  })

  describe('getCountyCode', () => {
    it('Returns county data from the reference data service', async () => {
      referenceDataService.getReferenceData = jest.fn().mockResolvedValue({ code: 'COUNTY1' } as ReferenceDataCodeDto)
      expect(await addressService.getCountyCode('COUNTY1', clientToken)).toEqual({ code: 'COUNTY1' })
    })

    it.each([undefined, null])('Handles falsy code: %s', async code => {
      expect(await addressService.getCountyCode(code, clientToken)).toBeFalsy()
      expect(referenceDataService.getReferenceData).not.toHaveBeenCalled()
    })
  })

  describe('getCountryCode', () => {
    it('Returns country data from the reference data service', async () => {
      referenceDataService.getReferenceData = jest.fn().mockResolvedValue({ code: 'COUNTRY1' } as ReferenceDataCodeDto)
      expect(await addressService.getCountryCode('COUNTRY1', clientToken)).toEqual({ code: 'COUNTRY1' })
    })

    it.each([undefined, null])('Handles falsy code: %s', async code => {
      expect(await addressService.getCountryCode(code, clientToken)).toBeFalsy()
      expect(referenceDataService.getReferenceData).not.toHaveBeenCalled()
    })
  })

  describe('getCityReferenceData', () => {
    it('Returns city reference data from the reference data service', async () => {
      referenceDataService.getActiveReferenceDataCodes = jest
        .fn()
        .mockResolvedValue([{ code: 'CITY1' } as ReferenceDataCodeDto])

      expect(await addressService.getCityReferenceData(clientToken)).toEqual([{ code: 'CITY1' }])
    })
  })

  describe('getCountyReferenceData', () => {
    it('Returns county reference data from the reference data service', async () => {
      referenceDataService.getActiveReferenceDataCodes = jest
        .fn()
        .mockResolvedValue([{ code: 'COUNTY1' } as ReferenceDataCodeDto])

      expect(await addressService.getCountyReferenceData(clientToken)).toEqual([{ code: 'COUNTY1' }])
    })
  })

  describe('getCountryReferenceData', () => {
    it('Returns overseas country reference data from the reference data service', async () => {
      referenceDataService.getActiveReferenceDataCodes = jest
        .fn()
        .mockResolvedValue([{ code: 'COUNTRY1' }, { code: 'ENG' }])

      expect(
        await addressService.getCountryReferenceData(clientToken, { addressLocation: AddressLocation.overseas }),
      ).toEqual([{ code: 'COUNTRY1' }])
    })

    it.each([AddressLocation.uk, AddressLocation.no_fixed_address])(
      'Returns UK country reference data from the reference data service for location: %s',
      async addressLocation => {
        referenceDataService.getActiveReferenceDataCodes = jest
          .fn()
          .mockResolvedValue([{ code: 'COUNTRY1' }, { code: 'ENG' }])

        expect(await addressService.getCountryReferenceData(clientToken, { addressLocation })).toEqual([
          { code: 'ENG' },
        ])
      },
    )
  })

  describe('sanitisePostcode - UK', () => {
    it('delegates to OsPlacesAddressService', () => {
      addressService.sanitisePostcode('SW1H 9AJ', AddressLocation.uk)
      expect(osPlacesAddressService.sanitiseUkPostcode).toHaveBeenCalledWith('SW1H 9AJ')
    })
  })

  describe('sanitisePostcode - Overseas', () => {
    it.each([
      [undefined, undefined],
      [null, null],
      ['', ''],
      ['abc', 'ABC'],
    ])(`before: '%s', after: '%s'`, (before, after) => {
      expect(addressService.sanitisePostcode(before, AddressLocation.overseas)).toEqual(after)
    })
  })

  describe('getAddressesMatchingQuery', () => {
    const searchQuery = 'test,query'

    it('Delegates to the osPlacesAddressService', async () => {
      osPlacesAddressService.getAddressesMatchingQuery = jest.fn(async () => mockOsAddresses)
      const addresses = await addressService.getAddressesMatchingQuery(searchQuery)
      expect(addresses).toEqual(mockOsAddresses)
    })
  })

  describe('getAddressesByUprn', () => {
    it('Throws NotFoundException if empty result returned', async () => {
      osPlacesAddressService.getAddressByUprn = jest.fn(async () => null as OsAddress)
      await expect(addressService.getAddressByUprn('123', clientToken)).rejects.toThrow(
        new NotFound('Could not find address by UPRN'),
      )
    })

    it('Maps the returned address correctly', async () => {
      osPlacesAddressService.getAddressByUprn = jest.fn(async () => mockOsAddresses[1])
      referenceDataService.getActiveReferenceDataCodes = jest
        .fn()
        .mockResolvedValue([{ description: 'My Post Town', code: 'CITY1' } as ReferenceDataCodeDto])

      const address = await addressService.getAddressByUprn('12345', clientToken)

      expect(address).toEqual(
        expect.objectContaining({
          uprn: 12346,
          buildingNumber: '1',
          subBuildingName: '',
          buildingName: '',
          thoroughfareName: 'The Road',
          dependantLocality: 'My Town',
          postTownCode: 'CITY1',
          countryCode: 'ENG',
          postCode: 'A123BC',
          addressTypes: [],
        }),
      )
    })
  })
})
