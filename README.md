# Countdown Timer

A browser-based countdown application built with HTML, CSS, and vanilla JavaScript.

## Features

- Create multiple independent countdowns with optional labels.
- Pause, resume, and delete individual timers.
- Absolute target timestamps prevent drift when a background tab is throttled.
- Restore countdowns after refresh using browser `localStorage`.
- Validate that selected date/time values are in the future.
- Accessible form labels and timer status text.

## Run

Open `index.html` in a modern browser. No build step or third-party dependency is required.

## Data and privacy

Countdowns are stored only in the current browser profile using `localStorage`. They are not synchronized across devices or sent to a server. Clearing site data removes saved countdowns.

## Manual test checklist

1. Create two timers with different target times and verify they update independently.
2. Pause one timer; verify the other continues.
3. Resume the paused timer and verify it continues from its remaining duration.
4. Refresh the page and verify active and paused timers are restored.
5. Delete one timer and verify the other remains.
6. Select a past date/time and verify it is rejected.
