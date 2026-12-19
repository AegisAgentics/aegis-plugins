# aegis-granola

Find and analyze authorized Granola meetings through the Aegis Agentics connection. Invoke `/aegis-granola:aegis-granola` or ask an ordinary meeting question. The plugin teaches Claude how to use the governed tools; it contains no API key, MCP endpoint or authentication setup.

An organization administrator configures a Granola workspace API key in Control Tower and assigns the connection and tools to members. Granola limits the notes accessible to that key; Control Tower applies its own note and member permissions. Installation alone grants no access. A key limited to Notes by ID cannot list or search meetings, even though a permitted known note ID may be readable.

Install with `claude plugin install aegis-granola@aegis-connectors --scope user`. Use the marketplace README for package management.
