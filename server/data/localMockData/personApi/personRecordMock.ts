import type { PersonRecord, PersonRecordAddressResponseDto } from '../../interfaces/personApi'

export const mockPersonRecordAddresses: PersonRecordAddressResponseDto[] = [
  {
    cprAddressId: 'a1b2c3d4-0000-4000-8000-000000000001',
    buildingName: 'Main House',
    thoroughfareName: 'Station Road',
    postTown: 'Some Town',
    county: 'Countyshire',
    postcode: 'CS1 1CS',
    country: 'England',
    countryCode: 'ENG',
    startDate: '2024-01-01',
    status: { code: 'PM', description: 'Primary and Mail' },
    comment: 'Person Record primary and postal',
    typeVerified: true,
  },
  {
    cprAddressId: 'a1b2c3d4-0000-4000-8000-000000000002',
    buildingName: 'Mail Building',
    thoroughfareName: 'High Street',
    postTown: 'Leeds',
    postcode: 'LS1 AAA',
    country: 'England',
    countryCode: 'ENG',
    startDate: '2024-02-01',
    status: { code: 'MA', description: 'Mail' },
    typeVerified: true,
  },
]

export const mockPersonRecord: PersonRecord = {
  identifiers: {
    prisonNumbers: ['A1234BC', 'B5678DE', 'C9012FG'],
  },
  religion: { code: 'TPRNTS', description: 'They prefer not to say' },
}
