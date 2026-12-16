import { subDays } from 'date-fns'
import type CaseLoad from '@ministryofjustice/hmpps-connect-dps-components/dist/types/CaseLoad'
import Page from '../pages/page'
import JustifyAccessPage from '../pages/justifyAccessPage'
import OverviewPage from '../pages/overviewPage'
import { Role } from '../../server/data/enums/role'
import type Prisoner from '../../server/data/interfaces/prisonerSearchApi/Prisoner'
import { mockCaseLoad } from '../../server/data/localMockData/caseLoad'

const prisonerNumber = 'G6123VU'

const visitOverviewPage = (expectAccessJustification = false): OverviewPage => {
  cy.signIn({ redirectPath: `/prisoner/${prisonerNumber}` })
  if (expectAccessJustification) {
    const justifyAccessPage = Page.verifyOnPage(JustifyAccessPage)
    justifyAccessPage.submitJustification('Need to check active alerts')
  }
  return Page.verifyOnPage(OverviewPage)
}

context('Profile banner', () => {
  for (const { scenario, isHighProfilePrisoner } of [
    { scenario: 'not high-profile', isHighProfilePrisoner: false },
    { scenario: 'high-profile', isHighProfilePrisoner: true },
  ]) {
    const setup = ({
      roles,
      caseLoads,
      prisonerDataOverrides,
    }: {
      roles: string[]
      caseLoads?: CaseLoad[]
      prisonerDataOverrides?: Partial<Prisoner>
    }) => {
      cy.task('reset')
      cy.setupUserAuth({ roles })
      cy.task('stubCheckHighProfilePrisoners', {
        prisonerNumbersToCheck: [prisonerNumber],
        highProfilePrisoners: isHighProfilePrisoner ? [prisonerNumber] : [],
      })
      cy.setupOverviewPageStubs({
        prisonerNumber,
        bookingId: 1102484,
        caseLoads,
        prisonerDataOverrides,
      })
    }

    context(`Given the prisoner is ${scenario}`, () => {
      context('Given the prisoner is not within the user’s caseload', () => {
        const expectAccessJustification = isHighProfilePrisoner

        beforeEach(() => {
          setup({
            roles: [Role.PrisonUser, Role.GlobalSearch],
            caseLoads: [mockCaseLoad('ZZZ')],
          })
        })

        it('Displays the profile banner', () => {
          const overviewPage = visitOverviewPage(expectAccessJustification)
          overviewPage.mainProfileBanner.shouldShowFor('Saunders, John', prisonerNumber)

          overviewPage.mainProfileBanner.infoLinks.should(infoLinks => {
            if (isHighProfilePrisoner) {
              expect(infoLinks).to.have.length(2)
              expect(infoLinks.map(({ heading, info }) => ({ heading, info }))).to.deep.equal([
                { heading: 'Category', info: 'A category' },
                { heading: 'CSRA', info: 'Standard CSRA' },
              ])
              expect(infoLinks[0].url).to.match(/\/offendercategory\/1102484$/)
              expect(infoLinks[1].url).to.equal(null)
            } else {
              expect(infoLinks).to.have.length(3)
              expect(infoLinks.map(({ heading, info }) => ({ heading, info }))).to.deep.equal([
                { heading: 'Category', info: 'A category' },
                { heading: 'CSRA', info: 'Standard CSRA' },
                { heading: 'Incentive level', info: 'Standard incentive level' },
              ])
              expect(infoLinks[0].url).to.match(/\/offendercategory\/1102484$/)
              expect(infoLinks[1].url).to.equal(null)
              expect(infoLinks[2].url).to.equal(null)
            }
          })
        })

        it('Displays the main tabs', () => {
          const overviewPage = visitOverviewPage(expectAccessJustification)
          overviewPage.mainProfileBanner.tabs.find<HTMLLIElement>('li').should($tabs => {
            const tabLabels = $tabs.map((_, tab) => tab.textContent.trim()).toArray()
            expect(tabLabels).to.deep.equal(
              isHighProfilePrisoner
                ? ['Overview', 'Personal', 'Alerts']
                : ['Overview', 'Personal', 'Alerts', 'Offences', 'Work and skills'],
            )
          })
        })

        context('Given the user has the GLOBAL_SEARCH role', () => {
          it('Displays the not-in-caseloads banner', () => {
            visitOverviewPage(expectAccessJustification)
            cy.getDataQa('visible-outside-establishment-banner').should(
              'contain.text',
              'This prisoner is not in your establishment',
            )
          })
        })

        context('Given the prisoner arrived today', () => {
          beforeEach(() => {
            cy.task('stubGetLatestArrivalDate', new Date())
          })

          it('Does not display the new arrival banner (24 hours)', () => {
            visitOverviewPage(expectAccessJustification)
            cy.getDataQa('new-arrival-banner-24').should('not.exist')
          })
        })

        context('Given the prisoner arrived 2 days ago', () => {
          beforeEach(() => {
            cy.task('stubGetLatestArrivalDate', subDays(new Date(), 2))
          })

          it('Does not display the new arrival banner (72 hours)', () => {
            visitOverviewPage(expectAccessJustification)
            cy.getDataQa('new-arrival-banner-72').should('not.exist')
          })
        })

        if (isHighProfilePrisoner) {
          it('Indicates this is a high-profile prisoner', () => {
            visitOverviewPage(expectAccessJustification)
            expectHighProfilePrisonerBanner()
          })
        } else {
          it('Does not indiciate this is a high-profile prisoner', () => {
            visitOverviewPage(expectAccessJustification)
            expectNoHighProfilePrisonerBanner()
          })
        }

        testAlerts(!isHighProfilePrisoner, expectAccessJustification)
      })

      context('Given the prisoner is within the user’s caseload', () => {
        beforeEach(() => {
          setup({ roles: [Role.PrisonUser] })
        })

        it('Displays the profile banner', () => {
          const overviewPage = visitOverviewPage()
          overviewPage.mainProfileBanner.shouldShowFor('Saunders, John', prisonerNumber)

          overviewPage.mainProfileBanner.infoLinks.should(infoLinks => {
            expect(infoLinks).to.have.length(4)
            expect(infoLinks.map(({ heading, info }) => ({ heading, info }))).to.deep.equal([
              { heading: 'Location', info: '1-1-035 location' },
              { heading: 'Category', info: 'A category' },
              { heading: 'CSRA', info: 'Standard CSRA' },
              { heading: 'Incentive level', info: 'Standard incentive level' },
            ])
            expect(infoLinks[0].url).to.match(/\/prisoner\/G6123VU\/location-details$/)
            expect(infoLinks[1].url).to.match(/\/offendercategory\/1102484$/)
            expect(infoLinks[2].url).to.match(/\/prisoner\/G6123VU\/csra-history$/)
            expect(infoLinks[3].url).to.match(/\/incentive-reviews\/prisoner\/G6123VU$/)
          })
        })

        it('Displays the main tabs', () => {
          const overviewPage = visitOverviewPage()
          overviewPage.mainProfileBanner.tabs.find<HTMLLIElement>('li').should($tabs => {
            const tabLabels = $tabs.map((_, tab) => tab.textContent.trim()).toArray()
            expect(tabLabels).to.deep.equal([
              'Overview',
              'Personal',
              'Case notes',
              'Alerts',
              'Offences',
              'Work and skills',
            ])
          })
        })

        context('Given the prisoner arrived over 2 days ago', () => {
          beforeEach(() => {
            cy.task('stubGetLatestArrivalDate', subDays(new Date(), 3))
          })

          it('Hides the not-in-caseloads banner', () => {
            visitOverviewPage()
            cy.getDataQa('hidden-outside-establishment-banner').should('exist')
          })

          it('Does not display the new arrival banner (24 hours)', () => {
            visitOverviewPage()
            cy.getDataQa('new-arrival-banner-24').should('not.exist')
          })

          it('Does not display the new arrival banner (72 hours)', () => {
            visitOverviewPage()
            cy.getDataQa('new-arrival-banner-72').should('not.exist')
          })
        })

        context('Given the prisoner arrived 2 days ago', () => {
          beforeEach(() => {
            cy.task('stubGetLatestArrivalDate', subDays(new Date(), 2))
          })

          it('Hides the not-in-caseloads banner', () => {
            visitOverviewPage()
            cy.getDataQa('hidden-outside-establishment-banner').should('exist')
          })

          it('Does not display the new arrival banner (24 hours)', () => {
            visitOverviewPage()
            cy.getDataQa('new-arrival-banner-24').should('not.exist')
          })

          it('Does display the new arrival banner (72 hours)', () => {
            visitOverviewPage()
            cy.getDataQa('new-arrival-banner-72').should('be.visible')
          })
        })

        context('Given the prisoner arrived today', () => {
          beforeEach(() => {
            cy.task('stubGetLatestArrivalDate', new Date())
          })

          it('Hides the not-in-caseloads banner', () => {
            visitOverviewPage()
            cy.getDataQa('hidden-outside-establishment-banner').should('exist')
          })

          it('Does display the new arrival banner (24 hours)', () => {
            visitOverviewPage()
            cy.getDataQa('new-arrival-banner-24').should('be.visible')
          })

          it('Does not display the new arrival banner (72 hours)', () => {
            visitOverviewPage()
            cy.getDataQa('new-arrival-banner-72').should('not.exist')
          })
        })

        if (isHighProfilePrisoner) {
          it('Does not indiciate this is a high-profile prisoner', () => {
            visitOverviewPage()
            expectNoHighProfilePrisonerBanner()
          })
        }

        testAlerts()
      })

      context('Given the prisoner is released from prison', () => {
        beforeEach(() => {
          setup({
            roles: [Role.PrisonUser, Role.GlobalSearch, Role.InactiveBookings],
            prisonerDataOverrides: { prisonId: 'OUT' },
          })
        })

        it('Displays the profile banner', () => {
          const overviewPage = visitOverviewPage()
          overviewPage.mainProfileBanner.shouldShowFor('Saunders, John', prisonerNumber)

          overviewPage.mainProfileBanner.infoLinks.should(infoLinks => {
            expect(infoLinks).to.have.length(4)
            expect(infoLinks.map(({ heading, info }) => ({ heading, info }))).to.deep.equal([
              { heading: 'Location', info: 'Released location' },
              { heading: 'Category', info: 'A category' },
              { heading: 'CSRA', info: 'Standard CSRA' },
              { heading: 'Incentive level', info: 'Standard incentive level' },
            ])
            expect(infoLinks[0].url).to.match(/\/prisoner\/G6123VU\/location-details$/)
            expect(infoLinks[1].url).to.match(/\/offendercategory\/1102484$/)
            expect(infoLinks[2].url).to.equal(null)
            expect(infoLinks[3].url).to.match(/\/incentive-reviews\/prisoner\/G6123VU$/)
          })
        })

        it('Displays the main tabs', () => {
          const overviewPage = visitOverviewPage()
          overviewPage.mainProfileBanner.tabs.find<HTMLLIElement>('li').should($tabs => {
            const tabLabels = $tabs.map((_, tab) => tab.textContent.trim()).toArray()
            expect(tabLabels).to.deep.equal([
              'Overview',
              'Personal',
              'Case notes',
              'Alerts',
              'Offences',
              'Work and skills',
            ])
          })
        })

        context('Hide the incorrect banners', () => {
          it('Hide the TRN banner', () => {
            const overviewPage = visitOverviewPage()
            overviewPage.mainProfileBanner.prisonerIsBeingTransferredBanner.should('not.exist')
          })

          it('Hide the outside your establishment banner', () => {
            visitOverviewPage()
            cy.getDataQa('visible-outside-establishment-banner').should('not.exist')
          })
        })

        it('Display the prisoner is released banner', () => {
          const overviewPage = visitOverviewPage()
          overviewPage.mainProfileBanner.prisonerIsReleasedBanner.should(
            'contain.text',
            'This person has been released',
          )
        })

        if (isHighProfilePrisoner) {
          it('Does not indiciate this is a high-profile prisoner', () => {
            visitOverviewPage()
            expectNoHighProfilePrisonerBanner()
          })
        }

        testAlerts()
      })

      context('Given the prisoner is being transferred', () => {
        beforeEach(() => {
          setup({
            roles: [Role.PrisonUser, Role.GlobalSearch, Role.InactiveBookings],
            prisonerDataOverrides: { prisonId: 'TRN' },
          })
        })

        it('Displays the profile banner', () => {
          const overviewPage = visitOverviewPage()
          overviewPage.mainProfileBanner.shouldShowFor('Saunders, John', prisonerNumber)

          overviewPage.mainProfileBanner.infoLinks.should(infoLinks => {
            expect(infoLinks).to.have.length(4)
            expect(infoLinks.map(({ heading, info }) => ({ heading, info }))).to.deep.equal([
              { heading: 'Location', info: 'Transfer location' },
              { heading: 'Category', info: 'A category' },
              { heading: 'CSRA', info: 'Standard CSRA' },
              { heading: 'Incentive level', info: 'Standard incentive level' },
            ])
            expect(infoLinks[0].url).to.match(/\/prisoner\/G6123VU\/location-details$/)
            expect(infoLinks[1].url).to.match(/\/offendercategory\/1102484$/)
            expect(infoLinks[2].url).to.match(/\/prisoner\/G6123VU\/csra-history$/)
            expect(infoLinks[3].url).to.match(/\/incentive-reviews\/prisoner\/G6123VU$/)
          })
        })

        it('Displays the main tabs', () => {
          const overviewPage = visitOverviewPage()
          overviewPage.mainProfileBanner.tabs.find<HTMLLIElement>('li').should($tabs => {
            const tabLabels = $tabs.map((_, tab) => tab.textContent.trim()).toArray()
            expect(tabLabels).to.deep.equal([
              'Overview',
              'Personal',
              'Case notes',
              'Alerts',
              'Offences',
              'Work and skills',
            ])
          })
        })

        context('Hide the incorrect banners', () => {
          it('Hide the OUT banner', () => {
            const overviewPage = visitOverviewPage()
            overviewPage.mainProfileBanner.prisonerIsReleasedBanner.should('not.exist')
          })

          it('Hide the outside your establishment banner', () => {
            visitOverviewPage()
            cy.getDataQa('visible-outside-establishment-banner').should('not.exist')
          })
        })

        it('Display the prisoner TRN banner', () => {
          const overviewPage = visitOverviewPage()
          overviewPage.mainProfileBanner.prisonerIsBeingTransferredBanner.should(
            'contain.text',
            'This prisoner is being transferred',
          )
        })

        if (isHighProfilePrisoner) {
          it('Does not indiciate this is a high-profile prisoner', () => {
            visitOverviewPage()
            expectNoHighProfilePrisonerBanner()
          })
        }

        testAlerts()
      })
    })
  }
})

function expectHighProfilePrisonerBanner(): void {
  cy.get('.hmpps-tag--high-profile').should('contain.text', 'High-profile prisoner')
  cy.getDataQa('visible-outside-establishment-banner').should(
    'contain.text',
    'Some information in this profile may be hidden',
  )
}

function expectNoHighProfilePrisonerBanner(): void {
  cy.get('.hmpps-tag--high-profile').should('not.exist')
}

function testAlerts(expectClickable = true, expectAccessJustification = false): void {
  context('Given the prisoner has alerts', () => {
    beforeEach(() => {
      cy.task('stubAlertDetails')
    })

    if (!expectClickable) {
      it('Shows non-clickable alert flags', () => {
        const overviewPage = visitOverviewPage(expectAccessJustification)
        const { mainProfileBanner } = overviewPage
        mainProfileBanner.alerts.children().should('have.length', '8')
        mainProfileBanner.alerts.find(':nth-child(1)').should('contain.text', 'Cat A')
        mainProfileBanner.alerts.find(':nth-child(2)').should('contain.text', 'Arsonist')
        mainProfileBanner.alerts.find(':nth-child(3)').should('contain.text', 'Concerted indiscipline')
        mainProfileBanner.alerts.find(':nth-child(4)').should('contain.text', 'Controlled unlock')
        mainProfileBanner.alerts.find(':nth-child(5)').should('contain.text', 'Gang member')
        mainProfileBanner.alerts.find(':nth-child(6)').should('contain.text', 'Hidden disability')
        mainProfileBanner.alerts.find(':nth-child(7)').should('contain.text', 'Veteran')
        mainProfileBanner.alerts.find(':nth-child(8)').should('contain.text', '+74 active alerts')
        mainProfileBanner.alerts.find('a.dps-alert-status').should('not.exist')
      })

      it('Doesn’t show a modal when clicking alert flag', () => {
        const overviewPage = visitOverviewPage(expectAccessJustification)
        overviewPage.alertModal.should('not.exist')
        overviewPage.mainProfileBanner.alerts.children().eq(1).click()
        overviewPage.alertModal.should('not.exist')
      })
    } else {
      it('Shows clickable alert flags', () => {
        const overviewPage = visitOverviewPage(expectAccessJustification)
        const { mainProfileBanner } = overviewPage
        mainProfileBanner.alerts.children().should('have.length', '8')
        mainProfileBanner.alerts.find(':nth-child(1)').should('contain.text', 'Cat A')
        mainProfileBanner.alerts.find(':nth-child(2)').should('contain.text', 'Arsonist')
        mainProfileBanner.alerts.find(':nth-child(3)').should('contain.text', 'Concerted indiscipline')
        mainProfileBanner.alerts.find(':nth-child(4)').should('contain.text', 'Controlled unlock')
        mainProfileBanner.alerts.find(':nth-child(5)').should('contain.text', 'Gang member')
        mainProfileBanner.alerts.find(':nth-child(6)').should('contain.text', 'Hidden disability')
        mainProfileBanner.alerts.find(':nth-child(7)').should('contain.text', 'Veteran')
        mainProfileBanner.alerts.find(':nth-child(8)').should('contain.text', '+74 active alerts')
        mainProfileBanner.alerts.find('a.dps-alert-status').should('have.length', '6')
      })

      it('Shows modal when clicking alert flag', () => {
        const overviewPage = visitOverviewPage(expectAccessJustification)
        overviewPage.alertModal.should('not.be.visible')
        overviewPage.mainProfileBanner.alerts.children().eq(1).click()
        overviewPage.alertModal.should('not.have.a.property', 'hidden')
        overviewPage.alertModal.should('not.have.css', 'display', 'none')
        overviewPage.alertModal.should('be.visible')
        overviewPage.alertModalBody.contains('h2', 'Arsonist')
        overviewPage.alertModalCloseTriggers.eq(1).click()
        overviewPage.alertModal.should('have.css', 'display', 'none')
        overviewPage.alertModal.should('not.be.visible')
      })
    }
  })
}
