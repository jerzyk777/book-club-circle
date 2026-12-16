# Spec: Personal "To read" list

| | |
|---|---|
| **Status** | Ready for implementation |
| **Owner** | Hanna Feczko |
| **Roadmap item** | "Later: personal to-read list (tied to a name)" |

## 1. Problem

When someone in the group recommends a book, I often think "I want to read that", and then forget. Right now the only way to keep track is to remember it, take a screenshot or search the feed later. The shared shelf answers "what has the group recommended?", but not "what did *I* want to read from it?".

## 2. Goal and how we'll know it works

**Goal:** make it effortless to save a recommendation for later, so recommendations actually turn into books people read.

**Link to the north star (new books added):** this feature doesn't add books directly. The bet is indirect, and it runs through the WhatsApp group:

1. Someone saves a recommendation and actually reads it, instead of forgetting it.
2. She comes back to the group chat to talk about it ("I finally read the book you recommended…").
3. That conversation is what keeps the group alive: it brings more recommendations and more books on the shelf.

So the list is a tool for turning recommendations into reading, and reading into conversation in the chat. The list itself stays private and isn't meant to be a social feature.

**Signals to watch (first 2 months):**
- At least half of the active people use the list at least once.
- More chat conversations that refer back to books from the shelf. This is observed informally in the group, not measured in the app.
- No drop in new books added per month. This is a guardrail: the feature must not make the app feel more complicated.

## 3. Scope

**In scope**
- A "To read" button on the book detail page.
- A "My to-read list" view showing the books saved under the current name.
- Removing a book from the list.

**Out of scope**
- "Read" / "finished" status, ratings or reviews (see decision log #1).
- Notifications or reminders.
- Showing other people's lists or how many people saved a book. Feedback on a recommendation belongs in the group chat, not in the app (decision log #4).
- Any form of accounts (decision log #2).
- Saving books to someone else's list. Unlike adding books to the shelf (decision log #3), the to-read list is personal.

## 4. User stories and acceptance criteria

### Story 1: Save a book for later

**As** a club member, **I want to** save a recommended book to my to-read list with one tap, **so that** I don't lose it in the feed.

- **Given** I entered as "Hanna" and I'm on a book's detail page, **when** I tap "To read", **then** the book is added to Hanna's list and the button changes to "On my list".
- **Given** the book is already on my list, **when** I open its detail page, **then** I see "On my list", not "To read".
- **Given** I tap the button twice quickly, **then** the book appears on my list only once.
- The button is easy to tap on a phone (at least 44 × 44 px) and sits near the WhatsApp share button.

### Story 2: See my list

**As** a club member, **I want to** see all the books I've saved in one place, **so that** I can choose what to read next.

- **Given** I entered as "Hanna", **when** I open "My to-read list" from the main navigation, **then** I see only books saved under "Hanna", newest first.
- Each item shows the cover, title, author and who recommended it, and opens the book's detail page.
- **Given** my list is empty, **then** I see a short hint: "Tap 'To read' on any book to save it here."

### Story 3: Remove a book from my list

**As** a club member, **I want to** remove a book from my list, **so that** it only shows what I still want to read.

- **Given** a book is on my list, **when** I tap "On my list" on its detail page (or "Remove" in the list view), **then** it disappears from my list and the button goes back to "To read".
- Removing it from my list does **not** affect the book on the shared shelf.

## 5. Rules and edge cases

- **The list is tied to the name, not a person.** Names are compared without case and surrounding spaces ("hanna " = "Hanna"). Two people typing the same name share one list. This is a known, accepted trade-off of having no accounts.
- **The feature is optional.** Nobody needs a list to use the app, and the shelf works exactly as before for people who ignore it.
- **A book is hidden (deleted) from the shelf:** it also disappears from all lists. If it's restored, it reappears on the lists it was on.
- **A book is edited:** lists show the current version (the list stores a reference to the book, not a copy).
- **Change history:** adding and removing list items is not logged in the change history. It's personal and doesn't change shared content.

## 6. Data (suggestion for implementation)

New table `reading_list`:

| column | type | notes |
|---|---|---|
| `id` | uuid | primary key |
| `book_id` | uuid | reference to `books.id` |
| `member_name` | text | normalised name (trimmed, lowercase) |
| `created_at` | timestamptz | default `now()` |

Unique on (`book_id`, `member_name`). Access goes only through server functions, like the existing tables.

## 7. Open questions

1. Should the list be in the main navigation or just a link at the top of the feed? Leaning: navigation, so it's one tap from anywhere.

## 8. How I'll verify it

- Walk through every acceptance criterion above on a phone.
- Test with two different names in two browsers to confirm lists stay separate.
- Hide a book that's on a list, then restore it, and confirm the list behaves as described in section 5.
- Ask 2–3 people from the group to try it and watch for any confusion.
