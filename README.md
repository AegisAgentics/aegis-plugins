# Aegis marketplace

This private marketplace has five independently installable packages: `aegis-google-drive` for Drive, Docs, Sheets and Slides; `aegis-gmail` for Gmail; `aegis-google-calendar` for read-only Calendar; `aegis-granola` for meeting notes and transcripts; and optional `aegis-agentics` for organizational knowledge and status. The marketplace identifier remains `aegis-connectors`. Existing FMCap workflows retain their separate package.

Google packages use the authenticated Control Tower Google Workspace connection. Granola uses an existing Control Tower Granola API key connection with its own member, tool and note access rules. Installation does not authenticate users or grant access; existing grants and gateway rules apply. Each package contains no MCP server, endpoint settings, credentials, or hooks.

## Migration from the combined package

Stage the needed provider packages and compatible FMCap routing together, then disable or uninstall `aegis-connectors@aegis-connectors` before using the new routing so each workflow has one owner. Check the installed list for the old package and duplicate owners. Install only the packages needed:

```sh
claude plugin install aegis-google-drive@aegis-connectors --scope user
claude plugin install aegis-gmail@aegis-connectors --scope user
claude plugin install aegis-google-calendar@aegis-connectors --scope user
claude plugin install aegis-agentics@aegis-connectors --scope user
claude plugin install aegis-granola@aegis-connectors --scope user
claude plugin uninstall aegis-connectors@aegis-connectors --scope user
```

Commands change to `/aegis-google-drive:aegis-google-drive`, `/aegis-google-drive:aegis-google-docs`, `/aegis-google-drive:aegis-google-sheets`, `/aegis-google-drive:aegis-google-slides`, `/aegis-gmail:aegis-google-gmail`, and `/aegis-google-calendar:aegis-google-calendar`. Ordinary prompts also work. If a package is absent, its part of a mixed request is unavailable; other authorized parts may still be answered.

For rollback, disable or uninstall the three new packages, restore the previous marketplace revision and combined plugin 0.2.0, and restore the corresponding previous FMCap version and routing. Confirm only one owner for each workflow. Coordinate package versions before switching; do not change tenant configuration or grants as part of this repository migration.

## Validation and provenance

Run `npm test`, `npm run verify`, and `claude plugin validate` on the marketplace and each package. The Google provider packages are version 0.1.1, derived from combined package 0.2.0 at commit `455d6c1f20e40a6308f4393e1e9adbbf7908cc8b`. Granola starts at version 0.1.0. Generic Aegis Agentics remains version 0.5.0; its content originates from cleaned commit `41f6e8e041988ea28104a73fac4a69a5cb37a05e` under the repository's UNLICENSED terms. Maintain package attribution and versions independently.
