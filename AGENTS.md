# Working on Routecraft

Read [README.md](README.md) for the two applications and their commands. When adapting Routecraft to an organization, start with [the agent handoff](docs/AGENT_HANDOFF.md). If `.routecraft/organization.md` exists, use it to resume the internal work. The [blank template](docs/ORGANIZATION.template.md) contains prompts and examples, never evidence of company policy.

- The static workshop runs directly from `dist/`. Its script order matters. Edit the shared migration contract in `retail-lab/migration/course-contract.cjs` and regenerate `dist/migration.js` and `dist/retail-lab.zip` with `npm run package:lab`.
- Before changing the companion app, read [retail-lab/AGENTS.md](retail-lab/AGENTS.md) and the installed Next.js guides it references. The [exercise guide](retail-lab/migration/README.md) explains the deliberate starter failures. Preserve learner edits in `migration/workspace/` under that app.
- Keep the training environment synthetic. Store working notes in the ignored `.routecraft/` directory at the repository root. The workshop serves files from `dist/` and the lab packager collects files from disk under `retail-lab/`, including many files Git ignores.
- For application changes, follow the [verification guide](docs/AGENT_HANDOFF.md#verify-the-result). Report which checks ran, what remains uncertain and the next useful experiment.
