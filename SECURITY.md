# Security

## Synthetic data only

VerifyOnce is a hackathon demonstration. Every person, document and scheme in this repository is fictional, and the site says so on every page. **Never upload real identity documents or personal data**, to this code or to any copy of it you run.

## Secrets

- API keys and the officer PIN are read from environment variables or a local `.env` file, which git ignores. Only `.env.example`, which holds variable names and safe defaults but no secrets, is committed.
- `scripts/secrets_scan.py` checks the whole git history and the working tree for keys, tokens, `.env` files and the exact values in your `.env`. It prints file names and commit hashes only.
- The repository needs no key to run: the demo documents' readings are committed in `data/cache/`.

## Reporting an issue

Please report security problems privately, not in a public issue:

1. On GitHub, open the repository's **Security** tab and choose **Report a vulnerability**.
2. Describe the problem and how to reproduce it. Do not include real personal data or working credentials.

You can expect an acknowledgement within a few days. As this is a demo, there are no supported releases; fixes go to the `main` branch.

## Scope

In scope: the FastAPI backend, the website in `web/`, and the scripts. Known limitations are listed in the README under "Limitations and responsible use". The main ones are that all officers share one officer PIN (a sign-in proves someone is an officer, not which one), citizen profiles are protected by a token kept in the browser with no account recovery, and rate limits are kept in memory.
