# Book Club Circle

A deliberately simple web app for a group of friends who swap book recommendations.

Our group lives in a WhatsApp chat. That's where we talk about books, and it should stay that way. The problem is that good recommendations get buried in the chat history, and a few weeks later nobody can find "that novel someone mentioned". Book Club Circle is a shared shelf where those recommendations land and stay easy to find.

The app is in Polish and protected with the group's password, so here's what it looks like inside:

<p>
  <img src="docs/screenshots/1-login.png" width="200" alt="Entry: shared club password and your name">
  <img src="docs/screenshots/2-feed.png" width="200" alt="Shared feed of recommended books, with search">
  <img src="docs/screenshots/3-filter.png" width="200" alt="Filter: recommended by a specific person">
  <img src="docs/screenshots/4-book.png" width="200" alt="Book page with the recommendation">
</p>

*Entry with a password and a name · the shared feed · "recommended by" filter · a book page*

## Product thinking

### Why so simple?

I didn't want to build a complex reading app. Goodreads, StoryGraph and similar apps already exist, and anyone in our group who wants ratings, reading challenges or social features can use them.

This app has a different job: **support the group without competing with it**. Every extra feature (accounts, ratings, comments, chat) would pull conversation out of WhatsApp and make it harder to join in. For a small, informal group, that friction can quietly kill it. So the guiding rule is: if a feature makes the app harder to use than writing a message in the chat, it doesn't go in.

### North star

**New books added to the shared shelf.** If people keep adding recommendations, the app is doing its job as the group's memory. If they stop, it's become one more thing to maintain.

### Key decisions

- **No accounts.** You get in with a link, one shared club password and your name.
- **The app doesn't depend on everyone joining.** Anyone can add a book on behalf of a friend who recommended it in the chat, so the shelf stays complete even if some people never open the app.
- **Everyone can edit everything.** The shelf belongs to the group.
- **WhatsApp stays at the center.** The app links back to the chat ("share on WhatsApp") and doesn't try to replace it.
- **Features cut on purpose:** accounts, invitations, ratings, comments, meetings, chat, friends lists and bookstore links.
- **Deleting hides instead of erasing.** Every change is logged, so nobody can lose someone else's recommendation by accident.
- **Mobile first.** People open it from a phone, straight from the chat.

The reasoning and trade-offs behind each of these are in the [decision log](docs/decisions.md).

## What it does today

- Enter with the shared club password and your name
- One shared feed, newest first, with search and a "recommended by…" filter
- Add and edit books: title, author, category, who recommends it, a short description and a cover from a photo
- Share a book to WhatsApp
- Change history for every add, edit, delete and restore

What's next is in the [roadmap](roadmap.md). The next feature is specified in [docs/specs/to-read-list.md](docs/specs/to-read-list.md).

## How I work with AI

I'm a product manager, not a developer, and this project is also my playground for AI-assisted product work.

1. **Prototype in Lovable.** I started by describing the idea and iterating on a working prototype fast.
2. **Simplify.** After testing the first version, I cut most of the features (see the decision log) and moved further work to Claude.
3. **Decide first, then build.** Every change starts as an agreed plan or a markdown spec. The AI agent writes code only after I've confirmed the plan.
4. **Verify.** I check the result against the acceptance criteria on my phone, the way the group will actually use it.

Product knowledge lives in markdown files in this repo (roadmap, decision log, specs), so the context is shared by me, the agent and anyone who reads the code.

## Tech stack

React 19 + TanStack Start, Tailwind CSS, Supabase (Postgres) via Lovable Cloud, Drizzle for migrations.

## Running locally

Requires Node.js and npm.

```sh
git clone https://github.com/jerzyk777/book-club-circle.git
cd book-club-circle
npm i
npm run dev
```

Changes pushed to `main` sync back to the [Lovable](https://lovable.dev) project.
