---
name: create-feature
description: Writes a numbered feature spec for the Kanban board in ai_docs/features/ from a short feature request. Use when the user asks to plan, spec or describe a new feature or a bugfix before it is built, or runs /create-feature. Writes the spec only and never implements it.
argument-hint: "[short description of the feature or bug]"
---

# Create a feature spec

Turn the user's request ($ARGUMENTS) into one spec file in `ai_docs/features/`. A separate step implements it later, so your only output is the spec.

## Steps

1. **Read the request.** If it is too vague to write acceptance criteria for (for example "make the board better"), ask up to three short clarifying questions and wait for the answers. Otherwise go ahead.
2. **Check existing specs.** List `ai_docs/features/` (create the folder if it does not exist). Read any spec that covers the same area. If one already describes this feature, say so and ask whether to write a follow-up spec that references it, instead of starting a duplicate.
3. **Pick the next number.** Run `ls ai_docs/features | sort -V | tail -1`, take the highest `FNN` index and add one. The first spec is `F01`. Never reuse a number.
4. **Explore the code that the feature touches.** Find the relevant frontend components, backend routes, data model and existing tests. Note the real file paths. Check `package.json` (and the backend's equivalent) to see which test runner the project actually uses.
5. **Write the spec** to `ai_docs/features/FNN_short_snake_case_name.md` using the template below. Fill every section. Use real file paths from step 4, not guesses.
6. **Report back** in three lines at most: the file path, a one-sentence summary, and any open questions the user needs to answer before implementation.

## Template

```markdown
# FNN: <Feature name>

**Status:** Draft
**Created:** <YYYY-MM-DD>
**Related specs:** <FNN, FNN or "none">

## Goal
<One or two sentences: what the user can do after this ships, and why it matters.>

## User story
As a <type of user>, I want <capability> so that <benefit>.

## Current behaviour
<What the board does today in this area. For a bug: steps to reproduce, expected result, actual result.>

## Requirements
- <Functional requirement, one per bullet>

## Acceptance criteria
- [ ] <Observable, testable statement, e.g. "Dragging a card to Done sets its completed date">

## Affected files
- `<path>`: <what changes there>

## Out of scope
- <What this spec deliberately does not cover>

## Tests
<!-- ALWAYS fill this in. Name concrete test cases, not "write tests". -->
- **Level:** <unit / integration / end-to-end>
- **Runner and location:** <e.g. Vitest in frontend/src/**/*.test.ts, Jest or pytest in backend/tests/>
- **Cases:**
  - [ ] <Happy path case>
  - [ ] <Edge case>
  - [ ] <Error case>
- **For bugfixes:** at least one regression test that fails before the fix and passes after it.

## Implementation ideas (optional)
<Possible approaches, libraries or design notes. Suggestions only, not decisions.>

## Open questions and dependencies
- <What still needs a decision, or what this depends on>
```

## Guardrails

- **Spec only.** Do not change any code, config, package or test file. The only file you create is the new spec.
- **Never overwrite an existing spec.** Always create a new file with the next number.
- **Specs live only in `ai_docs/features/`.**
- **Tests must be concrete.** Every spec names specific test cases. Every bugfix spec names at least one regression test.
- **Keep it small.** If the request is really several features, propose splitting it into several specs and write only the first, unless the user says otherwise.
- **Write in English**, in plain language a student could follow.
- **No em dashes.** Use commas, colons or full stops instead.
