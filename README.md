# sdd-demo

A small Node.js project for trying the `sdd-engineering` plugin from [cj-ai-marketplace](https://github.com/CJ-N-a/cj-ai-marketpalce) outside the repository it was written for.

```bash
npm test
npm start -- paid
npm start -- --summary
```

## Claude Code plugin

`.claude/settings.json` enables `sdd-engineering` and its three dependencies for this project. To install them:

```bash
claude plugin marketplace add "https://github.com/CJ-N-a/cj-ai-marketpalce.git#stable" --scope project
claude plugin install sdd-engineering@cj-ai-marketplace --scope project
```

Check that all four are enabled and have no errors with `claude plugin list --json`. The plugin guards need Python 3.
