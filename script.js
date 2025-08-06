let focusTime = 25 * 60;
let breakTime = 5 * 60;
let currentTime = focusTime;
let isFocus = true;
let interval;
let isRunning = false;

const timerDisplay = document.getElementById("timer");
const modeLabel = document.getElementById("mode-label");
const focusInput = document.getElementById("focusInput");
const breakInput = document.getElementById("breakInput");
const usernameInput = document.getElementById("username");
const progressCircle = document.querySelector(".progress");

const radius = 80;
const circumference = 2 * Math.PI * radius;
progressCircle.style.strokeDasharray = circumference;

function updateTimerDisplay() {
  const min = Math.floor(currentTime / 60);
  const sec = currentTime % 60;
  timerDisplay.textContent = `${min.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  updateProgress();
}

function updateProgress() {
  const total = isFocus ? focusTime : breakTime;
  const offset = circumference - (currentTime / total) * circumference;
  progressCircle.style.strokeDashoffset = offset;
}

function confettiBurst() {
  const duration = 2000;
  const end = Date.now() + duration;
  const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 1000 };

  const interval = setInterval(() => {
    const timeLeft = end - Date.now();
    if (timeLeft <= 0) {
      return clearInterval(interval);
    }

    const particleCount = 50 * (timeLeft / duration);
    confetti({ ...defaults, particleCount, origin: { x: 0.1 + Math.random() * 0.3, y: Math.random() - 0.2 } });
    confetti({ ...defaults, particleCount, origin: { x: 0.7 + Math.random() * 0.2, y: Math.random() - 0.2 } });
  }, 200);
}

function startTimer() {
  if (isRunning) return;

  focusTime = parseInt(focusInput.value) * 60;
  breakTime = parseInt(breakInput.value) * 60;

  if (isFocus && currentTime > focusTime) currentTime = focusTime;

  isRunning = true;
  interval = setInterval(() => {
    currentTime--;
    updateTimerDisplay();

    if (currentTime <= 0) {
      confettiBurst();
      if (!isFocus) saveSession();

      isFocus = !isFocus;
      currentTime = isFocus ? focusTime : breakTime;
      modeLabel.textContent = isFocus ? "🍓 Focus Time" : "🍵 Break Time";
    }
  }, 1000);
}

function pauseTimer() {
  clearInterval(interval);
  isRunning = false;
}

function resetTimer() {
  clearInterval(interval);
  isRunning = false;
  focusTime = parseInt(focusInput.value) * 60;
  breakTime = parseInt(breakInput.value) * 60;
  currentTime = focusTime;
  isFocus = true;
  modeLabel.textContent = "🍓 Focus Time";
  updateTimerDisplay();
}

function saveSession() {
  const name = usernameInput.value || "Anonymous";
  db.collection("sessions").add({
    name,
    timestamp: new Date(),
    focusMinutes: parseInt(focusInput.value)
  });
}

// Dark Mode
const themeToggle = document.getElementById("themeToggle");
if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
  themeToggle.checked = true;
}
themeToggle.addEventListener("change", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("theme", document.body.classList.contains("dark") ? "dark" : "light");
});

// Load community data
function loadCommunityData() {
  db.collection("sessions")
    .orderBy("timestamp", "desc")
    .limit(10)
    .onSnapshot(snapshot => {
      const list = document.getElementById("communityList");
      list.innerHTML = "";
      snapshot.forEach(doc => {
        const data = doc.data();
        const li = document.createElement("li");
        li.textContent = `${data.name} focused for ${data.focusMinutes} minutes`;
        list.appendChild(li);
      });
    });
}

updateTimerDisplay();
loadCommunityData();
