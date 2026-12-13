# Evals

`cases.json` holds 8 prompts covering review, build, code audit, and translation, each with what a good answer contains and what it must not do.

## How to run

Run each prompt twice: once with the skill installed and once without. Score each answer against `expect` (one point each) and subtract one point for each `avoid` item it breaks. The contrast and reference checks are automated in `scripts/`; the rest is read by a person.

There is no bundled runner in this repository. To compare arms, load `SKILL.md` into the system prompt of one session (with file-reading tools limited to the skill folder) and run the same prompts in a plain session, then grade the answers blind against `cases.json`.

## What is automated

Two checks run without a person:

- `node scripts/contrast.mjs assets/liquid-glass.css --tokens references/tokens.md` checks every text pair in light and dark mode, and checks that the token table matches the stylesheet.
- `node scripts/check-refs.mjs` checks that every path the skill mentions exists, and that every citation `file.md › Heading` points to a real heading.

Run `node --test scripts/*.test.mjs` to test the scripts themselves.

## What is not automated

Whether an answer cites the right guide, whether a review ranks findings in the right order, and whether a build stays inside the web budget. Read these yourself, against the `expect` list.

## Adding cases

Add a case when a real review or build goes wrong. Write the prompt the way the person actually wrote it, and write the `avoid` list from the failure you saw.
