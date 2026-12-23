# Aegis connectors for ChatGPT and Codex

ChatGPT and Codex versions of the Aegis connector packages in `../plugins`: `aegis-google-drive`, `aegis-gmail`, `aegis-google-calendar` and `aegis-granola`. Each one keeps the Claude package's skills, names and rules, with the changes these hosts need: a `plugin.json` and `.app.json` bound to the existing Aegis Control Tower app, an `agents/openai.yaml` per skill, and the hidden reference skills moved to `references/*.md`. `aegis-agentics` has no ChatGPT copy because the FMCap plugin covers the same work.

The repository-level `.agents/plugins/marketplace.json` lists these packages as the `aegis-connectors` marketplace:

```sh
codex plugin marketplace add <path-or-url-of-this-repository>
codex plugin add aegis-gmail@aegis-connectors
```

Check them with:

```sh
node --test openai/tests/packages.test.mjs
```
