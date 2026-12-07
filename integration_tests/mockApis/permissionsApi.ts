import type { SuperAgentRequest } from 'superagent'
import { stubFor, stubPing } from './wiremock'

export default {
  stubPermissionsApiPing: (httpStatus = 200): SuperAgentRequest => stubPing('/permissions', httpStatus),

  stubCheckHighProfilePrisoners: ({
    highProfilePrisoners = [],
    prisonerNumbersToCheck,
  }: {
    highProfilePrisoners?: string[]
    prisonerNumbersToCheck?: string[] | undefined
  } = {}): SuperAgentRequest =>
    stubFor({
      request: {
        method: 'POST',
        urlPath: '/permissions/api/high-profile-prisoners',
        bodyPatterns: prisonerNumbersToCheck ? [{ equalToJson: { prisonerNumbersToCheck } }] : [],
      },
      response: {
        status: 200,
        headers: { 'Content-Type': 'application/json;charset=UTF-8' },
        jsonBody: { highProfilePrisoners },
      },
    }),
}
