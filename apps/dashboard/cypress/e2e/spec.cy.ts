describe('Dashboard smoke', () => {
  it('loads the dashboard', () => {
    cy.visit('/');
    cy.contains('Secure RBAC Dashboard');
  });
});
