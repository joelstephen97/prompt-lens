# Prompt Lens: guide for AI agents

Prompt Lens gives people expert knowledge that is hard to reach. Each domain is a folder of text files in `packs/`. The code never names a domain.

## Use the knowledge

Read `.agents/skills/prompt-lens/SKILL.md`. It tells you when to use a domain and which file to open.

## Add a domain

1. Copy `packs/_template` to `packs/<domain>`. For a part of an existing domain, use `packs/<domain>/<part>`. A part gets everything from its parent, so write only what is different.
2. Fill in the files:
   - `pack.yaml`: the name, what belongs in the domain, who the expert is, and words that suggest the domain.
   - `topics/*.yaml`: how beginners say it, the expert words, what to cover, and what people forget.
   - `decisions.yaml`: questions only the person can answer. Write each option as `label | what to do if chosen`. Put the recommended option first.
   - `checks.yaml`: how to tell that the work is finished.
   - `examples.md`: rough lines and what a good brief contains.
3. Run `node tools/check.ts`. Fix what it reports.
4. Run `node tools/export.ts`. It writes `.agents/skills` and `exports`. Don't edit those folders by hand.

A good topic contains facts a beginner would not think of. Leave out general advice. If you don't know a fact, ask the expert.

## Change the code

Start with `lib/flow.ts`. It follows one line from Enter to the brief. `hooks/register.ts` connects it to Claude Code.

Run these before you finish. You need Node 22.18 or newer, and Python with PyYAML.

```
node --test "tests/*.spec.ts"
claude plugin test .
claude plugin validate .
node tools/export.ts --check
```

These use the person's Claude plan, so ask first:

```
node tools/eval.ts domain
node tools/compare.ts fresh
```

## Rules

- Put no personal details, keys or private project names in any file.
- Use short, simple sentences. Name who does the action.
- Read `LICENSE.md` before you copy anything out of this repo. It does not let you publish a copy.
