import logger from '../../logger'
import { errorHasStatus } from './errorHelpers'

export class NomisLockedError extends Error {
  readonly status = 423

  constructor(
    message: string,
    readonly endpoint?: string,
  ) {
    super(message)
  }
}

export async function handleNomisLockedError<T>(apiClientFunction: () => Promise<T>): Promise<T> {
  try {
    return await apiClientFunction()
  } catch (e) {
    if (errorHasStatus(e, 423)) {
      logger.warn(`NomisLockedError: 423 status occurred when calling ${e.endpoint ?? 'a NOMIS endpoint'}`)
      throw new NomisLockedError(e.message, e.endpoint)
    }
    throw e
  }
}
