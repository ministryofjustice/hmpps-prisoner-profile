import Page, { type PageElement } from '../../page'

export default class ChangeNamePurposePage extends Page {
  constructor(pageTitle: string) {
    super(pageTitle)
  }

  h1 = (): PageElement => cy.get('h1')

  continueButton = (): PageElement => cy.get('button[type=submit]')

  cancelButton = (): PageElement => cy.getDataQa('cancel-button')

  errorSummary = (): PageElement => cy.get('.govuk-error-summary')
}
