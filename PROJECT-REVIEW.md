# Bitborne: project review

*Written 5 December 2026. Covers everything from the first commit (17 November 2026) to the Library (commit 5102949).*

## What Bitborne is

Bitborne is a free game that teaches kids to code, one quest a day. Players don't need any coding knowledge to start.

- They live in a 3D village on an archipelago, with one island per programming language.
- They learn through short daily lessons and tasks, earn XP and coins, and keep streaks going.
- They can sail between islands, where they meet pirates who ask coding riddles.
- A helper character called Byte answers their questions.

**Where it runs:**
- Website: https://bitborne.openarc.in (also at https://bitborne.pages.dev).
- Android and iPhone apps: the same code, packaged with Capacitor.

**Size today:** 80 commits, 28 courses, 4,507 tasks, and 146 Library topics.

---

## 1. The technology, in plain words

| Part | What we use | What it does |
|---|---|---|
| App framework | **Next.js 15** + **React 19** + **TypeScript** | Builds every screen. It is exported as a plain static website (no server needed), which is why hosting is free. |
| Styling | **Tailwind CSS 4** + custom "wood and parchment" styles | The village look: wooden panels, parchment cards, chunky game buttons. Blue appears only for sky and water. |
| 3D world | **three.js** with **React Three Fiber** and **drei** | The village, islands, sea, sky, boats, pirates and the hero you walk around. |
| Animation | **motion** (Framer Motion) | Smooth pop-ins, the pirate "BOARDED!" shake, page transitions. |
| Game state | **zustand** (saved in the browser's localStorage) | XP, coins, streaks, finished tasks, settings and the voyage state. Saved on the device. |
| Code editor | **CodeMirror 6** | The coloured code editor in lessons and the Workshop. |
| Running code | **Pyodide** (Python as WebAssembly), Web Workers for JavaScript, **wasmoon** (Lua), **sql.js** (SQL) | Runs the learner's code safely inside the browser, with no server. |
| Phone apps | **Capacitor 7** | Wraps the website as real Android and iOS apps, with haptics, local notifications and push. |
| Accounts and sync | **Firebase Authentication** + **Cloud Firestore** (region asia-south1) | Optional sign-in (Google, email, or an anonymous school-class account) and saving progress across devices. |
| Hosting | **Cloudflare Pages** (project `bitborne`) | Every push to `main` rebuilds and publishes the site automatically. The domain `bitborne.openarc.in` points here. |
| Byte's AI brain | **Cloudflare Workers** + **Workers AI** (Llama 3.1 8B, with Llama 3.2 3B as backup) | The free AI behind Byte at `bitborne-byte…workers.dev/byte/free`. It uses no paid API key. |
| Testing | **Node's test runner** (46 unit tests) + **Playwright** (48 browser tests, 46 run and pass, at desktop, phone and small-phone sizes) | Checks the game rules, every lesson's answer, every Library example, and every page for crashes and layout glitches. |

---

## 2. Features, area by area

### The 3D village and archipelago
- One island for each language: Python, JavaScript, HTML, CSS, Java, C and C++. Each has its own landmark, plus a home island with a harbour.
- A real village: streets, gardens, a lighthouse, a mill and an observatory, plus buildings you can tap:
  - Trading Post → the coin shop
  - **Library → the new Library**
  - Town Hall → your profile
  - Byte's Lab → chat with Byte
  - Harbour Office → set sail
- A life-size hero you can walk anywhere by tapping, plus a camera you can drag, pinch-zoom and turn with buttons.
- A living sea, sky and clouds. Weak phones automatically get fewer pixels and no shadows, so it stays smooth.

### Courses and lessons
- **28 courses:** 7 languages × 4 levels (Beginner, Intermediate, Advanced, Master).
- Each course has **14 days**, about 160 tasks, and ends with a project. Some examples:
  - a quiz game (Python Beginner)
  - a gradebook (JavaScript Beginner)
  - a tiny virtual machine (C Master)
  - a thread-safe job queue (C++ Master)
- Each day starts with a lesson you can **read, hear (read aloud) and see** (animated pictures of boxes, loops, lists and code traces).
- **Task types:**
  - multiple-choice quizzes
  - drag-the-blocks coding
  - spot-the-bug
  - writing real code, checked by tests
  - building web pages, checked live
  - timed **boss fights** on the last day
- One new day opens per day, which keeps the daily-habit design.
- `npm test` runs every reference answer in every course and checks it really passes its own tests.

### Progress and rewards
- XP and levels, coins, daily streaks with streak freezes, and a speed bonus for finishing under par time.
- Achievements with an unlock animation, plus confetti.
- **Journal (Stats page):**
  - headline numbers
  - this week's activity
  - XP per day
  - an activity calendar
  - a language-skill spider chart
  - tip of the day
  - a link to the Library
- A **coin shop** for village items, which refuses what you can't afford.
- **Guided tour** for new players, which they can skip.

### Sailing and pirates
- Sail your boat between islands on the real map.
- The dock asks a coding question before you can unlock the boat.
- **Compass and minimap, like BGMI or Free Fire:**
  - a compass bar with distances to islands
  - an "Ahead" hint saying what's in front of you
  - a rotating minimap showing nearby boats and pirates
- **Pirates:**
  - 7 pirate coves with names like Skull Rock and Kraken's Jaw.
  - Pirate ships sail visibly around their coves and chase you.
  - When caught, a "☠ BOARDED! ☠" scene starts: a captain taunts you and you stand on a plank that gets closer to the sharks with each wrong answer.
  - **There is no escape until you answer correctly.**
- Pirate and dock questions come from **the highest level you have reached** in your language.

### Byte, the helper (two brains)
1. **On-device brain (always free, works offline):**
   - Explains 40+ coding ideas and classic problems.
   - Searches every lesson in the course for the answer.
   - Quizzes you on what you've learned, makes study plans, sets goals and reminders.
   - Remembers your name on the device.
2. **Free AI brain (Cloudflare Workers AI):** takes "why does my code…" questions that the device brain can't fully answer.
   - It is given notes from the course to work from.
   - Your name is swapped for "friend" before anything leaves the device.
   - If the AI is slow or down, Byte answers from the device instead.

### The Workshop (compiler)
- Free coding practice in **Python, JavaScript, TypeScript, HTML/CSS, SQL and Lua**, all running in the browser.
- Input box (stdin), copy, download and reset. Your code is saved per language.
- C, C++ and Java show "coming soon". A paid compiler server was deferred on purpose.

### The Library (new, finished in this session)
- Opened from the **Library building** in the village, or from the Journal.
- **87 topics for Python, JavaScript, Java, C and C++**, covering everything the 28 courses teach, on 17 shelves:

  | Shelf | Topics |
  |---|---|
  | First steps | what a program is, printing, comments, variables, constants, data types, input, maths, strings, random numbers |
  | Making decisions | true/false and comparisons, if/else, switch/match |
  | Repeating things | for loops, while loops, break/continue, nested loops |
  | Collections | lists and arrays, dictionaries and maps |
  | Text and data | string tools, formatting, regular expressions, JSON |
  | Data structures | sets, tuples, grids, nested data, stacks and queues, linked lists, trees, graphs, hash tables, heaps, tries |
  | Functions | functions, parameters and return, scope, recursion |
  | Functions, levelled up | lambdas, map/filter/reduce, comprehensions, closures, iterators and generators, decorators, destructuring, `this` |
  | Objects and classes | classes and objects, inheritance |
  | Designing with objects | encapsulation, toString/equals, static members, interfaces, composition, enums, generics, optional values, records, wrapper types |
  | When things go wrong | errors and exceptions, your own error types |
  | Files and bigger programs | files, modules, command-line arguments, the preprocessor, debugging, testing |
  | Doing many things at once | async/await, threads |
  | Algorithms | searching, sorting, more sorting (insertion, merge), Big-O speed |
  | Problem-solving patterns | prefix sums, two pointers and sliding windows, greedy, backtracking, dynamic programming, bit tricks |
  | Memory | pointers and dynamic memory (C and C++) |
  | Memory, deeper | references and copies, pointer arithmetic, double pointers, unions, smart pointers, move, undefined behaviour |

  Each language shows only the ideas it has (decorators are Python's, smart pointers are C++'s).

- **59 HTML and CSS topics** (26 HTML, 33 CSS) on 12 shelves, each with a **live preview** of the page the code makes:
  - HTML: page basics, text and links (special characters, quotes and code, navigation), lists/tables/forms (input types, self-checking forms), images and media (video and audio, fast-loading images, SVG), accessibility (keyboard and focus, ARIA), and advanced HTML (the head, built-in widgets like dialogs and popovers, custom elements, embeds and safety, structured data).
  - CSS: basics (where CSS lives, units, which rule wins, pseudo-classes), colours and decoration (web fonts, gradients, images, forms), layout (overflow, grid areas), responsive design (calc/clamp, container queries, logical properties), motion and effects (transforms, filters, clip-path shapes), and advanced CSS (variables, dark mode, accessibility, modern selectors like `:has()`, nesting, cascade layers).
  - Example pictures are built into the page, so previews work offline and load nothing from other sites.
- **Loads only what you read:** each language's examples (8 to 11 KB) download only when you open the Library in that language.
- **Every topic has:**
  - the idea in one line
  - how it works
  - "in plain words" (an everyday picture)
  - where you use it
  - a **complete example program with exactly what it prints**
  - common mistakes
  - previous and next buttons
- Search box, and it opens on your own language.
- **"Try it in the Workshop"** for Python, JavaScript, HTML and CSS. It opens the example ready to run, without overwriting your own saved code.
- **All 347 code examples are verified:**
  - Python, JavaScript and Java run in `npm test` on every change (examples with random output are run but not compared; the one Java 16 example is checked on a newer JDK).
  - All 137 C and C++ examples were compiled with GCC 13 (with warnings on) and matched their output exactly. `scripts/library-fill.ts` runs every example and writes its real output, so no output is typed by hand.

### Schools and teachers
- Students join a class with a **class code and first name only**: no email, no password.
- A **teacher dashboard** shows each student's level, XP, streak, tasks this week, minutes and current track.
- A plain-words **Privacy page** for parents and schools.

### Accounts, sync and notifications
- Playing as a guest saves progress on the device.
- Optional sign-in keeps progress safe across devices. Under-18s are asked for a parent's agreement first.
- Firestore rules allow each person to read and write only their own data.
- Study reminders and boss-fight teasers through local and push notifications.

---

## 3. Speed and quality work

**Speed:**
- Each page's first download went from **about 750 KB to about 300 KB** (compressed). The full lessons (480 KB) now load only where a lesson, Byte or a sailing question needs them. A small 36 KB index covers everything else.
- The app's code files are cached by browsers for a year, so returning players load almost nothing.

**Safety and quality:**
- The internal QA pages (`/dev/check`, `/dev/hero`) now exist only on a developer's computer, not on the live site.
- Many glitch passes:
  - overlapping buttons, sideways scrolling and "1 days" wording
  - the cramped Byte chat panel
  - the hero going off-screen
  - map labels
  - phone layouts

**Automatic checks on every change:**
- 46 unit tests: game rules, sync merging, every lesson answer, every Library example, and Byte's AI server.
- 48 browser tests (46 pass, 2 skipped on purpose): every page at three screen sizes.

---

## 4. Still open or deferred

- **C, C++ and Java code doesn't run in the Workshop yet.** That needs a paid compiler server, deferred by choice. Lessons in those languages still work, because their task types are graded on the device.
- **YouTube video buttons** were deferred.
- **Not tested end-to-end:**
  - sign-in on real phones
  - push notifications
  - pirate and dock questions for players above Beginner level
- The untracked scratch files `bb-a.tmp.ts`, `bb-c.tmp.ts` and `bb-q.tmp.ts` are deliberately left out of git.
