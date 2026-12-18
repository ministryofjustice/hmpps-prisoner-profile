import MainProfileBanner from './pageElements/mainProfileBanner'
import MiniProfileBanner from './pageElements/miniProfileBanner'

export type PageElement<Element = HTMLElement> = Cypress.Chainable<JQuery<Element>>

export default abstract class Page {
  static verifyOnPage<T extends Page>(constructor: new (...args: unknown[]) => T, ...args: unknown[]): T {
    return new constructor(...args)
  }

  static verifyOnPageWithTitle<T extends Page>(constructor: new (title: string) => T, title: string): T {
    return new constructor(title)
  }

  constructor(private readonly title: string) {
    this.checkOnPage()
  }

  checkOnPage(): void {
    cy.get('body').then($ele => {
      if ($ele.find('h1').length > 0) {
        cy.get('h1').contains(this.title)
      } else {
        // Do Something
      }
    })
  }

  signOut = (): PageElement => cy.get('[data-qa=signOut]')

  manageDetails = (): PageElement => cy.get('[data-qa=manageDetails]')

  apiErrorBanner = (): PageElement<HTMLDivElement> => cy.get('.hmpps-api-error-banner')

  flashMessage = (): PageElement<HTMLDivElement> => cy.get('.hmpps-flash-message')

  errorMessage = (): PageElement<HTMLDivElement> => cy.get('.govuk-error-summary')

  get miniProfileBanner() {
    return new MiniProfileBanner()
  }

  get mainProfileBanner() {
    return new MainProfileBanner()
  }
}
