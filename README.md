# Password strength checker

A Telegram Mini App in English, Uzbek and Russian. It scores a password, explains its weak spots and generates strong ones.

- The check runs on the user's device. Passwords are never sent or saved.
- If a password contains a name, city, other word, year or date, the app suggests three short variations of it: fair, medium and strong. Each drops a letter, adds symbols and ends with a random made-up word. Their ratings assume the attacker knows this pattern.
- Levels start at 10^6, 10^8, 10^10 and 10^12 guesses. zxcvbn's own top score starts at 10^10.
- The leak check runs automatically when typing pauses. It sends only the first 5 characters of the password's SHA-1 hash to [Have I Been Pwned](https://haveibeenpwned.com/Passwords).
- The page's security policy blocks scripts from making requests to any address other than that one and the app's own site, which it asks for its latest version number.

Strength estimates come from [zxcvbn](https://github.com/dropbox/zxcvbn) (MIT, license included). It is a static site with no build step.

## The bot

`bot/worker.js` answers `/start` on Cloudflare Workers' free plan. It asks for a language, then sends a button that opens the app. It deletes any other text sent in the chat, in case it is a password. Set the `BOT_TOKEN` secret, deploy, then open `/setup` once.

The owner can send `/stats` to see user counts. For that, a D1 database bound as `DB` keeps a scrambled ID, the language, and the first and last day of use. Names, usernames and messages are never stored.
