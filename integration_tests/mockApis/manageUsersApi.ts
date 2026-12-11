import type { SuperAgentRequest } from 'superagent'
import type CaseLoad from '@ministryofjustice/hmpps-connect-dps-components/dist/types/CaseLoad'
import { stubFor, stubPing } from './wiremock'
import type { PrisonUser } from '../../server/data/interfaces/manageUsersApi'
import { CaseLoadsDummyDataA } from '../../server/data/localMockData/caseLoad'
import { mockPrisonUser } from '../../server/data/localMockData/manageUsersMock'

interface UserCaseload {
  id: string
  name: string
  function: string
}

export default {
  stubManageUsersApiPing: (httpStatus = 200): SuperAgentRequest => stubPing('/manageUsers', httpStatus),

  stubManageUsersGetPrisonUser: ({ user = mockPrisonUser }: { user?: PrisonUser }): SuperAgentRequest =>
    stubFor({
      request: {
        method: 'GET',
        urlPath: `/manageUsers/prisonusers/${user.username}`,
      },
      response: {
        status: 200,
        headers: { 'Content-Type': 'application/json;charset=UTF-8' },
        jsonBody: user,
      },
    }),

  stubUserCaseLoads(caseloads: CaseLoad[] = CaseLoadsDummyDataA): SuperAgentRequest {
    let activeCaseload: UserCaseload | null = null
    const userCaseloads = caseloads.map(caseLoad => {
      const userCaseload: UserCaseload = {
        id: caseLoad.caseLoadId,
        name: caseLoad.description,
        function: caseLoad.caseloadFunction,
      }
      if (caseLoad.currentlyActive && activeCaseload === null) {
        activeCaseload = userCaseload
      }
      return userCaseload
    })
    return stubFor({
      request: {
        method: 'GET',
        urlPath: '/manageUsers/users/me/caseloads',
      },
      response: {
        status: 200,
        headers: {
          'Content-Type': 'application/json;charset=UTF-8',
        },
        jsonBody: {
          // NB: incomplete response
          activeCaseload,
          caseloads: userCaseloads,
        },
      },
    })
  },
}
