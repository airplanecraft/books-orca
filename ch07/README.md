# Chapter 7 · House Rules for the Agent: Project Instructions, Skills, and Startup Configuration

| File | Listing | Section | What it does | Run |
|---|---|---|---|---|
| `AGENTS.md` (repository root) | 7.1 | 7.2 | The project's instructions: how ShelfOtter is laid out, how to test, what not to touch | read by the agent when a session starts |
| `ch07/instruction-chain.ts` | 7.2 | 7.2 | Which instruction files DeepSeek Harness hands the agent, in order, and their size against the budget | `node ch07/instruction-chain.ts` |
| `ch07/rules-reach.ts` | 7.3 | 7.2 | An uncommitted `AGENTS.md` is missing from a new worktree; a committed one is there | `node ch07/rules-reach.ts` |
| `.agents/skills/add-endpoint/SKILL.md` | 7.4 | 7.3 | A skill: the steps for a new GET endpoint, loaded only when the agent asks for it | the agent calls it by name |
| `ch07/skill-catalog.ts` | 7.5 | 7.3 | What the agent sees of the project's skills up front (name and description) and what waits | `node ch07/skill-catalog.ts` |
| `ch07/orca.yaml` (`tabs` region) | 7.6 | 7.6 | `defaultTabs`: a new worktree opens with an Agent tab and a Tests tab | copied over the root `orca.yaml` in section 7.6 |

Key line of `node ch07/rules-reach.ts`: `new worktree "before": AGENTS.md missing`. Key line of `node ch07/skill-catalog.ts`, run at the repository root: `add-endpoint (.agents/skills): How to add a GET endpoint to ShelfOtter. Use it for any new route.`

The three scripts need neither Orca nor a key; `tests/ch07-rules.test.ts` runs them offline and checks that the two rule files and the tabs are well formed. The two runs of the same prompt, before and after the rules, need Orca and a key, and the chapter shows what we recorded. The Quick Command is made in Orca's settings and lives there, not in this repository.
