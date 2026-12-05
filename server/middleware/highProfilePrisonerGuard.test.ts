import type { NextFunction, Request, Response } from 'express'
import { highProfilePrisonerGuard } from './highProfilePrisonerGuard'

describe('highProfilePrisonerGuard', () => {
  let req: Request
  let res: Response
  let next: NextFunction

  beforeEach(() => {
    req = {} as Request
    res = { locals: {} } as Response
    next = jest.fn() as NextFunction
  })

  it('should be disabled by default', () => {
    res.locals.isHighProfilePrisoner = true
    res.locals.isHighProfilePrisonerOutsideCaseloads = true

    highProfilePrisonerGuard('outside-caseloads')(req, res, next)
    highProfilePrisonerGuard('any')(req, res, next)

    expect(next).toHaveBeenCalledWith()
    expect(next).toHaveBeenCalledTimes(2)
  })

  // NB: when enabled, is handled by @ministryofjustice/hmpps-prison-permissions-lib
})
