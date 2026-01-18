// ✅ LOGIN CHECK
let loggedUser = localStorage.getItem("loggedInUser");
if (!loggedUser) {
  window.location.href = "login.html";
}
const today = new Date().toISOString().slice(0, 10);
const LAST_DATE_KEY = loggedUser + "_lastDate";
const lastDate = localStorage.getItem(LAST_DATE_KEY);

if (lastDate !== today) {
  // New day started
  localStorage.setItem(LAST_DATE_KEY, today);
}
// ✅ Logout button
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("loggedInUser");
    window.location.href = "login.html";
  });
}

// ✅ User wise keys
const TASK_KEY = loggedUser + "_tasks";
const STATUS_KEY = loggedUser + "_dailyStatus";
const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const todayDate = document.getElementById("todayDate");

const historyDate = document.getElementById("historyDate");
const historyList = document.getElementById("historyList");

// Load from localStorage
let tasks = JSON.parse(localStorage.getItem(TASK_KEY)) || [];
let dailyStatus = JSON.parse(localStorage.getItem(STATUS_KEY)) || {};
function saveData() {
  localStorage.setItem(TASK_KEY, JSON.stringify(tasks));
  localStorage.setItem(STATUS_KEY, JSON.stringify(dailyStatus));
}
const defaultTasks = ["Study", "Exercise", "Water", "Meditation"];

if (tasks.length === 0) {
  tasks = defaultTasks;
  saveData();
}
// ✅ Render Task List (Today)
function renderTasks() {
  taskList.innerHTML = "";

  tasks.forEach((task, index) => {
    const key = today + "_" + task;
    const checked = dailyStatus[key] === true;

    const div = document.createElement("div");
    div.className = "task";

    div.innerHTML = `
      <div class="left">
        <input type="checkbox" ${checked ? "checked" : ""} />
        <span class="taskText">${task}</span>
      </div>

      <div>
        <button class="editBtn">✏️</button>
        <button class="deleteBtn">❌</button>
      </div>
    `;

    // ✅ checkbox toggle
    div.querySelector("input").addEventListener("change", () => {
      dailyStatus[key] = !dailyStatus[key];
      saveData();
    });

    // ✅ delete task
    div.querySelector(".deleteBtn").addEventListener("click", () => {
      const oldTask = tasks[index];

      // remove all dates status of that task
      Object.keys(dailyStatus).forEach((k) => {
        if (k.endsWith("_" + oldTask)) delete dailyStatus[k];
      });

      tasks.splice(index, 1);
      saveData();
      renderTasks();
      renderHistory(); 
    });

    // ✅ edit task
    div.querySelector(".editBtn").addEventListener("click", () => {
      const oldTask = tasks[index];
      const newTask = prompt("Edit task name:", oldTask);

      if (newTask && newTask.trim() !== "") {
        tasks[index] = newTask.trim();

        // update all old keys in dailyStatus
        Object.keys(dailyStatus).forEach((k) => {
          if (k.endsWith("_" + oldTask)) {
            const datePart = k.split("_")[0];
            const newKey = datePart + "_" + newTask.trim();
            dailyStatus[newKey] = dailyStatus[k];
            delete dailyStatus[k];
          }
        });

        saveData();
        renderTasks();
        renderHistory();
      }
    });

    taskList.appendChild(div);
  });
}

// ✅ Add task
addBtn.addEventListener("click", () => {
  const task = taskInput.value.trim();
  if (task === "") return alert("Please enter a task!");

  tasks.push(task);
  taskInput.value = "";
  saveData();
  renderTasks();
});

// ✅ HISTORY SECTION FUNCTION
function renderHistory() {
  historyList.innerHTML = "";

  const selectedDate = historyDate.value;
  if (!selectedDate) return;

  let found = false;

  tasks.forEach((task) => {
    const key = selectedDate + "_" + task;
    if (dailyStatus[key] === true) {
      found = true;
      const div = document.createElement("div");
      div.className = "historyTask";
      div.innerText = "✅ " + task;
      historyList.appendChild(div);
    }
  });

  if (!found) {
    historyList.innerHTML = `<p style="margin-top:10px;color:gray;">No completed task on this date.</p>`;
  }
}

// ✅ History date change
historyDate.addEventListener("change", renderHistory);

// set default history date = today
historyDate.value = today;

renderTasks();
renderHistory();