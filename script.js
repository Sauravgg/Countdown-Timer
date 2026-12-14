(() => {
  "use strict";
  const STORAGE_KEY = "countdown-timer:v1";
  const form = document.getElementById("timerForm");
  const dateInput = document.getElementById("date");
  const timeInput = document.getElementById("time");
  const timersContainer = document.getElementById("timersContainer");
  const timers = new Map();

  const localDateValue = (date) => {
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 10);
  };
  dateInput.min = localDateValue(new Date());

  function saveTimers() {
    const snapshot = Array.from(timers.values()).map(({id, title, targetTime, paused, remaining, completed}) =>
      ({id, title, targetTime, paused, remaining, completed}));
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot)); }
    catch (error) { console.warn("Countdowns could not be saved in this browser.", error); }
  }

  function formatDuration(milliseconds) {
    const total = Math.max(0, Math.ceil(milliseconds / 1000));
    const values = [
      [Math.floor(total / 86400), "Days"],
      [Math.floor((total % 86400) / 3600), "Hours"],
      [Math.floor((total % 3600) / 60), "Minutes"],
      [total % 60, "Seconds"]
    ];
    return values.map(([value, label]) => `${String(value).padStart(2, "0")} ${label}`).join("  ");
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function render(timer) {
    const card = element("article", "timer-card");
    card.id = `timer-${timer.id}`;
    const heading = element("h2", "timer-title", timer.title || "Countdown");
    const display = element("p", "timer-display", "");
    display.id = `display-${timer.id}`;
    display.setAttribute("role", "timer");
    const message = element("p", "complete-message", "");
    message.id = `message-${timer.id}`;
    const controls = element("div", "controls");
    [["pause", "Pause"], ["resume", "Resume"], ["delete", "Delete"]].forEach(([action, label]) => {
      const button = element("button", action, label);
      button.type = "button";
      button.dataset.action = action;
      button.dataset.timerId = timer.id;
      controls.appendChild(button);
    });
    card.append(heading, display, message, controls);
    timersContainer.appendChild(card);
    Object.assign(timer, {card, display, message});
    update(timer);
  }

  function update(timer) {
    if (timer.completed) {
      timer.display.textContent = formatDuration(0);
      timer.message.textContent = "🎉 Time's up!";
      timer.card.classList.add("is-complete");
      timer.card.querySelector('[data-action="pause"]').disabled = true;
      timer.card.querySelector('[data-action="resume"]').disabled = true;
      return;
    }
    const remaining = timer.paused ? timer.remaining : timer.targetTime - Date.now();
    if (remaining <= 0) {
      timer.completed = true;
      timer.paused = false;
      timer.remaining = 0;
      update(timer);
      saveTimers();
      return;
    }
    timer.display.textContent = formatDuration(remaining);
    timer.message.textContent = timer.paused ? "Paused" : "";
    timer.card.querySelector('[data-action="pause"]').disabled = timer.paused;
    timer.card.querySelector('[data-action="resume"]').disabled = !timer.paused;
  }

  function tick() { timers.forEach(update); }

  function addTimer(title, targetTime) {
    const id = window.crypto && crypto.randomUUID ? crypto.randomUUID() :
      `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const timer = {id, title: title.trim() || "Countdown", targetTime,
      paused: false, remaining: targetTime - Date.now(), completed: false};
    timers.set(id, timer);
    render(timer);
    saveTimers();
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const target = new Date(`${dateInput.value}T${timeInput.value}`).getTime();
    if (!Number.isFinite(target) || target <= Date.now()) {
      alert("Choose a date and time in the future.");
      return;
    }
    addTimer(document.getElementById("timerTitle").value, target);
    form.reset();
    dateInput.min = localDateValue(new Date());
  });

  timersContainer.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const timer = timers.get(button.dataset.timerId);
    if (!timer) return;
    if (button.dataset.action === "pause" && !timer.paused && !timer.completed) {
      timer.remaining = Math.max(0, timer.targetTime - Date.now());
      timer.paused = true;
      if (timer.remaining === 0) timer.completed = true;
      update(timer);
      saveTimers();
    } else if (button.dataset.action === "resume" && timer.paused && !timer.completed) {
      timer.targetTime = Date.now() + timer.remaining;
      timer.paused = false;
      update(timer);
      saveTimers();
    } else if (button.dataset.action === "delete") {
      timers.delete(timer.id);
      timer.card.remove();
      saveTimers();
    }
  });

  function restore() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (!Array.isArray(saved)) return;
      saved.forEach((item) => {
        if (!item || typeof item.id !== "string") return;
        const targetTime = Number(item.targetTime);
        const remaining = Number(item.remaining);
        if (!Number.isFinite(targetTime) || !Number.isFinite(remaining)) return;
        const timer = {id: item.id, title: typeof item.title === "string" ? item.title : "Countdown",
          targetTime, paused: Boolean(item.paused), remaining: Math.max(0, remaining),
          completed: Boolean(item.completed)};
        if (!timer.paused && !timer.completed && timer.targetTime <= Date.now()) timer.completed = true;
        timers.set(timer.id, timer);
        render(timer);
      });
    } catch (error) { console.warn("Saved countdown data could not be restored.", error); }
  }

  restore();
  tick();
  window.setInterval(tick, 1000);
})();
