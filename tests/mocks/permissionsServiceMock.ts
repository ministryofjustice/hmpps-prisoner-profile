import type { PermissionsServiceInterface } from '@ministryofjustice/hmpps-prison-permissions-lib'

// eslint-disable-next-line import/prefer-default-export
export const permissionsServiceMock = (): jest.Mocked<PermissionsServiceInterface> => ({
  getPrisonerPermissions: jest.fn().mockImplementation(() => {
    throw new Error('Test not set up')
  }),

  checkHighProfilePrisonerStatus: jest.fn().mockResolvedValue(false),
  checkHighProfilePrisonerStatuses: jest.fn().mockResolvedValue(new Set()),

  getPrisonerDetails: jest.fn().mockImplementation(() => {
    throw new Error('Test not set up')
  }),
})
