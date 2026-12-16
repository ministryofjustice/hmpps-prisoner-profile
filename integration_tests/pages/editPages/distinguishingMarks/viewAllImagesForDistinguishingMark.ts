import Page, { type PageElement } from '../../page'

export default class ViewAllImagesForDistinguishingMark extends Page {
  constructor(pageTitle: string) {
    super(pageTitle)
  }

  summary = (): PageElement => cy.get('.mark-images__summary')

  images = (): PageElement => cy.get('.mark-images__image-display-container > img')

  prisonerProfileLink = (): PageElement => cy.get('a[data-qa="mark-images-back-link"]')

  printLink = (): PageElement => cy.get('a[data-qa="mark-images-print-link"]')
}
