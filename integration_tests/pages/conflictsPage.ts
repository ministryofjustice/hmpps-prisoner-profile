import Page, { type PageElement } from './page'

export default class ConflictsPage extends Page {
  constructor() {
    super('What was the most recent conflict John Saunders served in?')
  }

  warZoneRadioOptions = (): PageElement => cy.get(`input[name=warZoneCode]`)

  warZoneRadio = (): PageElement => cy.get(`input[name=warZoneCode][value=AFG]`)

  saveAndReturnButton = (): PageElement => cy.getDataQa('save-and-return-submit-button')

  cancelButton = (): PageElement => cy.getDataQa('cancel-button')
}
