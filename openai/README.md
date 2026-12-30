# Aegis connectors for ChatGPT and Codex

ChatGPT and Codex versions of the Aegis connector packages in `../plugins`: `aegis-google-drive`, `aegis-gmail`, `aegis-google-calendar` and `aegis-granola`. Each one keeps the Claude package's skills, names and rules, with the changes these hosts need: a `plugin.json` and `.app.json` bound to the published SI Controltower app, an `agents/openai.yaml` per skill, and the hidden reference skills moved to `references/*.md`. `aegis-agentics` has no ChatGPT copy because the FMCap plugin covers the same work.

The repository-level `.agents/plugins/marketplace.json` lists these packages as the `aegis-connectors` marketplace:

```sh
codex plugin marketplace add <path-or-url-of-this-repository>
codex plugin add aegis-gmail@aegis-connectors
```

Each package uses a root `plugin.json` with OpenAI settings under `extensions.com.openai`. This is the layout [OpenAI recommends for new packages](https://developers.openai.com/codex/plugins/build); a separate `.codex-plugin/plugin.json` is only an optional fallback, so none is included. OpenAI does not state a minimum Codex version for this layout. Installation of all four packages from this marketplace was checked with `codex-cli 0.180.0-alpha.5.1`.

Check them with:

```sh
node --test openai/tests/packages.test.mjs
```
