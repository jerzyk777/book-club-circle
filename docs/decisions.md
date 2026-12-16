# Decision log

Product decisions behind Book Club Circle: what I chose, what I gave up and why.

The overall principle: the app supports a group of friends that already works well on WhatsApp. It should be as simple as possible, so it never becomes a reason for people to drop out.

---

## 1. Keep it simple and don't compete with existing reading apps

**Context.** The first prototype grew quickly: accounts, invitations, ratings, comments, meetings, a chat, friends lists, bookstore links.

**Options.**
- A. Keep building a full social reading app.
- B. Cut it down to one job: a shared shelf of recommendations.

**Decision.** B.

**Why.** Full-featured reading apps (Goodreads, StoryGraph) already exist. Anyone in the group who wants ratings or reading stats can use them. Our group didn't need another platform. It needed a place where recommendations from the chat don't get lost. A complex app would mean more to learn and maintain, and could split the group between "app people" and "chat people".

**Trade-off.** No ratings, comments or reading stats. People who want them use other tools.

---

## 2. No accounts: a shared password and a name

**Context.** Accounts are the biggest barrier for a casual group. People forget passwords, don't confirm emails and give up.

**Options.**
- A. Individual accounts (email + password or magic link).
- B. One shared club password; you type your name on entry.

**Decision.** B.

**Why.** This follows directly from decision 1. Zero friction: anyone from the chat can open the link and add a book in under a minute. It also means the app doesn't depend on everyone signing up. The shelf can be useful from day one, even if some people in the group never open it.

**Trade-off.**
- No real identity: anyone with the password can type any name.
- Anything "personal" in the future (like a to-read list) is tied to a name, not a person.

For a group of friends who trust each other, this is acceptable.

---

## 3. Anyone can add a book on behalf of someone else

**Context.** Not everyone in the group was ready, or willing, to use a new app. But their recommendations are just as valuable, and they're the ones most likely to get lost in the chat.

**Options.**
- A. Only the person who recommends a book can add it.
- B. Anyone can add a book and say who recommended it.

**Decision.** B. "Who recommends it" is a separate field from "who added it". If a friend recommends a book in the chat, someone else can put it on the shelf under her name.

**Why.** The shelf should reflect the whole group, not only the people who adopted the app. This lets the app grow at the group's pace: a few enthusiasts can keep it complete, and others can join whenever (and if ever) they want.

**Trade-off.** A book can be attributed to someone who never touched the app, or attributed wrongly. The change history shows who actually added it, and it's easy to fix by editing.

---

## 4. WhatsApp stays the heart of the group

**Context.** Comments and a chat inside the app would duplicate the WhatsApp conversation.

**Decision.** No conversation features in the app. Instead, each book can be shared to WhatsApp.

**Why.** The discussion is the group. If it's split across two places, both get weaker. The app is the group's memory, not its living room.

**Trade-off.** Comments about a book aren't stored next to it. They stay in the chat.

---

## 5. Everyone can edit everything; delete means hide

**Context.** With a shared password and no accounts, anyone can edit or delete anything.

**Options.**
- A. Permissions (only the author can edit or delete).
- B. Let everyone edit, but make every change reversible.

**Decision.** B. Any member can edit any book. Deleting only hides a book, and every add, edit, delete and restore is logged with who did it and what changed.

**Why.** Same principle as decisions 2 and 3: the shelf belongs to the group, and anyone should be able to fix a typo, add a missing cover or complete a description, including for books added on behalf of others. Permissions would also need accounts. Reversibility protects against accidents without adding friction.

**Trade-off.** Restoring is done by me from the database, not from the app's interface. That's fine at this scale.

---

## 6. Mobile first

**Context.** People will open the app from a link in WhatsApp, on their phones.

**Decision.** Design and test for the phone screen first. Desktop just needs to work.

**Trade-off.** No desktop-only conveniences.

---

## 7. North star: new books added

**Decision.** The north star is **the number of new books added to the shelf** (tracked monthly).

**Why.** The app is valuable only if the group actually uses it as its shared memory. Adding books is the action that proves this, and it's the action most at risk if the app feels like extra work.

**Known limitation.** It counts activity, not whether anyone reads the recommendations. With a group this small, I can check that by simply asking in the chat.
