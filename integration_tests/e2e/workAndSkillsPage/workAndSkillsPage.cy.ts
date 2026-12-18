import Page from '../../pages/page'
import JustifyAccessPage from '../../pages/justifyAccessPage'
import NotFoundPage from '../../pages/notFoundPage'
import WorkAndSkillsPage from '../../pages/workAndSkillsPage'
import { Role } from '../../../server/data/enums/role'
import type Prisoner from '../../../server/data/interfaces/prisonerSearchApi/Prisoner'
import { permissionsTests } from '../permissionsTests'

const prisonerNumber = 'G6123VU'

const visitWorkAndSkillsPage = ({ failOnStatusCode = true } = {}) => {
  cy.signIn({ failOnStatusCode, redirectPath: `/prisoner/${prisonerNumber}/work-and-skills` })
}

const visitHighProfileWorkAndSkillsPage = () => {
  cy.task('stubCheckHighProfilePrisoners', {
    prisonerNumbersToCheck: [prisonerNumber],
    highProfilePrisoners: [prisonerNumber],
  })
  cy.visit(`/prisoner/${prisonerNumber}/work-and-skills`)
}

context('Work and skills page', () => {
  context('Permissions', () => {
    const visitPage = (prisonerDataOverrides: Partial<Prisoner>) => {
      cy.setupBannerStubs({ prisonerNumber, prisonerDataOverrides })
      cy.setupWorkAndSkillsPageStubs({ prisonerNumber })
      visitWorkAndSkillsPage({ failOnStatusCode: false })
    }

    permissionsTests({ prisonerNumber, pageToDisplay: WorkAndSkillsPage, visitPage })
  })

  context('With a prisoner outside the user’s caseloads', () => {
    beforeEach(() => {
      cy.task('reset')
      cy.setupUserAuth({ roles: [Role.PrisonUser, Role.GlobalSearch] })
      cy.setupComponentsData()
      cy.setupBannerStubs({ prisonerNumber, prisonerDataOverrides: { prisonId: 'ZZZ' } })
      cy.setupWorkAndSkillsPageStubs({ prisonerNumber })
      visitWorkAndSkillsPage()
    })

    it('Work and skills page is displayed', () => {
      const workAndSkillsPage = Page.verifyOnPage(WorkAndSkillsPage)
      workAndSkillsPage.main().should('be.visible')
    })

    it('Work and skills page is inaccessible for a high-profile prisoner', () => {
      visitHighProfileWorkAndSkillsPage()

      const justifyAccessPage = Page.verifyOnPage(JustifyAccessPage)
      justifyAccessPage.submitJustification('Need to check active alerts')

      Page.verifyOnPage(NotFoundPage)
    })

    it('Doesn’t dislpay the link to the 7 day schedule', () => {
      cy.getDataQa('hidden-7-day-schedule').should('exist')
    })
  })

  context('With a prisoner within the user’s caseloads', () => {
    beforeEach(() => {
      cy.task('reset')
      cy.setupUserAuth()
      cy.setupComponentsData()
      cy.setupBannerStubs({ prisonerNumber })
      cy.setupWorkAndSkillsPageStubs({ prisonerNumber })
      visitWorkAndSkillsPage()
    })

    it('Work and skills page is displayed', () => {
      const workAndSkillsPage = Page.verifyOnPage(WorkAndSkillsPage)
      workAndSkillsPage.main().should('be.visible')
    })

    it('Work and skills page is displayed for a high-profile prisoner', () => {
      visitHighProfileWorkAndSkillsPage()
      const workAndSkillsPage = Page.verifyOnPage(WorkAndSkillsPage)
      workAndSkillsPage.main().should('be.visible')
    })

    it('should contain elements with CSS classes linked to Google Analytics', () => {
      cy.get('.info__links').should('exist')
      cy.get('.hmpps-profile-tab-links').should('exist')
      cy.get('.hmpps-sidebar').should('exist')
    })

    it('Displays the Work and skills tab as active', () => {
      const workAndSkillsPage = Page.verifyOnPage(WorkAndSkillsPage)
      workAndSkillsPage.mainProfileBanner.activeTab.should('contain.text', 'Work and skills')
    })

    context('404 page', () => {
      it('Photo page should go to 404 not found page', () => {
        cy.visit('/prisoner/asudhsdudhid/work-and-skills', { failOnStatusCode: false })
        Page.verifyOnPage(NotFoundPage)
      })
    })

    context('Sidebar', () => {
      it('Sidebar is displayed', () => {
        const workAndSkillsPage = Page.verifyOnPage(WorkAndSkillsPage)
        workAndSkillsPage.sidebar().should('exist')
        workAndSkillsPage.sidebar().contains('a', 'Courses and qualifications')
        workAndSkillsPage.sidebar().contains('a', 'Work and activities')
        workAndSkillsPage.sidebar().contains('a', 'Employability skills')
        workAndSkillsPage.sidebar().contains('a', 'Goals')
        workAndSkillsPage.sidebar().contains('a', 'Functional skills')
      })
    })
  })

  context('With a prisoner who was released', () => {
    beforeEach(() => {
      cy.task('reset')
      cy.setupUserAuth({ roles: [Role.PrisonUser, Role.InactiveBookings] })
      cy.setupComponentsData()
      cy.setupBannerStubs({ prisonerNumber, prisonerDataOverrides: { prisonId: 'OUT' } })
      cy.setupWorkAndSkillsPageStubs({ prisonerNumber })
      visitWorkAndSkillsPage()
    })

    it('Work and skills page is displayed', () => {
      const workAndSkillsPage = Page.verifyOnPage(WorkAndSkillsPage)
      workAndSkillsPage.main().should('be.visible')
    })

    it('Work and skills page is displayed for a high-profile prisoner', () => {
      visitHighProfileWorkAndSkillsPage()
      const workAndSkillsPage = Page.verifyOnPage(WorkAndSkillsPage)
      workAndSkillsPage.main().should('be.visible')
    })
  })

  context('With a prisoner being transferred', () => {
    beforeEach(() => {
      cy.task('reset')
      cy.setupUserAuth({ roles: [Role.PrisonUser, Role.GlobalSearch, Role.InactiveBookings] })
      cy.setupComponentsData()
      cy.setupBannerStubs({ prisonerNumber, prisonerDataOverrides: { prisonId: 'TRN' } })
      cy.setupWorkAndSkillsPageStubs({ prisonerNumber })
      visitWorkAndSkillsPage()
    })

    it('Work and skills page is displayed', () => {
      const workAndSkillsPage = Page.verifyOnPage(WorkAndSkillsPage)
      workAndSkillsPage.main().should('be.visible')
    })

    it('Work and skills page is displayed for a high-profile prisoner', () => {
      visitHighProfileWorkAndSkillsPage()
      const workAndSkillsPage = Page.verifyOnPage(WorkAndSkillsPage)
      workAndSkillsPage.main().should('be.visible')
    })
  })
})
