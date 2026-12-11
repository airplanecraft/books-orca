# Chapter 12 · Bots: Handing Work to a Team of Agents from a Chat

| File | Listing | Section | What it does | Run |
|---|---|---|---|---|
| `bot/OtterKeeper/SOUL.md` | 12.1 | 12.2 | The soul of the bot in the chapter: its first line, and six rules for starting workers, asking you, reporting, and leaving tokens alone. Frozen; there is no `MEMORY.md`, because no bot of ours ever wrote one | `cat bot/OtterKeeper/SOUL.md` |
| `ch12/soul.ts` (`rules` region) | 12.2 | 12.3 | The seven rules a soul should state, each with a reason and a test for the words that state it | read by the check |
| `ch12/soul.ts` (`check` region) | 12.3 | 12.3 | Runs the rules over a text, and prints one line per rule and a count. Exit 0 if all are found, 1 if one is missing | `node ch12/soul.ts bot/OtterKeeper/SOUL.md` |
| `ch12/draft-soul.md` | none | 12.3 | A weak soul to try the check on: it names no agent, lets the bot merge, and asks for a token | `node ch12/soul.ts ch12/draft-soul.md` |
| `tests/ch12-soul.test.ts` | none | 12.3 | The check on the frozen soul and on the draft, and its usage messages, offline | `node --test tests/ch12-soul.test.ts` |
| `solutions/ch12_ex1.md`, `ch12_ex2.ts`, `ch12_ex3.md`; `tests/ch12-solutions.test.ts` | none | 12.12 | The three exercises: a soul that passes, an eighth rule, and a bot made in Orca | `node ch12/soul.ts solutions/ch12_ex1.md`, `node solutions/ch12_ex2.ts` |

Run all of them from the repository root. Key lines: `node ch12/soul.ts bot/OtterKeeper/SOUL.md` ends with `7 of 7 rules found`, and the same command on `ch12/draft-soul.md` ends with `2 of 7 rules found; missing: agent, workspace, asks, no-ship, no-secrets` and exits 1.

The check runs offline and needs neither Orca nor a key. It looks for the words of each rule, and it does not test whether a bot keeps to them. Making the bot itself needs Orca's window: the command line can only propose one. The screen of the machine we recorded on was locked, so no bot of ours exists, and nothing in this folder was run against one.
