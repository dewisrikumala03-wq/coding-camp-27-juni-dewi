# Requirements Document

## Introduction

The To-Do List Life Dashboard is a personal productivity web application built with vanilla HTML, CSS, and JavaScript. It runs entirely in the browser with no backend, using Local Storage for persistence. The dashboard provides a focused workspace with a live clock and greeting, a Pomodoro-style focus timer, a task manager, and a quick-links panel. Optional challenge features include light/dark mode, a customizable greeting name, and an adjustable Pomodoro duration.

## Glossary

- **Dashboard**: The single-page web application rendered in the browser.
- **Task**: A user-defined to-do item with a description and a completion state.
- **Task_List**: The ordered collection of all Tasks displayed on the Dashboard.
- **Focus_Timer**: A countdown timer based on the Pomodoro technique (default 25 minutes).
- **Quick_Link**: A user-defined shortcut consisting of a label and a URL.
- **Local_Storage**: The browser's `localStorage` API used for all client-side data persistence.
- **Theme**: The visual color scheme of the Dashboard — either "light" or "dark".
- **Greeting_Name**: A user-supplied name used to personalise the greeting message.
- **Pomodoro_Duration**: The configurable length of one Focus_Timer session (in minutes).

---

## Requirements

### Requirement 1: Live Clock and Contextual Greeting

**User Story:** As a user, I want to see the current time, date, and a greeting appropriate to the time of day, so that I have an at-a-glance overview of when I am working.

#### Acceptance Criteria

1. THE Dashboard SHALL display the current time in HH:MM:SS format, updating every second.
2. THE Dashboard SHALL display the current date in a human-readable format (e.g., Monday, 27 June 2025).
3. WHEN the local hour is between 05:00 and 11:59, THE Dashboard SHALL display the greeting "Good Morning".
4. WHEN the local hour is between 12:00 and 16:59, THE Dashboard SHALL display the greeting "Good Afternoon".
5. WHEN the local hour is between 17:00 and 20:59, THE Dashboard SHALL display the greeting "Good Evening".
6. WHEN the local hour is between 21:00 and 04:59, THE Dashboard SHALL display the greeting "Good Night".

---

### Requirement 2: Customisable Greeting Name

**User Story:** As a user, I want to personalise the greeting with my own name, so that the Dashboard feels tailored to me.

#### Acceptance Criteria

1. THE Dashboard SHALL display an input field or prompt that allows the user to enter a Greeting_Name.
2. WHEN a Greeting_Name is saved, THE Dashboard SHALL append it to the greeting message (e.g., "Good Morning, Alex").
3. WHEN a Greeting_Name is saved, THE Dashboard SHALL persist it to Local_Storage so that it survives page reloads.
4. WHEN the Dashboard loads and Local_Storage contains a Greeting_Name, THE Dashboard SHALL display the stored Greeting_Name without prompting the user again.
5. IF a Greeting_Name contains only whitespace, THEN THE Dashboard SHALL reject the input and retain the previously stored value.

---

### Requirement 3: Focus Timer

**User Story:** As a user, I want a countdown timer I can start, stop, and reset, so that I can work in focused intervals.

#### Acceptance Criteria

1. THE Focus_Timer SHALL initialise at the configured Pomodoro_Duration (default 25 minutes) and display the remaining time in MM:SS format.
2. WHEN the user activates the start control, THE Focus_Timer SHALL begin counting down one second at a time.
3. WHEN the user activates the stop control, THE Focus_Timer SHALL pause the countdown and retain the remaining time.
4. WHEN the user activates the reset control, THE Focus_Timer SHALL stop any active countdown and restore the display to the configured Pomodoro_Duration.
5. WHEN the Focus_Timer reaches 00:00, THE Dashboard SHALL notify the user that the session has ended (e.g., via an alert or audio cue).
6. WHILE the Focus_Timer is counting down, THE Dashboard SHALL update the MM:SS display every second.

---

### Requirement 4: Adjustable Pomodoro Duration

**User Story:** As a user, I want to change the Pomodoro duration, so that I can adapt the timer to my personal workflow.

#### Acceptance Criteria

1. THE Dashboard SHALL provide a control that allows the user to set the Pomodoro_Duration to any integer value between 1 and 60 minutes.
2. WHEN a new Pomodoro_Duration is saved, THE Dashboard SHALL persist the value to Local_Storage.
3. WHEN the Dashboard loads and Local_Storage contains a Pomodoro_Duration, THE Dashboard SHALL use the stored value as the initial Focus_Timer duration.
4. WHEN the Pomodoro_Duration is changed, THE Focus_Timer SHALL reset to the new duration immediately if it is not currently running.
5. IF a submitted Pomodoro_Duration is outside the range of 1–60, THEN THE Dashboard SHALL reject the value and retain the current Pomodoro_Duration.

---

### Requirement 5: To-Do List — Adding Tasks

**User Story:** As a user, I want to add new tasks to my list, so that I can capture things I need to accomplish.

#### Acceptance Criteria

1. THE Dashboard SHALL provide a text input and an add control for entering new Tasks.
2. WHEN the user enters a task description and activates the add control (or presses Enter), THE Task_List SHALL append a new Task with the given description and an initial completion state of "incomplete".
3. WHEN a Task is added, THE Dashboard SHALL persist the updated Task_List to Local_Storage immediately.
4. WHEN a Task is added, THE Dashboard SHALL clear the task input field.
5. IF a task description consists entirely of whitespace, THEN THE Dashboard SHALL reject the input and not add a Task.

---

### Requirement 6: To-Do List — Editing Tasks

**User Story:** As a user, I want to edit the description of an existing task, so that I can correct mistakes or update what needs to be done.

#### Acceptance Criteria

1. THE Dashboard SHALL provide an edit control for each Task that, when activated, renders the task description as an editable field.
2. WHEN the user submits the edited description (e.g., presses Enter or clicks a save control), THE Task_List SHALL update the Task's description with the new value.
3. WHEN a Task's description is updated, THE Dashboard SHALL persist the updated Task_List to Local_Storage immediately.
4. IF an edited description consists entirely of whitespace, THEN THE Dashboard SHALL reject the update and restore the original description.

---

### Requirement 7: To-Do List — Completing and Deleting Tasks

**User Story:** As a user, I want to mark tasks as done and remove tasks I no longer need, so that I can keep my list accurate.

#### Acceptance Criteria

1. THE Dashboard SHALL provide a completion toggle for each Task that switches the Task between "incomplete" and "complete" states.
2. WHEN a Task's completion state changes, THE Dashboard SHALL visually distinguish completed Tasks from incomplete ones (e.g., strikethrough text).
3. WHEN a Task's completion state changes, THE Dashboard SHALL persist the updated Task_List to Local_Storage immediately.
4. THE Dashboard SHALL provide a delete control for each Task.
5. WHEN the user activates the delete control for a Task, THE Task_List SHALL remove that Task.
6. WHEN a Task is deleted, THE Dashboard SHALL persist the updated Task_List to Local_Storage immediately.

---

### Requirement 8: Task Persistence Across Sessions

**User Story:** As a user, I want my tasks to be saved so that they are still there when I reload the page.

#### Acceptance Criteria

1. WHEN the Dashboard loads, THE Dashboard SHALL read all Tasks from Local_Storage and render them in the Task_List.
2. THE Dashboard SHALL store Task_List data as a JSON-serialised array in Local_Storage under a consistent key.
3. FOR ALL valid Task_List states, serialising then deserialising the Task_List SHALL produce an equivalent collection of Tasks (round-trip property).

---

### Requirement 9: Quick Links

**User Story:** As a user, I want to save shortcuts to my favourite websites, so that I can open them with a single click.

#### Acceptance Criteria

1. THE Dashboard SHALL provide a form that allows the user to enter a Quick_Link label and URL and add it to the Quick Links panel.
2. WHEN a Quick_Link is added, THE Dashboard SHALL display it as a clickable button or anchor that opens the URL.
3. WHEN a Quick_Link is activated, THE Dashboard SHALL open the target URL in a new browser tab.
4. WHEN a Quick_Link is added, THE Dashboard SHALL persist the updated Quick_Link collection to Local_Storage immediately.
5. THE Dashboard SHALL provide a delete control for each Quick_Link that removes it from the panel and from Local_Storage.
6. IF a submitted Quick_Link URL is empty or does not begin with "http://" or "https://", THEN THE Dashboard SHALL reject the input and display an inline error message.
7. WHEN the Dashboard loads, THE Dashboard SHALL read all Quick_Links from Local_Storage and render them in the Quick Links panel.

---

### Requirement 10: Light / Dark Mode

**User Story:** As a user, I want to switch between light and dark colour schemes, so that I can reduce eye strain in different lighting conditions.

#### Acceptance Criteria

1. THE Dashboard SHALL provide a toggle control that switches the Theme between "light" and "dark".
2. WHEN the Theme is toggled, THE Dashboard SHALL apply the corresponding CSS class or data attribute to the root element immediately.
3. WHEN the Theme is changed, THE Dashboard SHALL persist the selected Theme to Local_Storage.
4. WHEN the Dashboard loads and Local_Storage contains a stored Theme, THE Dashboard SHALL apply that Theme before rendering content, preventing a flash of the wrong theme.
5. WHEN the Dashboard loads and no Theme is stored, THE Dashboard SHALL default to the user's operating-system preference via the `prefers-color-scheme` media query.

---

### Requirement 11: Single-File Architecture Constraints

**User Story:** As a developer, I want the project to follow a clean single-file-per-type structure, so that the codebase is easy to navigate and maintain.

#### Acceptance Criteria

1. THE Dashboard SHALL load exactly one external CSS file located at `css/style.css`.
2. THE Dashboard SHALL load exactly one external JavaScript file located at `js/app.js`.
3. THE Dashboard SHALL be served as a single `index.html` entry point with no build step required.
4. THE Dashboard SHALL function correctly in Chrome, Firefox, Edge, and Safari without polyfills or transpilation.
