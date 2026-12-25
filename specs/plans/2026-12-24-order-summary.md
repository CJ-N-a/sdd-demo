# Plan: Order summary
**Spec:** `specs/2026-12-24-order-summary.md` (SPEC-01) · **Packages:** sdd-demo · **Execution:** multi-agent · **Status:** approved 2026-12-24

## Goal
`npm start -- --summary` prints one line for each order status with the number of orders and their total amount, ordered alphabetically by status. An optional status, before or after `--summary`, limits the output to that status. If no order matches, the tool prints nothing and exits with code 0. Without `--summary`, the output does not change.

## Project inputs
| Input | Value |
|---|---|
| Base branch | `main` |
| Specs folder | `specs/` |
| Architecture rules | `CLAUDE.md` (section "Architecture rules"); no checker configuration |

| Package | Directory | Checks (run from the directory) |
|---|---|---|
| sdd-demo | `.` (repository root) | type check: `none` · tests: `npm test` · lint / architecture check: `none` |

## Requirements coverage
| # | Requirement (from the spec / task / user's answer) | Step(s) |
|---|---|---|
| AC-1 | One summary line for each distinct status | 2, 3 |
| AC-2 | Line format `<status> <number of orders> <total amount>` | 3 |
| AC-3 | Exact sum, two decimals, no currency sign | 2 (sum), 3 (format) |
| AC-4 | Lines ordered alphabetically by status | 2, 3 |
| AC-5 | No lines for individual orders | 3 |
| AC-6 | `--summary` with a status prints only that status | 3 |
| AC-7 | Same output with `--summary` before or after the status | 3 |
| AC-8 | No match: no output | 2 (empty list), 3 |
| AC-9 | No match: exit code 0 | 3 |
| AC-10 | Output without `--summary` does not change | 1, 3 |
| AC-11 | README lists `npm start -- --summary` | 4 |
| NFR-1 | No customer names in the summary | 3 |
| NFR-2 | Plain text without control codes other than line breaks | 3 |

## Assumptions
The user accepted all of these on 2026-12-24:
- Statuses are sorted by JavaScript's default string order, so capital letters come first (`Paid` before `open`).
- Arguments after the first status argument are ignored, as today. A repeated `--summary` has no extra effect.
- New tests are part of the plan. Unit tests go into `test/orders.test.js`; tests that run the tool go into the new `test/cli.test.js` and compare with the literal output for the current `src/data.js`.
- Empty order data is covered by a unit test only, because the tool always reads `src/data.js`.

## Out of scope
- Everything under Non-goals in the spec: grand total, lines for statuses without orders, other formats or a header, error messages for unknown input.
- Changes to `src/data.js`, `filterOrders`, `package.json` or the project's dependencies.

## Constraints
- `src/orders.js` is pure: no import of `src/data.js` or `src/cli.js`, no printing — `summarizeOrders` receives the orders and returns data.
- Only `src/cli.js` formats money — `summarizeOrders` returns `total` as an integer in cents.
- Every exported function in `src/orders.js` has a test in `test/` — step 2 adds the function and its tests together.
- Node.js 20 is supported — do not use `Object.groupBy` or `Map.groupBy`.

## Work packages
| WP | Steps | Owns files (paths or globs) | Skills (max 3) | Depends on | Parallel with |
|---|---|---|---|---|---|
| WP-1 | 1–4 | `src/orders.js`, `src/cli.js`, `test/orders.test.js`, `test/cli.test.js`, `README.md` | none | none | none |

## Execution
| Order | Agent | Work package / input | Runs in parallel with |
|---|---|---|---|
| 1 | `implementer` | WP-1 | none |
| 2 | `architecture-reviewer` | Changed files of WP-1, `CLAUDE.md` | `/code-review` |
| 2 | `/code-review` | Changed files of WP-1 | `architecture-reviewer` |
| 3 | `plan-verifier` | This plan and the spec | none |

After the user approves the plan, they start it with `/sdd-engineering:run-plan specs/plans/2026-12-24-order-summary.md`.

## Steps
1. **[sdd-demo] Record today's output in tests before changing the tool**
   - Files: `test/cli.test.js` (new)
   - Change: tests that start `src/cli.js` as a child process with the current Node.js executable (`process.execPath`) and an argument array, without a shell and without `npm`. Resolve the script path from `import.meta.url`, not from the working directory. Use `node:test` and `node:assert/strict`, as in `test/orders.test.js`. Check standard output and the exit code for three cases:
     - no arguments: `#1 Ann paid 20.00`, `#2 Bob open 35.50`, `#3 Cleo paid 12.75`, one per line in this order
     - `paid`: `#1 Ann paid 20.00`, `#3 Cleo paid 12.75`
     - an unknown status: empty output
   - Done when: the three tests pass with `src/cli.js` unchanged, each with exit code 0.
   - Verify: `npm test -- test/cli.test.js`
2. **[sdd-demo] Add the summary calculation**
   - Files: `src/orders.js` (edit) · `test/orders.test.js` (edit)
   - Change: new export `summarizeOrders(orders)`, which returns an array of `{ status, count, total }`: one entry for each distinct status, `total` in cents, sorted by `status` in default string order. It does not filter; the caller combines it with `filterOrders`. It does not change its input. Statuses are compared exactly, and any string must work as a status, including `constructor` or `__proto__`, so group with a `Map` rather than a plain object. Add a one-line JSDoc comment, as `filterOrders` has.
   - Done when: unit tests prove these results:
     - `paid` 2000, `open` 3550, `paid` 1275 → `[{ status: 'open', count: 1, total: 3550 }, { status: 'paid', count: 2, total: 3275 }]`
     - `paid` and `Paid` → two entries, `Paid` first
     - an empty list → `[]`
   - Verify: `npm test -- test/orders.test.js`
3. **[sdd-demo] Add `--summary` to the command line**
   - Files: `src/cli.js` (edit) · `test/cli.test.js` (edit)
   - Change: `--summary` anywhere in the arguments turns on the summary. The status is the first argument that is not `--summary`; an empty string still counts as that argument, so `''` lists all orders as today. In summary mode, print `<status> <count> <total>` for each entry of `summarizeOrders(filterOrders(orders, status))`. Otherwise print the order list as today. Both modes format cents through one local, non-exported function in `src/cli.js`, with the same result as today's `(total / 100).toFixed(2)`. Do not call `process.exit` or print a message when nothing matches.
   - Done when: the tests from step 1 pass unchanged, and new tests prove:
     - `--summary` prints exactly `open 1 35.50` and `paid 2 32.75`, one per line in this order
     - `--summary paid` and `paid --summary` both print exactly `paid 2 32.75`
     - `--summary` with an unknown status prints nothing and exits with code 0
     - the `--summary` output has no line that starts with `#`, no customer name from `src/data.js`, and only printable characters and line breaks
   - Verify: `npm test -- test/cli.test.js`
4. **[sdd-demo] Add the option to the README**
   - Files: `README.md` (edit)
   - Change: add the line `npm start -- --summary` after `npm start -- paid` in the first `bash` block. Change nothing else.
   - Done when: that block contains `npm test`, `npm start -- paid` and `npm start -- --summary`.
   - Verify: read the block in `README.md`; then run `npm test` once as the final check of the work package.

## Contract changes
none. `summarizeOrders` is a new export used only by `src/cli.js`.

## Tests
- New: `test/cli.test.js` — the order list is unchanged (AC-10); summary output, status before and after the option, no match and exit code (AC-1 to AC-9); no customer names (NFR-1); plain text (NFR-2)
- Extended: `test/orders.test.js` — distinct statuses (AC-1), exact sum in cents (AC-3), order (AC-4), empty list (AC-8)
- Not automated: AC-11 — read the usage block in `README.md`

## Risks
- The command-line tests depend on the current `src/data.js` — a change to that data must update the expected lines in `test/cli.test.js`.
- The change to argument handling could alter the order list — step 1 records today's output first, and step 3 must not edit those tests.

## Open questions
none

## Handoff to reviewers
- Architecture: `src/orders.js` stays pure and returns cents; only `src/cli.js` reads arguments, prints and formats money.
- Security: command-line arguments are only compared with statuses and never printed back; the summary contains no customer names (NFR-1). There is no authentication, secret or external call.

## Run log
- Base commit: 4639e3dbb1765d7768cb21c2c646403867f3a8e9
- Dirty at start (no WP owns them): specs/2026-12-24-order-summary.md, specs/plans/2026-12-24-order-summary.md
- Stage 1 done: WP-1 done, npm test 12/12 green
- Stage 2 done: round 1, architecture-reviewer clean, code-review medium no findings
- Stage 3 done: plan-verifier complete, 30/30 met; spot-check of S1, AC-10, NFR-1 confirmed; npm test 12/12
