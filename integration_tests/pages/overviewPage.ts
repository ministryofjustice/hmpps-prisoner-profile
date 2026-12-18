import Page, { type PageElement } from './page'
import XrayBodyScansCard from './pageElements/xrayBodyScansCard'

export default class OverviewPage extends Page {
  constructor() {
    super('Overview')
  }

  get dpsBanner(): PageElement<HTMLDivElement> {
    return cy.get('.dps-banner')
  }

  headerChangeLocation = (): PageElement => cy.getDataQa('header-change-location')

  // Mini Summary

  moneyVisitsNonAssociationsGroup = (): PageElement => cy.getDataQa('overview-mini-summary-group-a')

  moneyVisitsNonAssociationsGroup_MacroHeader = (): PageElement =>
    cy.get('[data-qa=overview-mini-summary-group-a] [data-qa=summary-header]').first()

  moneyCard = (): PageElement => this.moneyVisitsNonAssociationsGroup().find('#money')

  visitsCard = (): PageElement => this.moneyVisitsNonAssociationsGroup().find('#visits')

  nonAssociationsCard = (): PageElement => this.moneyVisitsNonAssociationsGroup().find(' #non-associations')

  nonAssociations = () => ({
    table: (): PageElement => cy.getDataQa('non-associations-table'),
    rows: (): PageElement => this.nonAssociations().table().get('tr'),
    row: (rowNumber: number) => {
      const row = this.nonAssociations().table().find('tr').eq(rowNumber).find('th, td')
      return {
        prisonerName: (): PageElement => row.eq(0).find('a'),
        prisonNumber: (): PageElement => row.eq(1),
        location: (): PageElement => row.eq(2),
        reciprocalReason: (): PageElement => row.eq(3),
      }
    },
  })

  contactsGroup = (): PageElement => cy.getDataQa('overview-mini-summary-group-b')

  externalContacts = () => {
    const card = (): PageElement => this.contactsGroup().find('#external-contacts')
    return {
      card,
      officialHeading: (): PageElement => card().findDataQa('external-contacts-bottom-label'),
      official: (): PageElement => card().findDataQa('external-contacts-bottom-content-1'),
      socialHeading: (): PageElement => card().findDataQa('external-contacts-top-label'),
      social: (): PageElement => card().findDataQa('external-contacts-top-content'),
      link: (): PageElement => card().findDataQa('external-contacts-link'),
    }
  }

  staffContacts = (): PageElement => this.contactsGroup().find('#staff-contacts')

  resettlementWorkerName = (): PageElement => cy.get('[data-qa=staff-contacts] dl div:nth-child(7) dd')

  primaryPomName = (): PageElement => cy.get('[data-qa=staff-contacts] dl div:nth-child(4) dd')

  secondaryPomName = (): PageElement => cy.get('[data-qa=staff-contacts] dl div:nth-child(5) dd')

  miniSummaryGroupC = (): PageElement => cy.getDataQa('overview-mini-summary-group-c')

  miniSummaryGroupD = (): PageElement => cy.getDataQa('overview-mini-summary-group-d')

  miniSummaryCard = (group: string, id: string): PageElement =>
    cy.getDataQa(`overview-mini-summary-group-${group}`).find(`#${id}`)

  adjudicationsSummary = (): PageElement => this.miniSummaryCard('c', 'adjudications')

  incentivesCard = (): PageElement => this.miniSummaryCard('c', 'incentives')

  categoryCard = (): PageElement => this.miniSummaryCard('c', 'category')

  csraCard = (): PageElement => this.miniSummaryCard('d', 'csra')

  csipCard = (): PageElement => this.miniSummaryCard('d', 'csip')

  propertyCard = (): PageElement => this.miniSummaryCard('d', 'property')

  personalDetails = () => {
    const card = (): PageElement => cy.getDataQa('personal-details')
    return {
      dateOfBirth: (): PageElement => card().findDataQa('date-of-birth'),
      age: (): PageElement => card().findDataQa('age'),
      nationality: (): PageElement => card().findDataQa('nationality'),
      spokenLanguage: (): PageElement => card().findDataQa('spoken-language'),
      ethnicGroup: (): PageElement => card().findDataQa('ethnic-group'),
      religionOrBelief: (): PageElement => card().findDataQa('religion-or-belief'),
      croNumber: (): PageElement => card().findDataQa('cro-number'),
      pncNumber: (): PageElement => card().findDataQa('pnc-number'),
    }
  }

  schedule = () => ({
    morning: () => ({
      column: (): PageElement => cy.getDataQa('morning-schedule'),
      item: (itemNumber: number): PageElement =>
        this.schedule().morning().column().findDataQa('schedule-item').eq(itemNumber),
    }),
    afternoon: () => ({
      column: (): PageElement => cy.getDataQa('afternoon-schedule'),
      item: (itemNumber: number): PageElement =>
        this.schedule().afternoon().column().findDataQa('schedule-item').eq(itemNumber),
    }),
    evening: () => ({
      column: (): PageElement => cy.getDataQa('evening-schedule'),
      item: (itemNumber: number): PageElement =>
        this.schedule().evening().column().findDataQa('schedule-item').eq(itemNumber),
    }),
  })

  prisonerPhotoLink = (): PageElement => cy.getDataQa('prisoner-photo-link')

  // Statuses

  statusList = (): PageElement<HTMLUListElement> => cy.get('.hmpps-status-list')

  // Sidebar
  sideBar = () => ({
    visible: (): PageElement => cy.getDataQa('visible-overview-side-bar'),
    hidden: (): PageElement => cy.getDataQa('hidden-overview-side-bar'),

    actions: () => ({
      addCaseNoteActionLink: (): PageElement => cy.getDataQa('add-case-note-action-link'),
      calculateReleaseDatesActionLink: (): PageElement => cy.getDataQa('calculate-release-dates-action-link'),
      addAppointmentActionLink: (): PageElement => cy.getDataQa('add-appointment-action-link'),
      reportUseOfForceActionLink: (): PageElement => cy.getDataQa('report-use-of-force-action-link'),
      referToPathfinderActionLink: (): PageElement => cy.getDataQa('refer-to-pathfinder-action-link'),
      addToSocActionLink: (): PageElement => cy.getDataQa('add-to-soc-action-link'),
      manageCategoryActionLink: (): PageElement => cy.getDataQa('manage-category-action-link'),
      manageActivityAllocationsActionLink: (): PageElement => cy.getDataQa('manage-allocations-link'),
      addKeyWorkerSessionActionLink: (): PageElement => cy.getDataQa('add-key-worker-session-action-link'),
      addTemporaryAbsenceLink: (): PageElement => cy.getDataQa('add-temporary-absence-link'),
    }),

    moreInfo: () => ({
      probationDocumentsInfoLink: (): PageElement => cy.getDataQa('probation-documents-info-link'),
      pathfinderProfileInfoLink: (): PageElement => cy.getDataQa('pathfinder-profile-info-link'),
      socProfileInfoLink: (): PageElement => cy.getDataQa('soc-profile-info-link'),
    }),
  })

  // Offences

  offencesHeader = (): PageElement =>
    cy.get('[data-qa="overview-offences"] > .hmpps-summary-card > [data-qa="summary-header"]')

  offenceCardContent = (): PageElement =>
    cy.get(
      '[data-qa="overview-offences"] > .hmpps-summary-card > .hmpps-summary-card__body > .govuk-grid-row > .govuk-grid-column-full',
    )

  mainOffence = (): PageElement => cy.getDataQa('overview-main-offence')

  imprisonmentStatusLabel = (): PageElement =>
    cy.get(
      '[data-qa="overview-offences"] > .hmpps-summary-card > .hmpps-summary-card__body > .govuk-grid-row > .govuk-grid-column-full > :nth-child(4)',
    )

  imprisonmentStatus = (): PageElement =>
    cy.get(
      '[data-qa="overview-offences"] > .hmpps-summary-card > .hmpps-summary-card__body > .govuk-grid-row > .govuk-grid-column-full > :nth-child(5)',
    )

  viewAllOffencesLink = (): PageElement => cy.getDataQa('overview-offences-view-all')

  // Not on remand
  overviewConfirmedReleaseLabel = (): PageElement => cy.getDataQa('overview-confirmed-release-label')

  overviewConfirmedRelease = (): PageElement => cy.getDataQa('overview-confirmed-release')

  overviewConditionalReleaseLabel = (): PageElement => cy.getDataQa('overview-conditional-release-label')

  overviewConditionalRelease = (): PageElement => cy.getDataQa('overview-conditional-release')

  // On remand
  nextAppearanceDate = (): PageElement => cy.getDataQa('overview-next-court-appearance')

  get alertModal(): PageElement<HTMLDivElement> {
    return cy.get('[data-module="hmpps-modal"]')
  }

  get alertModalBody(): PageElement<HTMLDivElement> {
    return this.alertModal.get('.hmpps-modal__content')
  }

  get alertModalCloseTriggers(): PageElement<HTMLButtonElement | HTMLAnchorElement> {
    return this.alertModal.get('.hmpps-modal__trigger-hide')
  }

  get xrayBodyScansCard(): XrayBodyScansCard {
    return new XrayBodyScansCard('#xray-body-scan-card')
  }

  // Confirmed release dates for users without calculate release date permissions.
  confirmedReleaseDateNonCalculate = () => ({
    card: (): PageElement => cy.getDataQa('confirmed-release-date-non-calculate'),
    releaseDateLabel: (): PageElement => cy.getDataQa('confirmed-release-date-label'),
    releaseDateValue: (): PageElement => cy.getDataQa('confirmed-release-date-value'),
    noReleaseDateMessage: (): PageElement => cy.getDataQa('confirmed-release-date-none'),
    viewCourtCaseLink: (): PageElement => cy.contains('View court case, offence and all release date information'),
  })

  courtCasesAndReleaseDates = () => ({
    card: (): PageElement => cy.getDataQa('court-cases-release-dates'),
    courtCasesCount: (): PageElement => cy.getDataQa('overview-court-cases-count'),
    nextCourtAppearance: () => ({
      caseReference: (): PageElement =>
        cy.get(
          '[data-qa="overview-next-court-appearance"] > .govuk-summary-list > :nth-child(1) > .govuk-summary-list__value',
        ),

      location: (): PageElement =>
        cy.get(
          '[data-qa="overview-next-court-appearance"] > .govuk-summary-list > :nth-child(2) > .govuk-summary-list__value',
        ),

      hearingType: (): PageElement =>
        cy.get(
          '[data-qa="overview-next-court-appearance"] > .govuk-summary-list > :nth-child(3) > .govuk-summary-list__value',
        ),

      date: (): PageElement =>
        cy.get(
          '[data-qa="overview-next-court-appearance"] > .govuk-summary-list > :nth-child(4) > .govuk-summary-list__value',
        ),

      placeHolderText: (): PageElement => cy.get('[data-qa="overview-next-court-appearance"] > :nth-child(2)'),
    }),
    latestCalculation: () => ({
      dateOfCalculation: (): PageElement =>
        cy.get(
          '[data-qa="overview-latest-calculation"] > .govuk-summary-list > :nth-child(1) > .govuk-summary-list__value',
        ),
      establishment: (): PageElement =>
        cy.get(
          '[data-qa="overview-latest-calculation"] > .govuk-summary-list > :nth-child(2) > .govuk-summary-list__value',
        ),
      reason: (): PageElement =>
        cy.get(
          '[data-qa="overview-latest-calculation"] > .govuk-summary-list > :nth-child(3) > .govuk-summary-list__value',
        ),

      placeHolderText: (): PageElement => cy.get('[data-qa="overview-latest-calculation"] > :nth-child(2)'),
    }),
  })
}
