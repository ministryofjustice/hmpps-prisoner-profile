import { NextFunction, Request, RequestHandler, Response } from 'express'
import PersonalPageService from '../../../../services/personalPageService'
import type { AuditService } from '../../../../services/interfaces/auditService'
import { Page } from '../../../../services/interfaces/auditService/page'
import { PostAction } from '../../../../services/interfaces/auditService/actions'
import { PrisonerMockDataA } from '../../../../data/localMockData/prisoner'
import { inmateDetailMock } from '../../../../data/localMockData/inmateDetailMock'
import { personalPageServiceMock } from '../../../../../tests/mocks/personalPageServiceMock'
import { auditServiceMock } from '../../../../../tests/mocks/auditServiceMock'
import { justifiedHighProfilePrisonerAccessSpy } from '../../../../../tests/utils/justifiedHighProfilePrisonerAccessSpy'
import { prisonUserMock } from '../../../../data/localMockData/user'
import { nationalityFieldData } from '../../fieldData'
import { ProfileInformationType } from '../../../../data/interfaces/prisonApi/ProfileInformation'
import NationalityController from './nationalityController'

describe('NationalityController', () => {
  let personalPageService: jest.Mocked<PersonalPageService>
  let auditService: AuditService
  let controller: NationalityController
  let res: Response
  const next: NextFunction = jest.fn()

  const justifiedHighProfilePrisonerAccess = justifiedHighProfilePrisonerAccessSpy()

  const { prisonerNumber } = PrisonerMockDataA

  const middleware = {
    clientToken: 'token',
    prisonerData: PrisonerMockDataA,
    inmateDetail: {
      ...inmateDetailMock,
      profileInformation: [
        { question: 'Nationality', resultValue: 'British', type: ProfileInformationType.Nationality },
        {
          question: 'Other Nationality',
          resultValue: 'Some other nationality',
          type: ProfileInformationType.OtherNationalities,
        },
      ],
    },
  }

  beforeEach(() => {
    personalPageService = personalPageServiceMock()
    auditService = auditServiceMock()

    controller = new NationalityController(personalPageService, auditService)

    res = {
      locals: {
        user: prisonUserMock,
        prisonerNumber,
        prisonId: 999,
        prisonerName: {
          firstLast: 'John Saunders',
          lastCommaFirst: 'Saunders, John',
        },
      },
      render: jest.fn(),
      redirect: jest.fn(),
    } as unknown as Response
  })

  afterEach(() => {
    jest.resetAllMocks()
  })

  describe('nationality', () => {
    describe('edit', () => {
      const action: RequestHandler = async (req, response) => controller.nationality().edit(req, response, next)

      it('Renders the default edit page with the correct data from the prison person API', async () => {
        const req = {
          params: { prisonerNumber },
          flash: (): string[] => [],
          middleware,
          session: { justifiedHighProfilePrisonerAccess },
        } as unknown as Request
        await action(req, res, next)

        expect(res.render).toHaveBeenCalledWith('pages/edit/nationality', {
          pageTitle: 'Nationality - Prisoner personal details',
          formTitle: `What is John Saunders's nationality?`,
          errors: [],
          radioOptions: expect.arrayContaining([expect.objectContaining({ text: 'British', value: 'BRIT' })]),
          autocompleteOptions: expect.arrayContaining([
            expect.objectContaining({ text: 'French', value: 'FREN' }),
            expect.objectContaining({ text: 'German', value: 'GERM' }),
          ]),
          radioOptionsAfterAutocomplete: [{ divider: 'or' }],
          additionalNationalitiesValue: 'Some other nationality',
          autocompleteSelected: false,
          autocompleteOptionTitle: 'A different nationality',
          autocompleteOptionLabel: 'Nationality',
          autocompleteOptionHint: 'Start typing to select nationality.',
          autocompleteError: undefined,
          miniBannerData: {
            cellLocation: '1-1-035',
            prisonerName: 'Saunders, John',
            prisonerNumber,
            prisonerThumbnailImageUrl: `/api/prisoner/${prisonerNumber}/image?imageId=1413311&fullSizeImage=false`,
          },
        })
      })

      it('Populates the errors from the flash', async () => {
        const req = {
          params: { prisonerNumber },
          flash: (key: string) => {
            if (key === 'errors') return ['error']
            return []
          },
          middleware,
          session: { justifiedHighProfilePrisonerAccess },
        } as unknown as Request
        await action(req, res, next)
        expect(res.render).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ errors: ['error'] }))
      })

      it('Populates the field value from the radio field using the flash', async () => {
        const req = {
          params: { prisonerNumber },
          flash: (key: string) => {
            return key === 'requestBody' ? [JSON.stringify({ radioField: 'BRIT' })] : []
          },
          middleware,
          session: { justifiedHighProfilePrisonerAccess },
        } as unknown as Request
        await action(req, res, next)
        expect(res.render).toHaveBeenCalledWith(
          expect.anything(),
          expect.objectContaining({
            radioOptions: expect.arrayContaining([expect.objectContaining({ value: 'BRIT', checked: true })]),
          }),
        )
      })

      it('Populates the autocompleteSelected value from the flash when no autocomplete option is chosen', async () => {
        const req = {
          params: { prisonerNumber },
          flash: (key: string) => {
            return key === 'requestBody' ? [JSON.stringify({ radioField: 'OTHER' })] : []
          },
          middleware,
          session: { justifiedHighProfilePrisonerAccess },
        } as unknown as Request
        await action(req, res, next)
        expect(res.render).toHaveBeenCalledWith(
          expect.anything(),
          expect.objectContaining({
            radioOptions: expect.arrayContaining([expect.objectContaining({ value: 'BRIT' })]),
            autocompleteSelected: true,
          }),
        )
      })

      it('Populates the field value from the autocomplete field using the flash', async () => {
        const req = {
          params: { prisonerNumber },
          flash: (key: string) => {
            return key === 'requestBody' ? [JSON.stringify({ radioField: 'OTHER', autocompleteField: 'FREN' })] : []
          },
          middleware,
          session: { justifiedHighProfilePrisonerAccess },
        } as unknown as Request
        await action(req, res, next)
        expect(res.render).toHaveBeenCalledWith(
          expect.anything(),
          expect.objectContaining({
            radioOptions: expect.arrayContaining([expect.objectContaining({ value: 'BRIT' })]),
            autocompleteOptions: expect.arrayContaining([
              expect.objectContaining({ value: 'FREN', selected: true }),
              expect.objectContaining({ value: 'GERM' }),
            ]),
            autocompleteSelected: false,
          }),
        )
      })

      it('Populates the additional nationalities value from the flash', async () => {
        const req = {
          params: { prisonerNumber },
          flash: (key: string) => {
            return key === 'requestBody' ? [JSON.stringify({ additionalNationalities: 'Some info' })] : []
          },
          middleware,
          session: { justifiedHighProfilePrisonerAccess },
        } as unknown as Request
        await action(req, res, next)
        expect(res.render).toHaveBeenCalledWith(
          expect.anything(),
          expect.objectContaining({
            additionalNationalitiesValue: 'Some info',
          }),
        )
      })

      it('Sends a page view audit event', async () => {
        const req = {
          id: 1,
          params: { prisonerNumber },
          flash: (): string[] => [],
          middleware,
          session: { justifiedHighProfilePrisonerAccess },
        } as unknown as Request

        await action(req, res, next)

        expect(auditService.sendPageView).toHaveBeenCalledWith({
          user: prisonUserMock,
          prisonerNumber,
          prisonId: 999,
          correlationId: req.id,
          page: Page.EditNationality,
          justification: null,
        })
        expect(justifiedHighProfilePrisonerAccess).toHaveBeenCalledWith(prisonerNumber)
      })

      it('shows Refused, Stateless and Unknown as Radios, not in the typeahead', async () => {
        personalPageService.getReferenceDataCodes.mockResolvedValue([
          { id: 'NAT_FREN', code: 'FREN', description: 'French', listSequence: 1, isActive: true },
          { id: 'NAT_REF', code: 'REF', description: 'Refused', listSequence: 2, isActive: true },
          { id: 'NAT_STATE', code: 'STATE', description: 'Stateless', listSequence: 3, isActive: true },
          { id: 'NAT_UNKNOWN', code: 'UNKNOWN', description: 'Unknown', listSequence: 4, isActive: true },
        ])

        const req = {
          params: { prisonerNumber },
          flash: (): string[] => [],
          middleware,
          session: { justifiedHighProfilePrisonerAccess },
        } as unknown as Request
        await action(req, res, next)

        expect(res.render).toHaveBeenCalledWith(
          'pages/edit/nationality',
          expect.objectContaining({
            radioOptionsAfterAutocomplete: [
              { divider: 'or' },
              { value: 'REF', text: 'Refused', checked: false },
              { value: 'STATE', text: 'Stateless', checked: false },
              { value: 'UNKNOWN', text: 'Unknown', checked: false },
            ],
            autocompleteOptions: expect.not.arrayContaining([
              expect.objectContaining({ value: 'REF' }),
              expect.objectContaining({ value: 'STATE' }),
              expect.objectContaining({ value: 'UNKNOWN' }),
            ]),
          }),
        )
      })
    })

    describe('submit', () => {
      let validRequest: Request
      const action: RequestHandler = async (req, response) => controller.nationality().submit(req, response, next)

      beforeEach(() => {
        validRequest = {
          id: '1',
          middleware,
          session: { justifiedHighProfilePrisonerAccess },
          params: { prisonerNumber },
          body: { radioField: 'BRIT' },
          flash: jest.fn(),
        } as unknown as Request
      })

      it('Updates the nationality', async () => {
        await action(validRequest, res, next)
        expect(personalPageService.updateNationality).toHaveBeenCalledWith(
          'token',
          prisonUserMock,
          prisonerNumber,
          'BRIT',
          null,
        )
      })

      it('Updates the nationality from the autocomplete field', async () => {
        const request = {
          ...validRequest,
          body: { radioField: 'OTHER', autocompleteField: 'FREN' },
        } as Request
        await action(request, res, next)
        expect(personalPageService.updateNationality).toHaveBeenCalledWith(
          'token',
          prisonUserMock,
          prisonerNumber,
          'FREN',
          null,
        )
      })

      it('Updates the other nationalities', async () => {
        const request = {
          ...validRequest,
          body: { radioField: 'BRIT', additionalNationalities: 'Updated nationalities' },
        } as Request
        await action(request, res, next)
        expect(personalPageService.updateNationality).toHaveBeenCalledWith(
          'token',
          prisonUserMock,
          prisonerNumber,
          'BRIT',
          'Updated nationalities',
        )
      })

      it('Redirects to the personal page #nationality on success', async () => {
        await action(validRequest, res, next)
        expect(res.redirect).toHaveBeenCalledWith(`/prisoner/${prisonerNumber}/personal#nationality`)
      })

      it('Adds the success message to the flash', async () => {
        await action(validRequest, res, next)
        expect(validRequest.flash).toHaveBeenCalledWith('flashMessage', {
          text: 'Nationality updated',
          fieldName: 'nationality',
        })
      })

      it('Handles API errors', async () => {
        personalPageService.updateNationality.mockRejectedValue(new Error())

        await action(validRequest, res, next)

        expect(validRequest.flash).toHaveBeenCalledWith('errors', [{ text: expect.anything() }])
        expect(res.redirect).toHaveBeenCalledWith(`/prisoner/${prisonerNumber}/personal/nationality`)
      })

      it('Sends a post success audit event', async () => {
        const request = {
          ...validRequest,
          id: 1,
          body: { radioField: 'FREN', additionalNationalities: 'Updated nationalities' },
        } as unknown as Request

        await action(request, res, next)

        expect(auditService.sendPostSuccess).toHaveBeenCalledWith({
          user: prisonUserMock,
          prisonerNumber,
          correlationId: request.id,
          action: PostAction.EditNationality,
          details: [
            { fieldName: nationalityFieldData.fieldName, previous: 'British', updated: 'FREN' },
            { fieldName: 'otherNationalities', previous: 'Some other nationality', updated: 'Updated nationalities' },
          ],
          justification: null,
        })
        expect(justifiedHighProfilePrisonerAccess).toHaveBeenCalledWith(prisonerNumber)
      })
    })
  })
})
