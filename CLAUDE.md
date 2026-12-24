# sdd-demo

A small command-line tool that lists orders. Node.js 20 or later, ES modules, no dependencies.

## Commands

- Tests: `npm test`
- Run: `npm start -- [status]`

## Architecture rules

- `src/orders.js` contains pure functions. It does not import `src/data.js` or `src/cli.js`, and does not print.
- `src/cli.js` is the only file that reads arguments and prints.
- Money is an integer in cents. Only `src/cli.js` formats it.
- Every exported function in `src/orders.js` has a test in `test/`.
