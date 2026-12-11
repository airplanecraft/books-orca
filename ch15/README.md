# Chapter 15 · Extending Orca: Other Agents, Plugins, Remote Machines, and MCP

This chapter is advanced as a whole. It leaves ShelfOtter alone: nothing in `src/` changes, and every file here is new.

| File | Listing | Section | What it does | Run |
|---|---|---|---|---|
| `ch15/count-proxy.ts` (`forward` region) | 15.1 | 15.1 | A proxy between an agent and its model that prints one line per request: path, model, tokens in, cached and out, and how many times `cache_control` appears | `node ch15/count-proxy.ts` (set `COUNT_UPSTREAM` to send somewhere else) |
| `ch15/pi-models.json` | 15.2 | 15.1 | The fragment of Pi's `models.json` that points it at the proxy | copied into Pi's own folder |
| `ch15/shelf-mcp.ts` (`tools` and `loop` regions) | 15.3, 15.4 | 15.3 | An MCP server with one tool, `overdue`, spoken to over stdin and stdout | `printf '%s\n' '{"jsonrpc":"2.0","id":2,"method":"tools/list"}' \| node ch15/shelf-mcp.ts` |
| `ch15/mcp.cordis.yml` | 15.5 | 15.3 | The overlay that lets DeepSeek Harness start that server and call its tool | `dsh --profile headless --patch ch15/mcp.cordis.yml "<question>"` |
| `ch15/mcp.example.json` | 15.6 | 15.3 | The `mcpServers` block in the form of a repository's `.mcp.json`; it sits here, not at the root, on purpose | read it |
| `ch15/plugin-look.sh` (`look` region) | 15.7 | 15.4 | The plugins Orca has, its catalogs, and what a plugin folder would ask for | `sh ch15/plugin-look.sh [plugin-folder]` |
| `scripts/serve.sh` (`serve` region) | 15.8 | 15.5 | Prints what serving Orca with no window would run, and the service file for it; starts nothing unless you pass `--start` | `sh scripts/serve.sh` |
| `tests/ch15-mcp.test.ts`, `tests/ch15-proxy.test.ts` | none | 15.1, 15.3 | The server answered by hand, and the proxy in front of a fake model | `node --test tests/ch15-mcp.test.ts tests/ch15-proxy.test.ts` |
| `solutions/ch15_ex1.ts`, `ch15_ex2.ts`, `ch15_ex3.md`, `ch15_ex4.md`; `tests/ch15-solutions.test.ts` | none | 15.11 | The four exercises: a second tool, the proxy in front of a model you made, the two bundled plugins, and dsh with the tool | `node solutions/ch15_ex1.ts`, `node solutions/ch15_ex2.ts` |

Run all of them from the repository root. The server and the proxy need only Node. The plugin script, `serve.sh` and exercise 3 need Orca on the PATH (set `ORCA` to its full path if it is not). Only exercise 4 and the live runs of the chapter need a DeepSeek key.

Key lines: `node ch15/count-proxy.ts` prints the address it listens on and, after Ctrl-C, `requests: <n>`. `sh scripts/serve.sh` ends with the text of a LaunchAgent file on a Mac and installs nothing.

The `.mcp.json` example is not at the root of the repository on purpose. Some agents read a file with that name at the root, so to keep it out of every chapter it sits here. Copy it to the root of a scratch repository to try it.

This chapter does not change `main`. The tag `ch15-end` is the finished repository, and there is no `ch15-before`.
