# Password strength checker

A Telegram Mini App in English, Uzbek and Russian. It scores a password, explains its weak spots and generates strong ones.

- The check runs on the user's device. Passwords are never sent or saved.
- If a password contains a name, city, other word, year or date, the app suggests three easy-to-remember passwords around it: fair, medium and strong. Each one describes a random scene, such as "47 purple tigers wash 35 bridges". The strength rating assumes the attacker has the same word lists.
- The optional leak check sends only the first 5 characters of the password's SHA-1 hash to [Have I Been Pwned](https://haveibeenpwned.com/Passwords).
- The page's security policy blocks scripts from making requests to any address other than that one and the app's own site, which it asks for its latest version number.

Strength estimates come from [zxcvbn](https://github.com/dropbox/zxcvbn) (MIT, license included). It is a static site with no build step.
