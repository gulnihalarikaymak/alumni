# Beyond the Years design

The current ATS interface is served by NestJS. The public home at `/` uses
`backend/public/index.html`, `landing.css`, `landing.js`, `chapters.css` and
`chapters.js`. The workspace at `/platform` and resource pages share
`backend/public/workspace.html` and `workspace.css`. Browser JavaScript loads
records and submits changes through the JSON API.

## Visual direction

The landing follows four chapters of university life, graduation, professional
growth and lasting connection. Golden-hour photography, generous spacing and
editorial headings lead visitors into the working ATS pages.

| Token | Value | Use |
|---|---|---|
| Background | `#F4F1EB` | Warm ivory page |
| Surface | `#FFFFFF` | Light surface |
| Ink | `#15191E` | Main text |
| Muted | `#777E86` | Secondary decoration, verify contrast for text |
| Deep | `#101B2A` | Platform section and primary actions |
| Accent | `#9D4653` | Burgundy emphasis |
| Highlight | `#D8BDA2` | Champagne detail on dark backgrounds |
| Border | `rgba(21,25,30,0.12)` | Dividers |

Instrument Serif, including italic, is the display font. Inter is used for
navigation, body copy, forms and tables. Fonts and licenses are in
`backend/public/fonts/`. The landing (`landing.css`) and the workspace
(`workspace.css`) each define light and dark theme variables. The dark theme uses
midnight navy surfaces, ivory text and a light rose accent for readable links.

## Components and motion

- The landing and the workspace share one menu, with the same links in the same order:
  Home, Workspace, Opportunities, Announcements, Applications, About (by role). On the
  right a visitor sees Log in and Register (Register hidden on phones), an admin sees
  the burgundy Admin button, and everyone has the ☰ button at the far right. ☰ opens
  one panel (`account.js`): who is logged in, My account, the admin panel, the settings
  (language and theme as two-way switches) and Log out, or Log in and Register for a
  visitor. Each setting is saved once (`localStorage` keys `lang` and `theme`) and
  applies to every page; without a saved choice the page follows the browser's
  language and the system theme. Each header keeps its own look, but both use three
  columns (logo, centred menu, buttons), so the menu sits in the same place on every
  page and buttons that appear or change cannot move it. Below 1200px the menu links
  move into the ☰ panel. The panel closes with Esc (focus returns to ☰) or a click outside.
- After login two round buttons sit left of ☰: the search (`people-search.js`) and the
  bell (`notifications.js`), with the number of new notifications in a small burgundy pill.
  The bell opens a list in the same panel as the search: a serif heading, one row per
  notification (the sentence, a quoted note if any, then "2 hours ago"), a burgundy dot and
  semibold text for new ones, and "Waiting for you" on those that need an answer.
  ↑ ↓ move through the rows, Esc closes and returns focus to the bell.
- The fixed landing navigation changes from light text over the photograph to
  dark text on an ivory surface.
- The hero uses word reveals, a photographic gallery, restrained scale motion
  and a desktop pointer light.
- GSAP ScrollTrigger pins the four chapters on suitable desktop viewports.
  Mobile and reduced-motion layouts show the chapters as readable articles.
- Community photography uses an asymmetrical layout. Feature links lead to
  existing user, job, announcement and application routes.
- Each section page opens with a masthead: its title over a wide photograph of a
  place on campus, with the landing hero's dark shading, light text in both themes,
  the place named in serif italic at the top right, and the page's main button
  ("New job posting") at the bottom right. Announcements use the main gate, job
  postings and applications the Faculty of Economics library, events the garden,
  users and the admin panel the Atatürk and Youth Monument, My account the steps of
  the central campus (`masthead()` in `workspace-ui.js`, photos in
  `backend/public/media/wide/`). The photo settles from a slight zoom once; with
  reduced motion it stays still. Detail pages and forms keep the plain heading.
- Announcements (`/announcements`) open with the newest one as a lead story: a
  surface card with a burgundy top rule, the "Son duyuru" kicker, a large serif
  title and "Devamını oku →". Earlier announcements follow as a news list with a
  small-capitals date line ("27 EKİ 2026") over a short accent rule, then "geçen ay ·
  1 dk okuma". The article page adds a burgundy serif drop cap, a 65-character
  reading measure and up to three other announcements to read next.
- The admin dashboard (`/admin`) opens with key-figure tiles (label, the number in
  Inter semibold, a short note), then four cards: bar lists in the accent colour with
  the figure written at the end, and a role × status table with totals. Bars are 10px
  with a 4px rounded end on a light accent track. "Neredeyse dolu" and "Dolu" use the
  pending and danger colours and are always written out, never colour alone.
- Events (`/events`) show a calendar-style date tile beside each event: the day
  in the serif accent, the month in small capitals, then the weekday and time in
  İstanbul time. Upcoming events carry a burgundy countdown badge ("12 gün sonra");
  past events follow under their own heading with a muted tile. The detail page
  repeats a larger tile beside the title.
- My account (`/account`) reads as a profile: the masthead carries a serif monogram,
  the alumnus's name as the title and their class, city and current job. Below, a main
  surface whose sections are divided by hairlines (requests waiting for an answer first,
  tinted with a burgundy edge; then career, education, applications) beside a side column
  on the page itself (account facts, the network in serif figures, the directory page).
  Career and education are a timeline: years in serif numerals on the left, a rule with
  one marker per entry, filled burgundy for the current job. On phones the years move
  above each entry and the side column follows the main one.
- The workspace shares its masthead, navigation, form controls, tables, badges
  and error presentation. Preserve the user's input when validation fails and
  keep the submitted action and its outcome clear to keyboard users.

Keep visible focus, meaningful alternative text and readable contrast.
Verify narrow screens, keyboard navigation and reduced motion after changes.
All content must remain accessible when decorative animation is unavailable.

## Assets and history

The WebP photographs show real places of İstanbul University: the Beyazıt main
gate, the central campus and its garden, the Atatürk and Youth Monument, the
Faculty of Economics library and Beyazıt Tower. They replaced the earlier
AI-generated scenes. They come from Wikimedia Commons under CC BY and CC BY-SA
licences; for this site they were cropped and given a warm golden-hour tone, so
they keep the look of the landing. They show places, not people: no photograph
centres on an identifiable person. Credits are on the About page
(`/about#photo-credits`) and in `backend/public/media/CREDITS.md`.
The mark in `emblem.svg` is the İstanbul University logo, shown in its own colours (green and yellow). The file is "İstanbul Üniversitesi Logo.svg" from Wikimedia Commons (https://commons.wikimedia.org/wiki/File:%C4%B0stanbul_%C3%9Cniversitesi_Logo.svg), taken there from the university's corporate identity guide; follow the university's logo rules when using it. The About page states that IU ATS is a course project, not an official university service. See [BRAND.md](BRAND.md)
for naming and copy.

The week 8 home-page study explored the Beyazıt gate. The coursework record
in [TODO.md](TODO.md) describes that earlier design.
