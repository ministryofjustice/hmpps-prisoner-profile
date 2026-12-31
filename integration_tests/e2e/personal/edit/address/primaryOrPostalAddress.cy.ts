import type CaseLoad from '@ministryofjustice/hmpps-connect-dps-components/dist/types/CaseLoad'
import { v4 as uuidv4 } from 'uuid'
import Page from '../../../../pages/page'
import { Role } from '../../../../../server/data/enums/role'
import {
  AddressRequestDto,
  CorePersonRecordReferenceDataDomain,
} from '../../../../../server/data/interfaces/personIntegrationApi/personIntegrationApiClient'
import NotFoundPage from '../../../../pages/notFoundPage'
import PrimaryOrPostalAddressPage from '../../../../pages/editPages/address/primaryOrPostalAddressPage'
import { PersonalRelationshipsReferenceDataDomain } from '../../../../../server/data/interfaces/personalRelationshipsApi/personalRelationshipsApiClient'
import { mockAddressResponseDto } from '../../../../../server/data/localMockData/personIntegrationApi/addresses'
import { mockAddresses } from '../../../../../server/data/localMockData/addresses'
import { mockPersonRecordAddresses } from '../../../../../server/data/localMockData/personApi/personRecordMock'

context('Primary or Postal Address Page', () => {
  const prisonerNumber = 'G6123VU'
  const bookingId = 1102484
  const addressCacheId = uuidv4()
  const addressKey = `ephemeral:${addressCacheId}`
  const address: AddressRequestDto = {
    buildingNumber: '1',
    subBuildingName: 'Sub Building Name',
    buildingName: 'Building Name',
    thoroughfareName: 'My Street',
    dependantLocality: 'My Locality',
    postTownCode: 'CITY1',
    countyCode: 'COUNTY1',
    countryCode: 'ENG',
    postCode: 'A1 2BC',
    fromDate: '2025-06-10',
    addressTypes: [],
  }

  const addressSources = [
    {
      name: 'Person Integration API',
      prisonId: 'MDI',
      caseLoads: undefined,
      supportsPhoneNumbers: true,
      noExistingAddresses: [{ ...mockAddressResponseDto, primaryAddress: false, postalAddress: false }],
      primaryAndPostalAddresses: [{ ...mockAddressResponseDto, primaryAddress: true, postalAddress: true }],
      stubExistingAddresses: (response: object[]) => cy.task('stubGetAddresses', { prisonerNumber, response }),
    },
    {
      name: 'Person Record API',
      prisonId: 'LEI',
      caseLoads: [{ caseLoadId: 'LEI', currentlyActive: true } as CaseLoad],
      supportsPhoneNumbers: false,
      noExistingAddresses: [],
      primaryAndPostalAddresses: mockPersonRecordAddresses,
      stubExistingAddresses: (response: object[]) => cy.task('stubPersonApiGetAddresses', { prisonerNumber, response }),
    },
  ]

  addressSources.forEach(source => {
    context(`Address source: ${source.name}`, () => {
      const visitPrimaryOrPostalAddressPage = (): PrimaryOrPostalAddressPage => {
        cy.signIn({
          redirectPath: `/prisoner/G6123VU/personal/primary-or-postal-address?address=${addressCacheId}`,
          failOnStatusCode: false,
        })

        return Page.verifyOnPageWithTitle(
          PrimaryOrPostalAddressPage,
          `Is this John Saunders’ primary or postal address?`,
        )
      }

      let page: PrimaryOrPostalAddressPage

      beforeEach(() => {
        cy.task('reset')
        cy.seedRedisEntry({ key: addressKey, value: { address, route: 'find-uk-address' } })
        cy.setupUserAuth({ roles: [Role.PrisonUser, Role.PrisonerProfileSensitiveEdit] })
        cy.setupComponentsData({ caseLoads: source.caseLoads })
        cy.setupBannerStubs({ prisonerNumber })
        cy.setupPersonalPageStubs({ prisonerNumber, bookingId, prisonerDataOverrides: { prisonId: source.prisonId } })
        cy.task('stubFindAddressesByFreeTextSearch')
        cy.task('stubFindAddressesByUprn')
        source.stubExistingAddresses(source.noExistingAddresses)
        cy.task('stubCreateAddress', { prisonerNumber })
        cy.task('stubPersonalRelationshipsGetReferenceData', {
          domain: 'CITY',
          referenceData: [{ code: 'CITY1', description: 'My Post Town', isActive: true }],
        })
        cy.task('stubPersonIntegrationGetReferenceData', {
          domain: 'COUNTY',
          referenceData: [{ code: 'COUNTY1', description: 'My County', isActive: true }],
        })
        cy.task('stubPersonIntegrationGetReferenceData', {
          domain: 'COUNTRY',
          referenceData: [{ code: 'ENG', description: 'England', isActive: true }],
        })
        cy.refreshReferenceData(PersonalRelationshipsReferenceDataDomain.City)
        cy.refreshReferenceData(CorePersonRecordReferenceDataDomain.county)
        cy.refreshReferenceData(CorePersonRecordReferenceDataDomain.country)
      })

      context('Permissions', () => {
        it('Doesn’t let the user access if they dont have the permissions', () => {
          cy.setupUserAuth({ roles: [Role.PrisonUser] })

          cy.signIn({
            redirectPath: `/prisoner/G6123VU/personal/primary-or-postal-address?address=${addressCacheId}`,
            failOnStatusCode: false,
          })

          Page.verifyOnPage(NotFoundPage)
        })
      })

      context('Can render and submit the page', () => {
        beforeEach(() => {
          page = visitPrimaryOrPostalAddressPage()
        })

        it('should display the mini banner with prisoner details', () => {
          page.miniProfileBanner.shouldShowFor('Saunders, John', prisonerNumber)
        })

        it('should display the address', () => {
          page.addressLine(0).should('contain.text', 'Sub Building Name')
          page.addressLine(1).should('contain.text', 'Building Name')
          page.addressLine(2).should('contain.text', '1 My Street')
          page.addressLine(3).should('contain.text', 'My Locality')
          page.addressLine(4).should('contain.text', 'My Post Town')
          page.addressLine(5).should('contain.text', 'My County')
          page.addressLine(6).should('contain.text', 'A1 2BC')
          page.addressLine(7).should('contain.text', 'England')
        })

        it('links are correct', () => {
          page.cancelLink().should('have.attr', 'href').and('eq', `/prisoner/G6123VU/personal#addresses`)
          page
            .backLink()
            .should('have.attr', 'href')
            .and('eq', `/prisoner/G6123VU/personal/confirm-address?address=${addressCacheId}`)
        })

        it('Can submit a selected address type', () => {
          page.warning('primary').should('not.exist')
          page.warning('postal').should('not.exist')

          page.checkBox('primary').click()
          page.submitButton().click()

          cy.location('pathname').should('eq', `/prisoner/${prisonerNumber}/personal`)
          cy.location('hash').should('eq', `#addresses`)
          page.flashMessage().should('include.text', 'Address updated')
        })

        if (source.supportsPhoneNumbers) {
          it('can save an address and add and remove phone numbers', () => {
            const { addressId } = mockAddresses[0]
            cy.task('stubCreateAddress', { prisonerNumber, response: { addressId } })
            cy.task('stubAddAddressPhoneNumbers', {
              prisonerNumber,
              addressId,
              requestBody: [
                { phoneNumber: '01234 567890', phoneNumberType: 'MOB', extension: '' },
                { phoneNumber: '07853 544216', phoneNumberType: 'MOB', extension: '' },
              ],
            })

            page.checkBox('primary').click()
            cy.getDataQa('add-address-phone-number-button').click()

            cy.location('pathname').should(
              'eq',
              `/prisoner/${prisonerNumber}/addresses/${addressId}/add-address-phone-number`,
            )
            cy.get('.govuk-inset-text').should('contain.text', 'Leeds')
            cy.get('.govuk-heading-m').should('not.exist')
            cy.get('[data-qa^="remove-address-phone-number-"]').should('not.exist')
            cy.get('hr.govuk-section-break--visible').should('not.exist')
            cy.get('input[name="phoneNumberType0"][value="MOB"]').check()
            cy.get('input[name="phoneNumber0"]').type('01234567890')
            cy.get('[data-qa="add-another-phone-number"]').click()
            cy.get('.govuk-heading-m').should('have.length', 2)
            cy.get('.govuk-heading-m').eq(0).should('contain.text', 'Phone number 1 of 2')
            cy.get('.govuk-heading-m').eq(1).should('contain.text', 'Phone number 2 of 2')
            cy.get('[data-qa^="remove-address-phone-number-"]').should('have.length', 2)
            cy.get('[data-qa="remove-address-phone-number-0"]').should('have.class', 'govuk-button--secondary')
            cy.get('input[name="phoneNumberType1"][value="HOME"]').check()
            cy.get('input[name="phoneNumber1"]').type('0113222333')
            cy.get('[data-qa="add-another-phone-number"]').click()
            cy.get('input[name="phoneNumberType2"][value="MOB"]').check()
            cy.get('input[name="phoneNumber2"]').type('not a number')
            cy.get('[data-qa="remove-address-phone-number-1"]').click()

            cy.get('.govuk-heading-m').should('have.length', 2)
            cy.get('.govuk-heading-m').eq(0).should('contain.text', 'Phone number 1 of 2')
            cy.get('.govuk-heading-m').eq(1).should('contain.text', 'Phone number 2 of 2')
            cy.get('input[name="phoneNumber0"]').should('have.value', '01234567890')
            cy.get('input[name="phoneNumber1"]').should('have.value', 'not a number')
            cy.get('input[name="phoneNumber2"]').should('not.exist')
            cy.get('input[name="phoneNumber1"]').clear()
            cy.get('input[name="phoneNumber1"]').type('07853544216')
            cy.get('[data-qa="save-address-phone-numbers"]').click()

            cy.location('pathname').should('eq', `/prisoner/${prisonerNumber}/personal`)
            cy.get('.hmpps-flash-message').should('contain.text', 'Address phone number updated')
          })
        }
      })

      if (source.supportsPhoneNumbers) {
        context('Changing an address phone number', () => {
          it('prefills and saves a phone number', () => {
            const { addressId } = mockAddresses[0]
            const phoneId = 1324254
            const requestBody = { phoneNumber: '02012 345678', phoneNumberType: 'HOME', extension: '321' }
            const phoneNumberInput = '02012345678'

            cy.task('stubUpdateAddressPhoneNumber', { prisonerNumber, addressId, phoneId, requestBody })
            cy.signIn({
              redirectPath: `/prisoner/${prisonerNumber}/addresses/${addressId}/change-address-phone-number/${phoneId}`,
              failOnStatusCode: false,
            })

            cy.get('input[name="phoneNumberType0"][value="VISIT"]').should('be.checked')
            cy.get('input[name="phoneNumber0"]').should('have.value', '4444555566')
            cy.get('input[name="phoneExtension0"]').should('have.value', '')
            cy.getDataQa('add-another-phone-number').should('not.exist')
            cy.get('input[name="phoneNumberType0"][value="HOME"]').check()
            cy.get('input[name="phoneNumber0"]').clear()
            cy.get('input[name="phoneNumber0"]').type(phoneNumberInput)
            cy.get('input[name="phoneExtension0"]').type(requestBody.extension)
            cy.getDataQa('save-address-phone-numbers').click()

            cy.location('pathname').should('eq', `/prisoner/${prisonerNumber}/personal`)
            cy.location('hash').should('eq', '#addresses')
            cy.get('.hmpps-flash-message').should('contain.text', 'Address phone number updated')
          })
        })
      }

      context('When prisoner already has a primary and postal address', () => {
        beforeEach(() => {
          source.stubExistingAddresses(source.primaryAndPostalAddresses)

          page = visitPrimaryOrPostalAddressPage()
        })

        it('Can submit a selected address type', () => {
          page.warning('primary').should('include.text', 'This person already has a primary address')
          page.warning('postal').should('include.text', 'This person already has a postal address')
        })
      })
    })
  })
})
