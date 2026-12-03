import type { NextFunction, Request, Response } from 'express'
import type { Services } from '../services'
import { isHighProfilePrisonerMiddleware } from './isHighProfilePrisonerMiddleware'
import { PrisonerMockDataA as prisonerMock } from '../data/localMockData/prisoner'
import { prisonUserMock } from '../data/localMockData/user'
import { permissionsServiceMock } from '../../tests/mocks/permissionsServiceMock'

describe('isHighProfilePrisonerMiddleware', () => {
  const permissionsService = permissionsServiceMock()
  const middleware = isHighProfilePrisonerMiddleware({
    permissionsService,
  } as unknown as Services)

  let req: Request
  let res: Response
  let next: NextFunction

  beforeEach(() => {
    req = { middleware: { clientToken: 'tok', prisonerData: prisonerMock } } as unknown as Request
    res = { locals: { user: prisonUserMock } } as Response
    next = jest.fn() as NextFunction
  })

  it('should be disabled by default', async () => {
    await expect(middleware(req, res, next)).resolves.toBeUndefined()

    expect(permissionsService.checkHighProfilePrisonerStatus).not.toHaveBeenCalled()
    expect(next).toHaveBeenCalledWith()
    expect(res.locals.isHighProfilePrisoner).toBeUndefined()
    expect(res.locals.isHighProfilePrisonerOutsideCaseloads).toBeUndefined()
  })

  // NB: when enabled, is handled by @ministryofjustice/hmpps-prison-permissions-lib
})
