// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add(
//      'drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss',
//      { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })
// A11y logging pattern adapted from https://github.com/jonoliver/cypress-axe-demo
// Runs axe-core directly (no cypress-axe plugin).

const severityIndicators = {
    minor: '⚪️',
    moderate: '🟡',
    serious: '🟠',
    critical: '🔴',
};

function callback(violations) {
    violations.forEach(violation => {
        const nodes =
              Cypress.$(violation.nodes.map(node => node.target).join(','));

        Cypress.log({
            name: `${severityIndicators[violation.impact]} A11Y`,
            consoleProps: () => violation,
            $el: nodes,
            message: `[${violation.help}](${violation.helpUrl})`
        });

        violation.nodes.forEach(({ target }) => {
            Cypress.log({
                name: '🔧',
                consoleProps: () => violation,
                $el: Cypress.$(target.join(',')),
                message: target
            });
        });
    });
}

Cypress.Commands.add('checkPageA11y', () => {
    cy.readFile('node_modules/axe-core/axe.min.js', {log: false})
        .then(source => {
            cy.window({log: false}).then(win => {
                win.eval(source);
            });
        });

    const options = {runOnly: {type: 'tag', values: ['wcag2a']}};
    cy.window({log: false})
        .then(win => win.axe.run(win.document.documentElement, options))
        .then(({violations}) => {
            callback(violations);
            assert.equal(
                violations.length, 0,
                `${violations.length} accessibility violation(s) detected`);
        });
});