# pi-subagents-lean (upstream 0.26.3)

<!-- token-benchmark:summary:start -->
> **Token benchmark: Lean 276, upstream `@tintinweb/pi-subagents@0.26.3` 8,936 — 96.9% fewer.**
<!-- token-benchmark:summary:end -->

**Startup:** Load the workflow runtime and host adapter on first execution. Session, tool and notification handlers still register at startup. The postinstall script patches only the local, checksum-verified @tintinweb/pi-subagents@0.26.3 entry. Shared dependencies, mismatches or disabled install scripts leave upstream behavior in place.

A lightweight Pi wrapper for [`@tintinweb/pi-subagents`](https://github.com/tintinweb/pi-subagents). The full upstream subagent engine is preserved — discovery, spawning, background execution, result retrieval, steering, lifecycle handling — and every agent operation is condensed into one compact tool schema.

## Context footprint

<!-- token-benchmark:benchmark:start -->
With only this extension enabled, its recurring model-facing initialization contribution is:

| Variant | Tool and prompt contribution | Total |
| --- | --- | ---: |
| Lean `pi-subagents-lean@0.26.3` | `subagent` (276) | **276** |
| Upstream `@tintinweb/pi-subagents@0.26.3` | `Agent` (2,550) + `SubagentWorkflow` (6,020) + `get_subagent_result` (183) + `steer_subagent` (183) | **8,936** |

This saves **8,660 tokens (96.9%)**.
Measured with Pi 1.5.2 in separate temporary processes with empty working directories and configuration. Built-in tools, skills, context files, session history, user messages, unrelated extensions, runtime UI, and slash commands are excluded; `before_agent_start` additions are included. Tokens are a fixed character-proxy estimate using `ceil(characters / 4)`, not provider tokenizer billing.
<!-- token-benchmark:benchmark:end -->

## Core features

- **Full upstream runtime**: discovery, spawning, background execution, result retrieval, steering, and lifecycle handling untouched.
- **Unified interface**: `Agent`, `get_subagent_result`, and `steer_subagent` behind one `subagent` tool.
- **Advanced options on demand**: detailed parameters and schemas live behind `help` and JSON `input`, out of the default prompt.
- **Visible agent names**: `subagent_type` lists the enabled types captured at startup. Reload the extension after changing agent definitions; if the upstream description format is unrecognised, use `help` with `input: "run"`.

The underlying engine is neither stripped nor rewritten — only the prompt footprint exposed to the model is slimmed.

## Install

```bash
pi install git:github.com/QUNIXNG/pi-subagents-lean
```

Do not load this alongside another `pi-subagents` wrapper; the tool would be registered twice.

## Usage

```text
subagent
```

Operations: `run`, `result`, `steer`, `workflow`, `help`.

```json
{
  "op": "run",
  "prompt": "Find the implementation of the cache key.",
  "description": "Locate cache key",
  "subagent_type": "Explore",
  "run_in_background": true
}
```

- `result` with `agent_id` retrieves a finished task's output.
- `steer` with `agent_id` and `message` redirects a running agent.
- `help` discloses the advanced upstream parameters.
- A missing `op` is inferred only when unambiguous: `prompt` or `subagent_type` means `run`; `agent_id` means `result`, or `steer` when `message` is also present. Mixed signals go to validation.
- An object passed as `input` is serialised automatically.

## Review your agent definitions

The upstream runtime discovers built-in and custom agents across global, workspace, and project directories. This repository does not package your private agents, sessions, or memory, but it intentionally preserves that discovery mechanism.

After installing: check that every discovered agent's `model` field points at a model available in your environment; remove agent types you do not need; adjust prompts, tools, and extension allowlists; and watch for name collisions, where a custom agent can override a built-in type depending on discovery precedence.

Upstream ships `general-purpose`, `Explore`, and `Plan`; your environment may load more.

## Version

Upstream runtime pinned to `@tintinweb/pi-subagents@0.26.3`, which requires Pi 1.1.0 or newer.

## Development

```bash
npm ci
npm run check
```

### Bumping upstream

```bash
npm run sync-upstream                 # report only: versions, per-tool tokens, saving
npm run sync-upstream -- --to 0.24.0  # install, re-measure, rewrite package.json and both READMEs
```

The script never runs git commands; commit, tag, and release stay manual. If it reports `lean should register exactly one subagent tool`, upstream renamed a tool — update the name lookup in `index.ts` first.

## License

MIT. Wraps the MIT-licensed [`@tintinweb/pi-subagents`](https://github.com/tintinweb/pi-subagents).

## Relationship to upstream

This repository is a fork of [kunkun9527/pi-subagents-lean](https://github.com/kunkun9527/pi-subagents-lean), re-pinned to the current upstream release with repository metadata updated after the owner rename. The facade design, the measurement method, and `sync-upstream.mjs` come from that author.
