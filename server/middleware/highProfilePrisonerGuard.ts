import type { RequestHandler } from 'express'
import { NotFound } from 'http-errors'
import { highProfilePrisonerGuard as ungatedHighProfilePrisonerGuard } from '@ministryofjustice/hmpps-prison-permissions-lib'
import config from '../config'

// eslint-disable-next-line import/prefer-default-export
export function highProfilePrisonerGuard(forbid: 'outside-caseloads' | 'any'): RequestHandler {
  const guard = ungatedHighProfilePrisonerGuard(forbid, {
    errorHandler: (_err, _req, _res, next) => {
      next(new NotFound('User is not allowed to access this page'))
    },
  })

  return (req, res, next) => {
    if (!config.featureToggles.highProfilePrisonersEnabled) {
      next()
      return
    }

    guard(req, res, next)
  }
}
