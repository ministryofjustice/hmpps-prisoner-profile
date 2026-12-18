import type { PageElement } from '../page'

export default class {
  private get card(): PageElement<HTMLDivElement> {
    return cy.get('.hmpps-mini-banner')
  }

  shouldNotExist(): Cypress.Chainable<unknown> {
    return this.card.should('not.exist')
  }

  shouldShowFor(name: string, prisonerNumber: string): Cypress.Chainable<unknown> {
    this.card.find('.hmpps-mini-banner__name').should('contain.text', name)
    return this.card.find('.hmpps-mini-banner__name').should('contain.text', prisonerNumber)
  }
}
