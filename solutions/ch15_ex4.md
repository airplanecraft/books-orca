# Exercise 4 of chapter 15: let dsh use the overdue tool

Needs Orca's agent `dsh` installed (chapter 2), a DeepSeek key, and about half a cent. It does not need Orca to be open.

## Steps

From the root of your clone, with the key set as in chapter 2:

```
node scripts/seed.ts
dsh --profile headless --patch ch15/mcp.cordis.yml \
  "Use the tool from the shelf server to list the overdue loans. Then answer in two lines: how many are overdue, and which book has been out the longest. Do not change any file."
```

`scripts/seed.ts` writes the sample records, with loan dates counted back from the day you run it, and the tool takes the same day as today, so the two always agree; without it the folder `data/` is empty and the tool answers that no loan is overdue. If you run the seed, it changes files under `data/`, so do it in a clone you do not mind changing.

## What done looks like

The two lines say that two loans are overdue and that The Master and Margarita has been out the longest. That is what our run printed (Output 15.5 in section 15.3), and your answer should agree even if the words differ.

To see that the model used the tool and did not guess, look at the session log of the run for a call named `mcp__shelf__overdue`. Where the log is depends on your `DSH_HOME`. If your answer is right but the log has no such call, the model read `data/loans.json` itself with its file tools.
