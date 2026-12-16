import type { PageElement } from '../page'

export default class {
  private get container(): PageElement<HTMLDivElement> {
    return cy.get('.hmpps-profile-banner')
  }

  shouldNotExist(): Cypress.Chainable<unknown> {
    return this.container.should('not.exist')
  }

  get prisonerIsReleasedBanner(): PageElement<HTMLDivElement> {
    return cy.getDataQa('OUT-establishment-banner')
  }

  get prisonerIsBeingTransferredBanner(): PageElement<HTMLDivElement> {
    return cy.getDataQa('TRN-establishment-banner')
  }

  get prisonerName(): Cypress.Chainable<string> {
    return this.container
      .find<HTMLHeadingElement>('.hmpps-profile-prisoner-name')
      .then($element => $element.text().trim())
  }

  get prisonerNumber(): Cypress.Chainable<string> {
    return this.container
      .find<HTMLParagraphElement>('.hmpps-profile-prisoner-number')
      .then($element => $element.text().trim())
  }

  shouldShowFor(name: string, prisonerNumber: string): Cypress.Chainable<unknown> {
    this.prisonerName.should('contain', name)
    return this.prisonerNumber.should('contain', prisonerNumber)
  }

  get infoLinks(): Cypress.Chainable<{ heading: string; info: string; url: string | null }[]> {
    return this.container.find<HTMLDivElement>('.info__links > div').then($infoLinks => {
      return $infoLinks
        .map((_, infoLink) => {
          return {
            heading: infoLink.querySelector('h3')?.textContent?.trim() ?? '',
            info: (infoLink.querySelector('a') ?? infoLink.querySelector('span'))?.textContent?.trim(),
            url: infoLink.querySelector('a')?.href ?? null,
          }
        })
        .toArray()
    })
  }

  get alerts(): PageElement<HTMLUListElement> {
    return this.container.getDataQa('alert-flags')
  }

  get tabs(): PageElement<HTMLUListElement> {
    return this.container.find('.hmpps-profile-tab-links')
  }

  get activeTab(): PageElement<HTMLLIElement> {
    return this.tabs.getDataQa('active-tab')
  }
}
