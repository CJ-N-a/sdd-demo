# Spec: Order summary
Spec ID: SPEC-01
Status: approved
Supersedes: none

## Problem and user
A person who uses the orders command-line tool can list orders, all of them or those with one status. The tool does not show how many orders each status has or what they are worth together, so the user has to count the lines and add the amounts by hand. Today `npm start -- --summary` prints no orders, because the tool reads `--summary` as an unknown status.

## Goals / Non-goals
Goals:
- **G-1:** One command shows the number of orders and their total amount for each order status.
- **G-2:** The output of the tool without `--summary` stays as it is today.

Non-goals:
- A grand total line across all statuses.
- Lines for statuses that no order has. The tool has no fixed list of statuses.
- Other output formats (JSON, CSV) or a table with a header.
- Error messages for unknown options or unknown statuses. Today they produce empty output, and that stays.

## User stories
- **US-1:** As a user of the orders tool, I want to see the order count and total amount for each status, so that I do not have to count and add them by hand.
- **US-2:** As a user of the current order list, I want its output to stay the same, so that my habits and scripts keep working.

## Acceptance criteria (EARS)
"The tool" is the orders command-line tool. "Output" is what the tool itself prints to standard output, without the lines `npm` adds before it. "The status argument" is the first argument that is not `--summary`.

- **AC-1:** WHEN the tool is run with `--summary` and no status argument, the tool shall print exactly one summary line for each distinct order status in the order data.
- **AC-2:** WHEN the tool prints a summary line, the tool shall format it as `<status> <number of orders> <total amount>`, separated by single spaces.

  With the current order data, `npm start -- --summary` prints:

  ```
  open 1 35.50
  paid 2 32.75
  ```
- **AC-3:** WHEN the tool prints a summary line, the tool shall show as the total amount the exact sum of the totals of the orders with that status, with two decimal places and no currency sign.
- **AC-4:** WHEN the tool prints more than one summary line, the tool shall order the lines alphabetically by status.
- **AC-5:** WHEN the tool is run with `--summary`, the tool shall print no lines for individual orders.
- **AC-6:** WHEN the tool is run with `--summary` and a status argument, the tool shall print only the summary line for that status.
- **AC-7:** WHEN the tool is run with `--summary` after the status argument, the tool shall print the same output as with `--summary` before it.
- **AC-8:** IF the tool is run with `--summary` and no order matches, THEN the tool shall print no output.
- **AC-9:** IF the tool is run with `--summary` and no order matches, THEN the tool shall exit with code 0.
- **AC-10:** WHEN the tool is run without `--summary`, the tool shall print the same output as before this change: one line `#<id> <customer> <status> <total>` for each order with the given status, or for every order when no status is given.
- **AC-11:** The README shall list `npm start -- --summary` in its usage examples.

## Edge cases
| Case | Expected behaviour | AC |
|---|---|---|
| Only one order has a status | Its line shows the count `1` and that order's total | AC-2, AC-3 |
| The order data is empty | No output, exit code 0 | AC-8, AC-9 |
| `--summary` with a status that no order has | No output, exit code 0 | AC-8, AC-9 |
| `--summary` before or after the status | Same output | AC-7 |
| Statuses that differ only in letter case, such as `paid` and `Paid` | Counted as different statuses, as in today's status filter | AC-1 |
| Totals that would lose precision as decimal amounts | The sum is exact to the cent | AC-3 |
| A misspelled option, such as `--sumary` | Read as an unknown status, empty output as today | AC-10 |

## Module interactions
All modules run in one process and call each other synchronously. There are no network calls or stored files.

| From | To | Data | On failure |
|---|---|---|---|
| User | Command line | `--summary`, optional status | No matching orders: no output, exit code 0 (AC-8, AC-9) |
| Command line | Order data | Reads all orders: status and total in cents | None: the data ships with the tool |
| Command line | Order calculations | Orders and optional status in; count and total in cents for each status out | None: in-process calculation without outside calls |
| Command line | User | Summary lines with formatted amounts | None: plain standard output |

```mermaid
sequenceDiagram
  actor User
  participant CLI as Command line
  participant Data as Order data
  participant Calc as Order calculations
  User->>CLI: --summary, optional status
  CLI->>Data: read orders
  Data-->>CLI: orders, totals in cents
  CLI->>Calc: orders, optional status
  Calc-->>CLI: count and total in cents per status
  CLI-->>User: one line per status
```

## Non-functional requirements
| ID | Category | Requirement |
|---|---|---|
| NFR-1 | Security and privacy | The summary output shall contain no customer names, for any order data. |
| NFR-2 | Accessibility | The summary output shall be plain text without colour or control codes other than line breaks, as the order list is today, in a terminal and when redirected. |

Not applicable: performance (three orders in memory, no input that grows), reliability (no outside calls that need timeouts or retries), cost (no LLM or paid API calls), observability (a local command whose result is its output), data volume and retention (nothing is stored or sent).

## Traceability
| ID | Serves | Verify by |
|---|---|---|
| AC-1 | G-1, US-1 | unit test: orders with several statuses → one entry for each distinct status |
| AC-2 | G-1, US-1 | integration test: run the tool with `--summary` → output equals the two example lines |
| AC-3 | G-1, US-1 | unit test: several orders with one status → total equals the exact sum in cents; integration test: amount shown with two decimals |
| AC-4 | G-1, US-1 | unit test: statuses given in non-alphabetical order → result is alphabetical |
| AC-5 | G-1, US-1 | integration test: run with `--summary` → no line starts with `#` |
| AC-6 | G-1, US-1 | integration test: run with `--summary paid` → only `paid 2 32.75` |
| AC-7 | G-1, US-1 | integration test: run with `paid --summary` → same output as `--summary paid` |
| AC-8 | G-1, US-1 | integration test: run with `--summary` and an unknown status → empty output; unit test: empty order list → empty result |
| AC-9 | G-1, US-1 | integration test: run with `--summary` and an unknown status → exit code 0 |
| AC-10 | G-2, US-2 | integration test: run without arguments, with `paid` and with an unknown status → output equals the output before the change |
| AC-11 | G-1, US-1 | manual check: the README usage examples contain `npm start -- --summary`; manual because an automated test for one line of documentation is not worth keeping |
| NFR-1 | G-1 | integration test: run with `--summary` → no customer name from the order data in the output |
| NFR-2 | G-1 | integration test: run with `--summary` → output has only printable characters and line breaks |

## Inputs and provenance
| Input | Source | Used for |
|---|---|---|
| Feature request (text description) | User, 2026-12-24 | G-1, G-2, AC-1, AC-10: one line for each status with count and total; output without `--summary` does not change |
| Current command and output format | `src/cli.js` | Problem, AC-2, AC-3, AC-10, NFR-2, handling of extra arguments |
| Current status filter | `src/orders.js` | AC-6, AC-8, exact comparison of statuses |
| Order data | `src/data.js` | Example output, money in cents, AC-3 |
| Project rules | `CLAUDE.md` | Roles in Module interactions: calculations do not print, only the command line formats money. For the planner: no dependencies, every exported calculation has a test |
| Current usage examples | `README.md` | AC-11 |
| Decision on Q1: line format `<status> <number of orders> <total amount>`, not a labelled line | User, 2026-12-24, relayed by the main session | AC-2 |
| Decision on Q2: alphabetical order, not order of first appearance | User, 2026-12-24, relayed by the main session | AC-4 |
| Decision on Q3: `--summary` with a status shows only that status, not all lines or an error | User, 2026-12-24, relayed by the main session | AC-6, AC-7 |
| Decision on Q4: no output and exit code 0 when no order matches, not a message | User, 2026-12-24, relayed by the main session | AC-8, AC-9 |

Accepted proposals: P1, add the option to the README usage examples (user, 2026-12-24), now AC-11. Rejected proposals: none. Removed IDs: none.

## Untrusted inputs
| Input | What could go wrong | Required handling |
|---|---|---|
| Command-line arguments | An unknown or misspelled status or option | Only compared with order statuses and never printed back; no match gives empty output (AC-8, AC-10) |

The order data ships with the tool and is not an outside input.

## Open questions
None: the user resolved Q1-Q4 and P1 on 2026-12-24.
