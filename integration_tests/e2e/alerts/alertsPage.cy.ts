import Page from '../../pages/page'
import AlertsPage from '../../pages/alertsPage'
import JustifyAccessPage from '../../pages/justifyAccessPage'
import NotFoundPage from '../../pages/notFoundPage'
import { Role } from '../../../server/data/enums/role'
import type Prisoner from '../../../server/data/interfaces/prisonerSearchApi/Prisoner'
import { emptyAlertsMock } from '../../../server/data/localMockData/pagedAlertsMock'
import { permissionsTests } from '../permissionsTests'

const visitActiveAlertsPage = ({ failOnStatusCode = true } = {}) => {
  cy.signIn({ failOnStatusCode, redirectPath: '/prisoner/G6123VU/alerts/active' })
}

const visitInactiveAlertsPage = ({ failOnStatusCode = true } = {}) => {
  cy.signIn({ failOnStatusCode, redirectPath: '/prisoner/G6123VU/alerts/inactive?page=2' })
}

const visitEmptyAlertsPage = () => {
  cy.signIn({ redirectPath: '/prisoner/A1234BC/alerts/active' })
}

context('Alerts Page - Permissions', () => {
  context('Active alerts', () => {
    const visitPage = (prisonerDataOverrides: Partial<Prisoner>) => {
      cy.setupBannerStubs({ prisonerNumber: 'G6123VU' })
      cy.setupAlertsPageStubs({ prisonerNumber: 'G6123VU', bookingId: 1102484, prisonerDataOverrides })
      cy.task('stubActiveAlerts')
      visitActiveAlertsPage({ failOnStatusCode: false })
    }

    permissionsTests({
      prisonerNumber: 'G6123VU',
      visitPage,
      pageWithTitleToDisplay: { page: AlertsPage, title: 'Active alerts' },
    })
  })
})

context('Alerts API enabled prison', () => {
  context('Alerts Page - User does not have Update Alerts role', () => {
    beforeEach(() => {
      cy.task('reset')
      cy.setupUserAuth()
      cy.setupComponentsData()
      cy.setupBannerStubs({ prisonerNumber: 'G6123VU' })
    })

    context('Active Alerts', () => {
      let alertsPage: AlertsPage

      beforeEach(() => {
        cy.setupAlertsPageStubs({ prisonerNumber: 'G6123VU', bookingId: 1102484 })
        cy.task('stubActiveAlerts')
        visitActiveAlertsPage()
        alertsPage = Page.verifyOnPageWithTitle(AlertsPage, 'Active alerts')
      })

      it('should show Alerts tab as active', () => {
        alertsPage.mainProfileBanner.activeTab.should('contain.text', 'Alerts')
      })

      it('should contain elements with CSS classes linked to Google Analytics', () => {
        cy.get('.info__links').should('exist')
        cy.get('.hmpps-profile-tab-links').should('exist')
      })

      it('Does not display the add alert button', () => {
        alertsPage.addAlertButton().should('not.exist')
      })

      it('Does not display the add more details or close alert link for each alert', () => {
        alertsPage.addMoreDetailsLink().should('not.exist')
        alertsPage.closeAlertLink().should('not.exist')
      })

      it('Displays the active alerts tab selected with correct count', () => {
        alertsPage.selectedTab().contains('a', 'Active (80 alerts)')
      })

      it('Displays the list with 20 items', () => {
        alertsPage.alertsList().children().should('have.length', 20)
      })

      it('Displays alert details', () => {
        alertsPage.alertsListItem().first().should('contain.text', 'Notes about why this social care alert was added')
      })

      it('Displays the pagination correctly', () => {
        alertsPage.pagedList.headerPreviousLink.should('not.exist')
        alertsPage.pagedList.headerCurrentPage.contains('1')
        alertsPage.pagedList.headerNextLink.should('exist')
        alertsPage.pagedList.headerPageLinks.should('have.length', 4)
        alertsPage.pagedList.footerPageLinks.should('have.length', 4)
      })

      it('Displays the pagination summary correctly', () => {
        alertsPage.pagedList.headerResults.contains('Showing 1 to 20 of 80 alerts')
        alertsPage.pagedList.footerResults.contains('Showing 1 to 20 of 80 alerts')
        alertsPage.pagedList.headerViewAllLink.should('exist')
      })
    })

    context('Inactive Alerts', () => {
      let alertsPage: AlertsPage

      beforeEach(() => {
        cy.setupAlertsPageStubs({ prisonerNumber: 'G6123VU', bookingId: 1102484 })
        cy.task('stubInactiveAlerts')
        visitInactiveAlertsPage()
        alertsPage = Page.verifyOnPageWithTitle(AlertsPage, 'Inactive alerts')
      })

      it('should show Alerts tab as active', () => {
        alertsPage.mainProfileBanner.activeTab.should('contain.text', 'Alerts')
      })

      it('Displays the inactive alerts tab selected with correct count', () => {
        alertsPage.selectedTab().contains('a', 'Inactive (80 alerts)')
      })

      it('Displays the list with 20 items', () => {
        alertsPage.alertsList().children().should('have.length', 20)
      })

      it('Displays the pagination correctly', () => {
        alertsPage.pagedList.headerPreviousLink.should('exist')
        alertsPage.pagedList.headerCurrentPage.contains('2')
        alertsPage.pagedList.headerNextLink.should('exist')
        alertsPage.pagedList.headerPageLinks.should('have.length', 4)
        alertsPage.pagedList.footerPageLinks.should('have.length', 4)
      })

      it('Displays the pagination summary correctly', () => {
        alertsPage.pagedList.headerResults.contains('Showing 21 to 40 of 80 alerts')
        alertsPage.pagedList.footerResults.contains('Showing 21 to 40 of 80 alerts')
        alertsPage.pagedList.headerViewAllLink.should('exist')
      })
    })

    context('No Active Alerts', () => {
      let alertsPage: AlertsPage

      beforeEach(() => {
        cy.setupAlertsPageStubs({ prisonerNumber: 'A1234BC', bookingId: 1234567 })
        cy.task('stubActiveAlerts', emptyAlertsMock)
        cy.setupBannerStubs({ prisonerNumber: 'G6123VU', bookingId: 1234567 })
        cy.task('stubGetAlerts', emptyAlertsMock)
        visitEmptyAlertsPage()
        alertsPage = Page.verifyOnPageWithTitle(AlertsPage, 'Active alerts')
      })

      it('Displays the active alerts tab selected with correct count', () => {
        alertsPage.selectedTab().contains('a', 'Active (0 alerts)')
      })

      it('Displays the empty state message', () => {
        alertsPage.alertsList().should('not.exist')
        alertsPage.alertsEmptyState().should('contain', 'John Middle Names Saunders does not have any active alerts')
      })

      it('Displays no pagination or pagination summary', () => {
        alertsPage.pagedList.header.should('not.exist')
        alertsPage.pagedList.footer.should('not.exist')
      })
    })

    context('Paging', () => {
      let alertsPage: AlertsPage

      beforeEach(() => {
        cy.setupAlertsPageStubs({ prisonerNumber: 'G6123VU', bookingId: 1102484 })
        cy.task('stubActiveAlerts')
        cy.task('stubActiveAlertsPage2')
        visitActiveAlertsPage()
        alertsPage = Page.verifyOnPageWithTitle(AlertsPage, 'Active alerts')
      })

      it('Moves to page 2 when clicking Next and back to page 1 when clicking Previous', () => {
        alertsPage.pagedList.headerCurrentPage.contains('1')
        alertsPage.pagedList.headerNextLink.click()
        cy.location('href').should('contain', 'page=2')
        alertsPage.pagedList.headerCurrentPage.contains('2')
        alertsPage.pagedList.headerResults.contains('Showing 21 to 40 of 80 alerts')

        alertsPage.pagedList.headerPreviousLink.click()
        cy.location('href').should('contain', 'page=1')
        alertsPage.pagedList.headerCurrentPage.contains('1')
        alertsPage.pagedList.headerResults.contains('Showing 1 to 20 of 80 alerts')
      })
    })

    context('Sorting', () => {
      let alertsPage: AlertsPage

      beforeEach(() => {
        cy.setupAlertsPageStubs({ prisonerNumber: 'G6123VU', bookingId: 1102484 })
        cy.task('stubActiveAlerts')
        cy.task('stubActiveAlertsSorted')
        visitActiveAlertsPage()
        alertsPage = Page.verifyOnPageWithTitle(AlertsPage, 'Active alerts')
      })

      it('Displays the active alerts tab and sorts results by Start date (oldest)', () => {
        alertsPage.sort().invoke('val').should('eq', 'dateCreated,DESC') // Default sort - Start date (most recent)
        alertsPage.alertsListItem().first().contains('Start date: 24 October 2022 by James T Kirk')

        alertsPage.sort().select('Start date (oldest)')

        alertsPage.sort().invoke('val').should('eq', 'dateCreated,ASC')
        alertsPage.alertsListItem().first().contains('Start date: 10 June 2020 by Dom Bull')
      })
    })

    context('Filtering', () => {
      let alertsPage: AlertsPage

      beforeEach(() => {
        cy.setupAlertsPageStubs({ prisonerNumber: 'G6123VU', bookingId: 1102484 })
        cy.task('stubActiveAlerts')
        cy.task('stubActiveAlertsFiltered')
        visitActiveAlertsPage()
        alertsPage = Page.verifyOnPageWithTitle(AlertsPage, 'Active alerts')
      })

      it('Displays the active alerts tab and filters results', () => {
        alertsPage.alertsList().children().should('have.length', 20)

        alertsPage.filterCheckbox().click({ force: true })
        alertsPage.filterApplyButton().click()

        alertsPage.alertsList().children().should('have.length', 1)
      })
    })
  })

  context('Alerts Page - High-profile prisoners', () => {
    beforeEach(() => {
      cy.task('reset')
      cy.setupComponentsData()
      cy.setupBannerStubs({ prisonerNumber: 'G6123VU' })
    })

    const visitAlertsInPrison = (active: 'active' | 'inactive', roles: Role[], prisonId: string) => {
      cy.setupUserAuth({ roles: [Role.PrisonUser, ...roles] })
      cy.task('stubCheckHighProfilePrisoners', {
        prisonerNumbersToCheck: ['G6123VU'],
        highProfilePrisoners: ['G6123VU'],
      })
      cy.setupAlertsPageStubs({
        prisonerNumber: 'G6123VU',
        bookingId: 1102484,
        prisonerDataOverrides: { prisonId },
      })
      if (active === 'inactive') {
        cy.task('stubInactiveAlerts')
        visitInactiveAlertsPage()
      } else {
        cy.task('stubActiveAlerts')
        visitActiveAlertsPage()
      }
    }

    context('Active alerts', () => {
      it('Displays alert details of a high-profile prisoner in caseloads', () => {
        visitAlertsInPrison('active', [], 'MDI')

        const alertsPage = Page.verifyOnPageWithTitle(AlertsPage, 'Active alerts')
        alertsPage.tabs().should($tabs => {
          const tabs = $tabs.map((_, tab) => tab.textContent.trim()).toArray()
          expect(tabs).to.have.length(2)
          expect(tabs[0]).to.contain('Active')
          expect(tabs[1]).to.contain('Inactive')
        })
        alertsPage.alertsListItem().first().should('contain.text', 'Notes about why this social care alert was added')
      })

      it('Hides alert details of a high-profile prisoner outside caseloads', () => {
        visitAlertsInPrison('active', [Role.GlobalSearch], 'ZZZ')

        const justifyAccessPage = Page.verifyOnPage(JustifyAccessPage)
        justifyAccessPage.submitJustification('Need to check active alerts')

        const alertsPage = Page.verifyOnPageWithTitle(AlertsPage, 'Active alerts')
        alertsPage.tabs().should($tabs => {
          const tabs = $tabs.map((_, tab) => tab.textContent.trim()).toArray()
          expect(tabs).to.have.length(1)
          expect(tabs[0]).to.contain('Active')
        })
        alertsPage
          .alertsListItem()
          .first()
          .should('not.contain.text', 'Notes about why this social care alert was added')
      })

      it('Displays alert details of a high-profile prisoner after release', () => {
        visitAlertsInPrison('active', [Role.InactiveBookings], 'OUT')

        const alertsPage = Page.verifyOnPageWithTitle(AlertsPage, 'Active alerts')
        alertsPage.tabs().should($tabs => {
          const tabs = $tabs.map((_, tab) => tab.textContent.trim()).toArray()
          expect(tabs).to.have.length(2)
          expect(tabs[0]).to.contain('Active')
          expect(tabs[1]).to.contain('Inactive')
        })
        alertsPage.alertsListItem().first().should('contain.text', 'Notes about why this social care alert was added')
      })

      it('Displays alert details of a high-profile prisoner whilst being transferred', () => {
        visitAlertsInPrison('active', [Role.GlobalSearch, Role.InactiveBookings], 'TRN')

        const alertsPage = Page.verifyOnPageWithTitle(AlertsPage, 'Active alerts')
        alertsPage.tabs().should($tabs => {
          const tabs = $tabs.map((_, tab) => tab.textContent.trim()).toArray()
          expect(tabs).to.have.length(2)
          expect(tabs[0]).to.contain('Active')
          expect(tabs[1]).to.contain('Inactive')
        })
        alertsPage.alertsListItem().first().should('contain.text', 'Notes about why this social care alert was added')
      })
    })

    context('Inactive alerts', () => {
      it('Displays inactive alert details of a high-profile prisoner in caseloads', () => {
        visitAlertsInPrison('inactive', [], 'MDI')

        const alertsPage = Page.verifyOnPageWithTitle(AlertsPage, 'Inactive alerts')
        alertsPage.alertsListItem().first().should('contain.text', 'Notes about why this social care alert was added')
      })

      it('Forbids access to inactive alerts of a high-profile prisoner outside caseloads', () => {
        visitAlertsInPrison('inactive', [Role.GlobalSearch], 'ZZZ')

        const justifyAccessPage = Page.verifyOnPage(JustifyAccessPage)
        justifyAccessPage.submitJustification('Need to check active alerts')

        Page.verifyOnPage(NotFoundPage)
      })

      it('Displays inactive alert details of a high-profile prisoner after release', () => {
        visitAlertsInPrison('inactive', [Role.InactiveBookings], 'OUT')

        const alertsPage = Page.verifyOnPageWithTitle(AlertsPage, 'Inactive alerts')
        alertsPage.alertsListItem().first().should('contain.text', 'Notes about why this social care alert was added')
      })

      it('Displays inactive alert details of a high-profile prisoner whilst being transferred', () => {
        visitAlertsInPrison('inactive', [Role.GlobalSearch, Role.InactiveBookings], 'TRN')

        const alertsPage = Page.verifyOnPageWithTitle(AlertsPage, 'Inactive alerts')
        alertsPage.alertsListItem().first().should('contain.text', 'Notes about why this social care alert was added')
      })
    })
  })

  context('Alerts Page - User has Update Alert role', () => {
    let alertsPage: AlertsPage

    beforeEach(() => {
      cy.task('reset')
      cy.setupUserAuth({ roles: [Role.PrisonUser, Role.UpdateAlert] })
      cy.setupComponentsData()
      cy.setupBannerStubs({ prisonerNumber: 'G6123VU' })
      cy.setupAlertsPageStubs({ prisonerNumber: 'G6123VU', bookingId: 1102484 })
      cy.task('stubActiveAlerts')
      visitActiveAlertsPage()
      alertsPage = Page.verifyOnPageWithTitle(AlertsPage, 'Active alerts')
    })

    it('Displays the add alert button', () => {
      alertsPage.addAlertButton()
    })

    it('Displays the add more details and close alert links for each alert', () => {
      alertsPage.addMoreDetailsLink().should('be.visible')
      alertsPage.closeAlertLink().should('be.visible')
    })
  })

  it('Alert page should go to 404 not found page', () => {
    cy.task('reset')
    cy.setupUserAuth()
    cy.setupComponentsData()
    cy.setupBannerStubs({ prisonerNumber: 'G6123VU' })
    cy.setupAlertsPageStubs({ prisonerNumber: 'G6123VU', bookingId: 1102484 })
    cy.task('stubActiveAlerts')
    cy.signIn({ failOnStatusCode: false, redirectPath: '/prisoner/asudhsdudhid/alerts/active' })
    Page.verifyOnPage(NotFoundPage)
  })
})

context('Alerts API Unavailable', () => {
  let alertsPage: AlertsPage

  beforeEach(() => {
    cy.task('reset')
    cy.setupUserAuth()
    cy.setupComponentsData()
    cy.task('stubPrisonerData', { prisonerNumber: 'G6123VU' })
    cy.task('stubEventsForProfileImage', 'G6123VU')
    cy.task('stubAssessments', 1102484)
    cy.task('stubInmateDetail', { bookingId: 1102484 })
    cy.task('stubGetCurrentCsip', 'G6123VU')
    cy.task('stubGetLatestArrivalDate', '2024-01-01')
    visitActiveAlertsPage()
    alertsPage = Page.verifyOnPageWithTitle(AlertsPage, 'Alerts')
  })

  it('Display the API unavailable banner in the profile banner', () => {
    alertsPage.bannerApiUnavailableBanner().should('be.visible')
    alertsPage.bannerApiUnavailableBanner().should('contain', 'Alerts are currently unavailable')
  })

  it('Display the API unavailable banner in the page', () => {
    alertsPage.pageApiUnavailableBanner().should('be.visible')
    alertsPage.pageApiUnavailableBanner().should('contain', 'Alerts are currently unavailable')
  })
})
