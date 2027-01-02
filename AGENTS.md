# Prompt Lens: guide for AI agents

Prompt Lens gives people expert knowledge that is hard to reach. Each domain is a folder of text files in `packs/`. The code never names a domain.

## Use the knowledge

Read `.agents/skills/prompt-lens/SKILL.md`. It tells you when to use a domain and which file to open.

## Add a rare skill

This is the most useful thing to add. A rare skill holds facts that a strong AI gets wrong.

1. Write 20 tasks that a beginner would type, and the one fact that decides if each answer is right. Take the facts from official documents.
2. Give the tasks to an AI without web access. If it gets most of them right, choose another subject.
3. Write `.agents/skills/<name>/SKILL.md` in under 1,200 words. `description` says when to load it. Put in only what an AI gets wrong: exact names, limits, units, and failures without an error. Name the sources and the date you checked them.
4. Add the folder to `skills` in `.claude-plugin/plugin.json`.
5. Test it with new tasks that you did not use while you wrote it. It must get at least 30 more right out of 100.

Look at `.agents/skills/fink-lsst/SKILL.md` for an example.

## Add a domain

1. Copy `packs/_template` to `packs/<domain>`. For a part of an existing domain, use `packs/<domain>/<part>`. A part gets everything from its parent, so write only what is different.
2. Fill in the files:
   - `pack.yaml`: the name, what belongs in the domain, who the expert is, and words that suggest the domain.
   - `topics/*.yaml`: how beginners say it, the expert words, what to cover, and what people forget.
   - `decisions.yaml`: questions only the person can answer. Write each option as `label | what to do if chosen`. Put the recommended option first.
   - `checks.yaml`: how to tell that the work is finished.
   - `examples.md`: rough lines and what a good brief contains.
3. Run `node tools/check.ts`. Fix what it reports.
4. Run `node tools/export.ts`. It writes `.agents/skills`, `exports` and `agents/filter.mjs`. Don't edit those by hand.

`experts_say`, `related`, `checks.yaml` and `examples.md` are optional. Leave out what a strong AI lists by itself. A good topic contains facts a beginner would not think of. Leave out general advice. If you don't know a fact, ask the expert.

## Change the code

Start with `lib/flow.ts`. It follows one line from Enter to the brief, or to the rule check in a project with notes. `lib/project.ts` chooses what to read from those notes. `hooks/register.ts` connects it to Claude Code. `agents/on-enter.mjs` is the Enter hook for agents that can only add a note, such as Codex.

Run these before you finish. You need Node 22.18 or newer, and Python with PyYAML.

```
node --test "tests/*.spec.ts"
claude plugin test .
claude plugin validate .
node tools/export.ts --check
node tools/codex.ts
```

The last one needs the `codex` command, but no account.

GitHub Actions runs the same checks on every pull request. `main` takes only commits that passed them. The owner merges with `git push origin <branch>:main`, so each commit keeps its author name. To make a release, change the version in `.claude-plugin/plugin.json` and `.codex-plugin/plugin.json`, and add a part to `CHANGELOG.md`. GitHub releases it after the merge.

These use the person's Claude plan, so ask first:

```
node tools/eval.ts domain
node tools/eval.ts rules
node tools/score.ts <cases.json> <folder of an older version>
```

## Rules

- Put no personal details, keys or private project names in any file.
- Use short, simple sentences. Name who does the action.
- Read `LICENSE.md` before you copy anything out of this repo. It does not let you publish a copy.
