import Page, { type PageElement } from './page'
import { Checkboxes } from './pageElements/checkboxes'

export default class JustifyAccessPage extends Page {
  constructor() {
    super('Before you continue')
  }

  get confirmationCheckbox() {
    return new Checkboxes('confirmation')
  }

  get justificationTextarea(): PageElement<HTMLTextAreaElement> {
    return cy.get('#justification')
  }

  get submitButton(): PageElement<HTMLButtonElement> {
    return cy.getDataQa('continue-to-profile')
  }

  submitJustification(justification: string): Cypress.Chainable<unknown> {
    this.confirmationCheckbox.toggleOption('Yes')
    this.justificationTextarea.type(justification)
    return this.submitButton.click()
  }
}
