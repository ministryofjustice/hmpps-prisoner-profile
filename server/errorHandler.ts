import type { ErrorRequestHandler, NextFunction, Request, Response } from 'express'
import type { HttpError } from 'http-errors'
import type { HTTPError } from 'superagent'
import type { SanitisedError } from '@ministryofjustice/hmpps-rest-client'
import logger from '../logger'
import { errorHasStatus, getErrorStatus } from './utils/errorHelpers'

export default function createErrorHandler(production: boolean): ErrorRequestHandler {
  return (error: HTTPError | HttpError | SanitisedError, req: Request, res: Response, _next: NextFunction): void => {
    if (errorHasStatus(error, 404)) {
      logger.warn(`Error handling request for '${req.originalUrl}', user '${res.locals.user?.username}'`, error.message)
    } else {
      logger.error(`Error handling request for '${req.originalUrl}', user '${res.locals.user?.username}'`, error)
    }

    if (errorHasStatus(error, 401)) {
      logger.info('Logging user out')
      return res.redirect('/sign-out')
    }

    res.locals.hideBackLink = true

    if (errorHasStatus(error, 403, 404)) {
      res.status(getErrorStatus(error))
      return res.render('notFound', { url: req.headers.referer || '/' })
    }

    res.locals.message = production ? 'Sorry, there is a problem with the service' : error.message
    res.locals.paraContent = production ? 'Try again later.' : null
    res.locals.status = production ? null : getErrorStatus(error)
    res.locals.stack = production ? null : error.stack

    res.status(getErrorStatus(error) || 500)

    return res.render('pages/error')
  }
}
