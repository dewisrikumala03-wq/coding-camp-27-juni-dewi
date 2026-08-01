# Design Document: To-Do List Life Dashboard

## Overview

The To-Do List Life Dashboard is a self-contained, single-page web application that runs entirely in the browser with no build step, no framework, and no backend. All state is persisted in the browser's `localStorage`. The application is structured across three files:

- `index.html` — markup and layout skeleton
- `css/style.css` — all visual styles, theming via CSS custom properties
- `js/app.js` — all application logic, wrapped in an IIFE to avoid polluting the global scope

The design prioritises simplicity and maintainability: one file per concern, no transpilation, and plain ES6+ JavaScript that runs in any modern browser.

---

## Architecture

```
index.html
  └── <link> css/style.css
  └── <script> js/app.js

Browser Runtime
  ├── DOM (index.html)
  ├── localStorage (persistent state)
  └── js/app.js (IIFE)
       ├── Storage module
       ├── Clock module
       ├── Greeting module
       ├── Timer module
       ├── Tasks module
       ├── QuickLinks module
       ├── Theme module
       └── Init (wires modules together, called on DOMContentLoaded)
```

The entire JavaScript codebase lives inside a single IIFE (Immediately Invoked Function Expression) in `app.js`. Logical concerns are separated into plain-object modules (namespaced objects). No ES modules are used, as the app requires no build step and must work when opened as a local file.

### Data Flow

```
User Interaction
      │
      ▼
DOM Event Handler (in module)
      │
      ├──► Update in-memory state
      │
      ├──► Persist to localStorage (via Storage module)
      │
      └──► Re-render affected DOM section
```

---

## File Structure

```
project-root/
├── index.html          # Single HTML entry point; contains all section markup
├── css/
│   └── style.css       # All styles; CSS custom properties drive theming
└── js/
    └── app.js          # All application logic inside one IIFE
```

### `index.html`

Contains the full page structure with semantic HTML sections. No inline scripts or inline styles. Loads `css/style.css` in `<head>` and `js/app.js` at the end of `<body>`.

### `css/style.css`

- Defines CSS custom properties on `:root` and `[data-theme="dark"]`
- Responsive layout using CSS Grid / Flexbox
- No JavaScript dependencies

### `js/app.js`

All logic wrapped in an IIFE:

```js
(function () {
  'use strict';
  // Storage, Clock, Greeting, Timer, Tasks, QuickLinks, Theme, Init
})();
```

---

## Components and Interfaces

### HTML Sections in `index.html`

| Section ID         | Purpose                                            |
|--------------------|----------------------------------------------------|
| `#header`          | Clock, date, greeting, theme toggle button         |
| `#timer-section`   | Focus timer display, controls, duration input      |
| `#tasks-section`   | Task input form + task list                        |
| `#links-section`   | Quick link form + rendered link buttons            |

### JavaScript Module Interface (within IIFE)

Each module is a plain object with named functions.

#### `Storage`

```js
const Storage = {
  get(key),           // returns parsed JSON or null
  set(key, value),    // JSON.stringify then localStorage.setItem
  remove(key),        // localStorage.removeItem
};
```

#### `Clock`

```js
const Clock = {
  start(),            // setInterval every 1000 ms, updates #clock and #date DOM nodes
  formatTime(date),   // returns "HH:MM:SS" string from a Date object
  formatDate(date),   // returns "Weekday, DD Month YYYY" string from a Date object
  getHour(date),      // returns integer 0-23
};
```

#### `Greeting`

```js
const Greeting = {
  getTimeOfDay(hour),         // returns "Morning"|"Afternoon"|"Evening"|"Night"
  buildGreeting(hour, name),  // returns full greeting string, e.g. "Good Morning, Alex"
  render(),                   // reads stored name, current hour, updates #greeting DOM node
  promptForName(),            // shows name input; saves to localStorage on submit
};
```

#### `Timer`

```js
const Timer = {
  init(),             // loads duration from localStorage; renders initial MM:SS
  start(),            // setInterval 1000 ms; guards against double-start
  stop(),             // clearInterval; retains remaining seconds
  reset(),            // clearInterval; restores to configured duration
  onComplete(),       // fires when remaining reaches 0; shows alert/audio cue
  formatTime(secs),   // returns "MM:SS" string for integer seconds in [0, 3600]
  isRunning,          // boolean state flag
  remaining,          // integer seconds remaining
  duration,           // integer minutes (from localStorage or default 25)
};
```

#### `Tasks`

```js
const Tasks = {
  list,               // in-memory array of Task objects
  load(),             // reads from localStorage; populates list; renders
  save(),             // serialises list to localStorage
  add(description),   // validates, appends Task, saves, renders
  edit(id, newDesc),  // validates, updates Task, saves, renders
  toggleComplete(id), // flips completed field, saves, renders
  delete(id),         // removes Task by id, saves, renders
  render(),           // rebuilds #task-list DOM from list array
  validateDesc(str),  // returns false if str is whitespace-only
};
```

#### `QuickLinks`

```js
const QuickLinks = {
  list,               // in-memory array of QuickLink objects
  load(),             // reads from localStorage; populates list; renders
  save(),             // serialises list to localStorage
  add(label, url),    // validates URL, appends QuickLink, saves, renders
  delete(id),         // removes QuickLink by id, saves, renders
  render(),           // rebuilds #links-list DOM from list array
  validateUrl(str),   // returns false if url is empty or not http(s)://
};
```

#### `Theme`

```js
const Theme = {
  apply(value),       // sets data-theme attribute on <html> element
  toggle(),           // flips between "light" and "dark"; saves; applies
  load(),             // reads localStorage; falls back to prefers-color-scheme
  current,            // "light" | "dark"
};
```

#### `Init`

```js
const Init = {
  run(),  // called on DOMContentLoaded; calls load/start on all modules
};
```

---

## Data Models

### `Task`

```js
{
  id: string,          // crypto.randomUUID() or Date.now().toString()
  description: string, // non-empty, non-whitespace-only
  completed: boolean,  // false on creation
  createdAt: number    // Date.now() timestamp
}
```

### `QuickLink`

```js
{
  id: string,    // crypto.randomUUID() or Date.now().toString()
  label: string, // display text; non-empty
  url: string    // must start with "http://" or "https://"
}
```

### `AppState` (in-memory, not persisted as a single object)

| Property              | Type      | Source                        |
|-----------------------|-----------|-------------------------------|
| `Tasks.list`          | `Task[]`  | localStorage `dashboard_tasks` |
| `QuickLinks.list`     | `QuickLink[]` | localStorage `dashboard_links` |
| `Timer.duration`      | `number`  | localStorage `dashboard_pomodoro_duration` |
| `Timer.remaining`     | `number`  | runtime only                  |
| `Timer.isRunning`     | `boolean` | runtime only                  |
| `Theme.current`       | `"light"\|"dark"` | localStorage `dashboard_theme` |
| Greeting name         | `string`  | localStorage `dashboard_name` |

---

## localStorage Schema

| Key                          | Type             | Default        | Notes                                    |
|------------------------------|------------------|----------------|------------------------------------------|
| `dashboard_tasks`            | JSON `Task[]`    | `[]`           | Full task list serialised as JSON array  |
| `dashboard_links`            | JSON `QuickLink[]` | `[]`         | Full quick-links list serialised as JSON |
| `dashboard_name`             | `string`         | `""`           | Raw string, not JSON-encoded             |
| `dashboard_pomodoro_duration`| `string` (int)   | `"25"`         | Stored as string, parsed as integer      |
| `dashboard_theme`            | `"light"\|"dark"` | (from OS)     | Applied before first render              |

---

## CSS Architecture

### Custom Properties (Theming)

All colour values are defined as CSS custom properties on `:root` (light theme defaults) and overridden under `[data-theme="dark"]`:

```css
:root {
  --color-bg: #f5f5f5;
  --color-surface: #ffffff;
  --color-text-primary: #1a1a1a;
  --color-text-secondary: #555555;
  --color-accent: #4a6fa5;
  --color-accent-hover: #3a5a8a;
  --color-border: #dddddd;
  --color-completed: #888888;
  --shadow: 0 2px 8px rgba(0,0,0,0.08);
}

[data-theme="dark"] {
  --color-bg: #1a1a2e;
  --color-surface: #16213e;
  --color-text-primary: #e0e0e0;
  --color-text-secondary: #aaaaaa;
  --color-accent: #7fa7d9;
  --color-accent-hover: #a0c0f0;
  --color-border: #333355;
  --color-completed: #666666;
  --shadow: 0 2px 8px rgba(0,0,0,0.4);
}
```

### Layout

- Outer wrapper: CSS Grid with a single centered column (max-width ~800px)
- Each section is a card (`background: var(--color-surface)`, `border-radius`, `box-shadow`)
- Responsive: on narrow viewports, cards stack in a single column at full width
- Timer controls and task controls use Flexbox for alignment

---

## Key Algorithms

### 1. Clock Update Loop

```
every 1000 ms via setInterval:
  now = new Date()
  document.querySelector('#clock').textContent = Clock.formatTime(now)
  document.querySelector('#date').textContent  = Clock.formatDate(now)
  Greeting.render()
```

`Clock.formatTime(date)` pads hours, minutes, seconds with `String.padStart(2, '0')`.

### 2. Greeting Time-Band Logic

```
hour = date.getHours()  // 0–23

if      5  <= hour <= 11  → "Good Morning"
else if 12 <= hour <= 16  → "Good Afternoon"
else if 17 <= hour <= 20  → "Good Evening"
else                      → "Good Night"   // 21-23 and 0-4
```

`Greeting.buildGreeting(hour, name)` returns `"Good {band}, {name}"` if name is non-empty, otherwise `"Good {band}"`.

### 3. Focus Timer Countdown

```
Timer.start():
  if isRunning → return (guard)
  isRunning = true
  intervalId = setInterval(() => {
    remaining -= 1
    render MM:SS display
    if remaining <= 0 → clearInterval; isRunning = false; Timer.onComplete()
  }, 1000)

Timer.stop():
  clearInterval(intervalId)
  isRunning = false
  // remaining is NOT reset

Timer.reset():
  clearInterval(intervalId)
  isRunning = false
  remaining = duration * 60
  render MM:SS display
```

`Timer.formatTime(secs)` uses integer division: `minutes = Math.floor(secs / 60)`, `seconds = secs % 60`, pads both to 2 digits.

### 4. Theme Application on Load (no flash)

`Theme.load()` is called as the **first** thing in `Init.run()`, synchronously, before any other rendering. This applies the `data-theme` attribute to `<html>` before the rest of the DOM is rendered, preventing a light-mode flash on dark-theme preference.

```
Theme.load():
  stored = localStorage.getItem('dashboard_theme')
  if stored is "light" or "dark" → apply(stored)
  else:
    mq = window.matchMedia('(prefers-color-scheme: dark)')
    apply(mq.matches ? "dark" : "light")
```

### 5. Task/Link Validation

```
validateDesc(str):
  return str.trim().length > 0

validateUrl(str):
  return str.startsWith('http://') || str.startsWith('https://')
```

### 6. localStorage Round-Trip

```
Tasks.save():
  Storage.set('dashboard_tasks', Tasks.list)
  // Storage.set calls JSON.stringify internally

Tasks.load():
  raw = Storage.get('dashboard_tasks')   // JSON.parse internally
  Tasks.list = Array.isArray(raw) ? raw : []
```

---

## UI Layout Description

```
┌─────────────────────────────────────────┐
│  [☀/☾]                    Theme Toggle  │
├─────────────────────────────────────────┤
│         HH:MM:SS                         │
│    Weekday, DD Month YYYY                │
│    Good Morning, [Name]   [Edit Name]   │
├─────────────────────────────────────────┤
│  Focus Timer                             │
│        MM:SS                             │
│  [Start]  [Stop]  [Reset]                │
│  Duration: [__] min  [Set]              │
├─────────────────────────────────────────┤
│  To-Do                                   │
│  [____________________] [Add]            │
│  ☐ Task one             [Edit] [Delete] │
│  ☑ ~~Task two~~         [Edit] [Delete] │
├─────────────────────────────────────────┤
│  Quick Links                             │
│  Label: [______] URL: [____________]     │
│  [Add Link]                              │
│  [Google] [GitHub] [×]…                  │
└─────────────────────────────────────────┘
```

All sections are stacked vertically. On wider screens (≥600px), the Timer and To-Do sections may sit side by side in a two-column grid; on narrower screens they stack.

---

## Error Handling

| Scenario                                 | Handling                                                              |
|------------------------------------------|-----------------------------------------------------------------------|
| Whitespace-only task description         | Input rejected; field cleared or re-focused; no task created          |
| Whitespace-only task edit                | Edit cancelled; original description restored                          |
| Whitespace-only greeting name            | Name rejected; previous value retained                                 |
| Pomodoro duration outside 1–60           | Input rejected; current duration retained; inline message shown        |
| Quick link URL missing or non-http(s)    | Input rejected; inline error message shown next to URL field           |
| localStorage unavailable or quota exceeded | Wrapped in try/catch in `Storage.set`; silently continues (no crash) |
| Timer already running when start pressed | Guard check in `Timer.start()`; second call is a no-op                 |

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Time Formatting Correctness

*For any* valid `Date` object, `Clock.formatTime(date)` SHALL return a string that exactly matches the pattern `HH:MM:SS` (two-digit hour, colon, two-digit minute, colon, two-digit second).

**Validates: Requirements 1.1**

---

### Property 2: Greeting Time-Band Coverage

*For any* integer hour in the range [0, 23], `Greeting.getTimeOfDay(hour)` SHALL return exactly one value from the set {"Morning", "Afternoon", "Evening", "Night"}, and the ranges SHALL be exhaustive and non-overlapping.

**Validates: Requirements 1.3, 1.4, 1.5, 1.6**

---

### Property 3: Greeting Name Inclusion

*For any* integer hour in [0, 23] and any non-empty, non-whitespace-only name string, `Greeting.buildGreeting(hour, name)` SHALL return a string that contains the name as a substring.

**Validates: Requirements 2.2**

---

### Property 4: Whitespace Validation Rejects All Whitespace Inputs

*For any* string composed entirely of whitespace characters (spaces, tabs, newlines), both `Tasks.validateDesc(str)` and `Greeting` name validation SHALL return a falsy value, and *for any* non-whitespace-containing string, both SHALL return a truthy value.

**Validates: Requirements 2.5, 5.5, 6.4**

---

### Property 5: Timer MM:SS Formatting

*For any* integer number of seconds in the range [0, 3600], `Timer.formatTime(secs)` SHALL return a string matching the pattern `MM:SS` where MM is the zero-padded minutes and SS is the zero-padded remaining seconds, and `MM * 60 + SS == secs`.

**Validates: Requirements 3.1, 3.6**

---

### Property 6: Pomodoro Duration Validation

*For any* integer in [1, 60], the duration validator SHALL accept the value; *for any* integer outside [1, 60], the duration validator SHALL reject the value.

**Validates: Requirements 4.1, 4.5**

---

### Property 7: Task Addition Grows the List

*For any* existing task list of length N and any valid (non-whitespace-only) task description, calling `Tasks.add(description)` SHALL result in `Tasks.list` having length N + 1, with the new task at the end having the given description and `completed: false`.

**Validates: Requirements 5.2**

---

### Property 8: Task Deletion Shrinks the List

*For any* task list of length N (N ≥ 1) and any task ID present in the list, calling `Tasks.delete(id)` SHALL result in `Tasks.list` having length N - 1 and no task in the list with the deleted ID.

**Validates: Requirements 7.5**

---

### Property 9: Task List Serialisation Round-Trip

*For any* valid array of `Task` objects, serialising the array with `JSON.stringify` and then deserialising with `JSON.parse` SHALL produce an array of objects that are deeply equal to the originals (same `id`, `description`, `completed`, `createdAt`).

**Validates: Requirements 8.2, 8.3**

---

### Property 10: Quick Link URL Validation

*For any* string that does not start with `"http://"` or `"https://"` (including empty strings), `QuickLinks.validateUrl(str)` SHALL return a falsy value; *for any* string that starts with `"http://"` or `"https://"`, it SHALL return a truthy value.

**Validates: Requirements 9.6**

---

### Property 11: Theme localStorage Round-Trip

*For any* theme value in `{"light", "dark"}`, calling `Theme.apply(value)` followed by `Theme.load()` (from the same localStorage state) SHALL result in `Theme.current` equalling the original value.

**Validates: Requirements 10.3, 10.4**

---

## Testing Strategy

### Dual Testing Approach

Both unit/example-based tests and property-based tests are used:

- **Unit/example tests** — specific scenarios, integration points, edge cases, and UI behaviour
- **Property-based tests** — universal properties (listed above) verified across many generated inputs

### Property-Based Testing Library

The recommended PBT library for vanilla JavaScript is **[fast-check](https://github.com/dubzzz/fast-check)**. It is well-maintained, requires no framework, and can be run with Node.js + a test runner (e.g., Vitest or Jest).

Each property test must:
- Run a minimum of **100 iterations**
- Include a comment referencing the design property
- Use the tag format: `Feature: todo-life-dashboard, Property {N}: {property_text}`

### Unit Test Coverage

| Module        | Key example tests                                                  |
|---------------|--------------------------------------------------------------------|
| Clock         | `formatDate` output on a known date; boundary hours (00:00, 23:59) |
| Greeting      | Each time-band boundary value (hour=5, 12, 17, 21, 0, 4)          |
| Timer         | Start → stop retains remaining; reset restores duration            |
| Tasks         | Add valid task; reject whitespace; toggle completion; delete by id |
| QuickLinks    | Add valid link; reject bad URL; delete by id                       |
| Theme         | Toggle switches between light/dark; OS preference fallback         |
| Storage       | `get` returns null for missing key; `set` then `get` round-trip    |

### Property Test Coverage

Each Property (1–11) from the Correctness Properties section above maps to exactly one property-based test. Example sketch:

```js
// Feature: todo-life-dashboard, Property 9: Task List Serialisation Round-Trip
fc.assert(
  fc.property(fc.array(arbTask()), (tasks) => {
    const roundTripped = JSON.parse(JSON.stringify(tasks));
    expect(roundTripped).toEqual(tasks);
  }),
  { numRuns: 100 }
);
```

### What Is Not Tested with PBT

- DOM rendering and visual layout (use manual/visual inspection)
- `prefers-color-scheme` OS integration (use example test with mocked `matchMedia`)
- `setInterval` timing accuracy (example test with fake timers via `vi.useFakeTimers`)
- localStorage quota exceeded (example test with mocked `localStorage`)
