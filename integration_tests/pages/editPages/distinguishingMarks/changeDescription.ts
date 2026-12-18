import Page, { type PageElement } from '../../page'

export default class ChangeDescription extends Page {
  constructor(pageTitle: string) {
    super(pageTitle)
  }

  h1 = (): PageElement => cy.get('h1')

  descriptionField = (): PageElement => cy.get('textarea')

  saveBtn = (): PageElement => cy.get('button[type=submit]')
}
