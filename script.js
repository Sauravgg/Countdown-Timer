let timers = []; // store all timer objects

document.getElementById("addTimerBtn").addEventListener("click", function() {
  const dateInput = document.getElementById("date").value;
  const timeInput = document.getElementById("time").value;

  if (!dateInput || !timeInput) {
    alert("Please select both date and time!");
    return;
  }

  const targetDateTime = new Date(`${dateInput}T${timeInput}:00`).getTime();
  const timerId = Date.now(); // unique ID

  const timersContainer = document.getElementById("timersContainer");

  // Create card
  const card = document.createElement("div");
  card.className = "timer-card";
  card.id = `timer-${timerId}`;
  card.innerHTML = `
    <h3>Countdown</h3>
    <div class="timer-display" id="display-${timerId}">
      00 Days 00 Hours 00 Minutes 00 Seconds
    </div>
    <div class="complete-message" id="message-${timerId}"></div>
    <div class="controls">
      <button class="pause" onclick="pauseTimer(${timerId})">Pause</button>
      <button class="resume" onclick="resumeTimer(${timerId})">Resume</button>
      <button class="delete" onclick="deleteTimer(${timerId})">Delete</button>
    </div>
  `;
  timersContainer.appendChild(card);

  // Timer object
  const timerObj = {
    id: timerId,
    targetTime: targetDateTime,
    remaining: targetDateTime - new Date().getTime(),
    interval: null,
    paused: false
  };

  // Start countdown
  startCountdown(timerObj);
  timers.push(timerObj);
});

function startCountdown(timerObj) {
  timerObj.interval = setInterval(function() {
    if (timerObj.paused) return; // skip update if paused

    const now = new Date().getTime();
    timerObj.remaining = timerObj.targetTime - now;

    const display = document.getElementById(`display-${timerObj.id}`);
    const message = document.getElementById(`message-${timerObj.id}`);

    if (timerObj.remaining <= 0) {
      clearInterval(timerObj.interval);
      display.innerHTML = "00 Days 00 Hours 00 Minutes 00 Seconds";
      message.innerHTML = "🎉 Time's up!";
      return;
    }

    const days = Math.floor(timerObj.remaining / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timerObj.remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((timerObj.remaining % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((timerObj.remaining % (1000 * 60)) / 1000);

    display.innerText = 
      `${days.toString().padStart(2, "0")} Days 
       ${hours.toString().padStart(2, "0")} Hours 
       ${minutes.toString().padStart(2, "0")} Minutes 
       ${seconds.toString().padStart(2, "0")} Seconds`;
  }, 1000);
}

// Pause timer
function pauseTimer(id) {
  const timer = timers.find(t => t.id === id);
  if (timer && !timer.paused) {
    timer.paused = true;
  }
}

// Resume timer
function resumeTimer(id) {
  const timer = timers.find(t => t.id === id);
  if (timer && timer.paused) {
    timer.targetTime = new Date().getTime() + timer.remaining;
    timer.paused = false;
  }
}

// Delete timer
function deleteTimer(id) {
  const timerIndex = timers.findIndex(t => t.id === id);
  if (timerIndex > -1) {
    clearInterval(timers[timerIndex].interval);
    document.getElementById(`timer-${id}`).remove();
    timers.splice(timerIndex, 1); // remove from array
  }
}
