context('Healthcheck', () => {
  beforeEach(() => {
    cy.task('reset')
    cy.task('stubAuthPing')
    cy.task('stubCellMovementsApiPing')
    cy.task('stubLocationsInsidePrisonApiPing')
    cy.task('stubManageUsersApiPing')
    cy.task('stubNomisSyncPrisonerMappingApiPing')
    cy.task('stubPermissionsApiPing')
    cy.task('stubPersonApiPing')
    cy.task('stubPrisonApiPing')
    cy.task('stubPrisonerSearchPing')
    cy.task('stubTokenVerificationPing')
    cy.task('stubXRayBodyScanPing')
  })

  context('All healthy', () => {
    it('Health check page is visible and UP', () => {
      cy.request('/health').its('body.status').should('equal', 'UP')
    })

    it('Ping is visible and UP', () => {
      cy.request('/ping').its('body.status').should('equal', 'UP')
    })

    it('Info is visible', () => {
      cy.request('/info').its('body').should('exist')
    })
  })

  context('Some unhealthy', () => {
    beforeEach(() => {
      cy.task('stubTokenVerificationPing', 500)
    })

    it('Reports correctly when token verification down', () => {
      cy.request({ url: '/health', method: 'GET', failOnStatusCode: false }).then(response => {
        expect(response.body.components.hmppsAuth.status).to.equal('UP')
        expect(response.body.components.tokenVerification.status).to.equal('DOWN')
        expect(response.body.components.tokenVerification.details).to.contain({
          status: 500,
          message: 'Internal Server Error',
          attempts: 3,
        })
      })
    })

    it('Health check page is visible and DOWN', () => {
      cy.request({ url: '/health', method: 'GET', failOnStatusCode: false }).its('body.status').should('equal', 'DOWN')
    })
  })
})
