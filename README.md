<div align="center">

<img src="docs/logo.png" width="110" alt="Padlock logo">

# Password Strength Checker

**A private password checker inside Telegram, in Uzbek, Russian and English.**

[**Try it in Telegram**](https://t.me/passwordcheckpro_bot) · [Open in a browser](https://mabdumalikov.github.io/password-strength-checker/)

[![Tests](https://github.com/mabdumalikov/password-strength-checker/actions/workflows/test.yml/badge.svg)](https://github.com/mabdumalikov/password-strength-checker/actions/workflows/test.yml) ![License: MIT](https://img.shields.io/badge/license-MIT-0b8aa3)

</div>

![The app rating a weak password, suggesting stronger versions, and rating a strong one in Uzbek](docs/screenshots.png)

## Why I made it

People choose passwords they can remember: a name, a city, a birth year. I wanted a checker that knows Uzbek names and works in Uzbek, and does more than say "weak". This one explains the problem in the person's own language and suggests a stronger version of the password they already had in mind.

## What it does

- **Rates the password** and colours each character by how easy it is to guess.
- **Explains why it's weak:** names, cities, dates, keyboard patterns and common passwords, including Uzbek and Russian words.
- **Suggests three short variations** (fair, medium, strong) that keep the person's own words.
- **Checks known leaks** automatically with [Have I Been Pwned](https://haveibeenpwned.com/Passwords).
- **Generates random passwords** from 12 to 32 characters.

## Security decisions

| Risk | What I did |
|---|---|
| The checker itself could collect passwords | The rating runs on the user's device. A [Content Security Policy](index.html) lets scripts connect only to the leak database and the app's own site. |
| A leak check could reveal the password | Only the first 5 characters of its SHA-1 hash are sent. The matching is done on the device ([k-anonymity](https://en.wikipedia.org/wiki/K-anonymity)). |
| People might send a password in the chat | The bot deletes the message and points to the app. It doesn't store or log the text. |
| Someone could send fake updates to the bot | Every webhook request must carry a secret token that only Telegram and the bot know. |
| User statistics could identify people | The bot keeps a hashed ID, the language, and the first and last day of use. No names, usernames or messages are stored. The owner gets a Telegram message with the name and username of each new user. |
| Ratings could give false confidence | A dropped letter or an added symbol earns little credit. Suggested passwords are rated as if the attacker knows how they are made. |

### Limits

Crack times are estimates. The main one assumes a site that stores passwords well (10,000 guesses a second). On a badly protected site, even a "strong" suggestion can fall much faster, so use a different password everywhere and turn on two-step verification.

## How it works

```mermaid
flowchart LR
  U[User in Telegram] -->|/start| B[Bot<br>Cloudflare Worker]
  B -->|button in their language| U
  U -->|opens| A[Mini App<br>GitHub Pages]
  A -->|5 characters of a hash| H[Have I Been Pwned]
  B -->|anonymous counts| D[(D1 database)]
```

| Part | Files | Built with |
|---|---|---|
| Mini App | `index.html`, `style.css`, `app.js` | Plain HTML, CSS and JavaScript, [zxcvbn](https://github.com/dropbox/zxcvbn) |
| Bot | `bot/worker.js` | Cloudflare Workers, Telegram Bot API, D1 |

It has no framework and no build step, and runs entirely on free plans.

## Run it yourself

**The app:** start any static server in this folder, such as `python3 -m http.server`, and open `http://localhost:8000`.

**The tests:** `node --test bot/worker.test.mjs` (Node 22.13 or newer).

**The bot:**
1. Create a bot with [@BotFather](https://t.me/BotFather) and a D1 database in Cloudflare.
2. In `wrangler.toml`, replace the database ID with yours. In `bot/worker.js`, set `APP` to your app's address and `CLAIM` to the SHA-256 of a secret code.
3. Run `npx wrangler secret put BOT_TOKEN`, then `npx wrangler deploy`.
4. Open `/setup` on the worker's address once. Then open `t.me/<your bot>?start=<your code>` to become the owner and use `/stats`.

## Credits

Idea, product decisions and testing by [Mustafo Abdumalikov](https://mustafo.pages.dev). The code was written with [Claude](https://claude.ai). Strength estimates build on zxcvbn by Dropbox ([license](licenses/zxcvbn.txt)).

Released under the [MIT License](LICENSE).
