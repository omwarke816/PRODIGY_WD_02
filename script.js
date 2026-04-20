const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");
const millisecondsEl = document.getElementById("milliseconds");
const startPauseBtn = document.getElementById("startPauseBtn");
const lapBtn = document.getElementById("lapBtn");
const resetBtn = document.getElementById("resetBtn");
const lapsList = document.getElementById("lapsList");
const lapCount = document.getElementById("lapCount");
const emptyState = document.getElementById("emptyState");

let startTime = 0;
let elapsedTime = 0;
let animationFrameId = null;
let isRunning = false;
let lapNumber = 0;

function formatTime(timeInMs) {
  const minutes = Math.floor(timeInMs / 60000);
  const seconds = Math.floor((timeInMs % 60000) / 1000);
  const milliseconds = Math.floor(timeInMs % 1000);

  return {
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
    milliseconds: String(milliseconds).padStart(3, "0"),
  };
}

function updateDisplay(timeInMs) {
  const formattedTime = formatTime(timeInMs);
  minutesEl.textContent = formattedTime.minutes;
  secondsEl.textContent = formattedTime.seconds;
  millisecondsEl.textContent = formattedTime.milliseconds;
}

function updateLapState() {
  const totalLaps = lapsList.children.length;
  lapCount.textContent = `${totalLaps} lap${totalLaps === 1 ? "" : "s"}`;
  emptyState.hidden = totalLaps > 0;
}

function tick() {
  if (!isRunning) {
    return;
  }

  // The timer is calculated from real timestamps so it stays accurate even if
  // the browser does not call this function at perfectly regular intervals.
  elapsedTime = performance.now() - startTime;
  updateDisplay(elapsedTime);
  animationFrameId = requestAnimationFrame(tick);
}

function startTimer() {
  startTime = performance.now() - elapsedTime;
  isRunning = true;
  startPauseBtn.textContent = "Pause";
  lapBtn.disabled = false;
  tick();
}

function pauseTimer() {
  isRunning = false;
  startPauseBtn.textContent = "Start";

  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
}

function resetTimer() {
  pauseTimer();
  elapsedTime = 0;
  lapNumber = 0;
  lapsList.innerHTML = "";
  updateDisplay(elapsedTime);
  updateLapState();
  lapBtn.disabled = true;
}

function recordLap() {
  if (!isRunning) {
    return;
  }

  lapNumber += 1;
  const lapItem = document.createElement("li");
  const lapLabel = document.createElement("span");
  const lapTime = document.createElement("span");

  lapItem.className = "lap-item";
  lapLabel.className = "lap-label";
  lapTime.className = "lap-time";

  lapLabel.textContent = `Lap ${lapNumber}`;

  // Each lap stores a snapshot of the total elapsed stopwatch time at the
  // moment the user pressed the lap button.
  const formattedLapTime = formatTime(elapsedTime);
  lapTime.textContent = `${formattedLapTime.minutes}:${formattedLapTime.seconds}.${formattedLapTime.milliseconds}`;

  lapItem.append(lapLabel, lapTime);
  lapsList.prepend(lapItem);
  updateLapState();
}

startPauseBtn.addEventListener("click", () => {
  if (isRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
});

lapBtn.addEventListener("click", recordLap);
resetBtn.addEventListener("click", resetTimer);

updateDisplay(0);
updateLapState();
