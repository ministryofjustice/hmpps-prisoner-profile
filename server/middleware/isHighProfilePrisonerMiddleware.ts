import type { RequestHandler } from 'express'
import { isHighProfilePrisonerMiddleware as ungatedIsHighProfilePrisonerMiddleware } from '@ministryofjustice/hmpps-prison-permissions-lib'
import config from '../config'
import type { Services } from '../services'

// eslint-disable-next-line import/prefer-default-export
export function isHighProfilePrisonerMiddleware(services: Services): RequestHandler {
  const guard = ungatedIsHighProfilePrisonerMiddleware(services.prisonPermissionsService)

  return async (req, res, next) => {
    if (!config.featureToggles.highProfilePrisonersEnabled) {
      next()
      return
    }

    guard(req, res, next)
  }
}
