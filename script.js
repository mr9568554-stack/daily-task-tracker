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
// ✅ MODAL ELEMENTS (Task history popup)
const taskModal = document.getElementById("taskModal");
const closeModal = document.getElementById("closeModal");
const modalTaskName = document.getElementById("modalTaskName");
const modalDate = document.getElementById("modalDate");
const modalDone = document.getElementById("modalDone");
const modalHistoryList = document.getElementById("modalHistoryList");
const modalGraph = document.getElementById("modalGraph");

let currentModalTask = "";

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
// ✅ Task text click -> open history modal
const taskText = div.querySelector(".taskText");
if (taskText) {
  taskText.style.cursor = "pointer";
  taskText.addEventListener("click", () => {
    openTaskHistory(task);
  });
}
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
function openTaskHistory(task) {
  currentModalTask = task;
  modalTaskName.innerText = "📌 " + task + " History";

  // default date = today
  modalDate.value = today;

  updateModalCheckbox();
  renderModalHistory();

  taskModal.style.display = "block";
}

function updateModalCheckbox() {
  const key = modalDate.value + "_" + currentModalTask;
  modalDone.checked = dailyStatus[key] === true;
}

function renderModalHistory() {
  modalHistoryList.innerHTML = "";

  const days = 30;
  for (let i = 0; i < days; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);

    const key = dateStr + "_" + currentModalTask;
    const done = dailyStatus[key] === true;

    const div = document.createElement("div");
    div.className = "historyItem";
    div.innerHTML = `<span>${dateStr}</span> <b>${done ? "✅ Done" : "❌ Not Done"}</b>`;
    modalHistoryList.appendChild(div);
  }
}

// ✅ close modal
closeModal.addEventListener("click", () => {
  taskModal.style.display = "none";
});

// ✅ change date in modal
modalDate.addEventListener("change", () => {
  updateModalCheckbox();
});

// ✅ tick/untick in modal (update old dates too)
modalDone.addEventListener("change", () => {
  const key = modalDate.value + "_" + currentModalTask;
  dailyStatus[key] = modalDone.checked;
  saveData();
  renderTasks();
  renderHistory();
  renderModalHistory();
});

// close when click outside
window.addEventListener("click", (e) => {
  if (e.target === taskModal) taskModal.style.display = "none";
});
function openTaskHistory(task) {
  currentModalTask = task;
  modalTaskName.innerText = "📌 " + task + " History";
  modalDate.value = today;

  updateModalCheckbox();
  renderModalHistory();

  taskModal.style.display = "block";
}
function openTaskHistory(task) {
  // ✅ safety check
  if (!taskModal) {
    alert("Modal HTML missing in index.html");
    return;
  }

  currentModalTask = task;
  modalTaskName.innerText = "📌 " + task + " History";

  modalDate.value = today;

  updateModalCheckbox();
  renderModalHistory();
  renderModalGraph();

  taskModal.style.display = "block";
}

function updateModalCheckbox() {
  const key = modalDate.value + "_" + currentModalTask;
  modalDone.checked = dailyStatus[key] === true;
}

function renderModalHistory() {
  modalHistoryList.innerHTML = "";

  for (let i = 0; i < 30; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);

    const key = dateStr + "_" + currentModalTask;
    const done = dailyStatus[key] === true;

    const div = document.createElement("div");
    div.className = "historyItem";
    div.innerHTML = `<span>${dateStr}</span><b>${done ? "✅ Done" : "❌ Not Done"}</b>`;
    modalHistoryList.appendChild(div);
  }
}

function renderModalGraph() {
  modalGraph.innerHTML = "";

  // ✅ 7 days mini graph
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);

    const key = dateStr + "_" + currentModalTask;
    const done = dailyStatus[key] === true;

    const div = document.createElement("div");
    div.className = "bar";
    div.innerHTML = `<span>${dateStr}</span><b>${done ? "✅" : "❌"}</b>`;
    modalGraph.appendChild(div);
  }
}

// ✅ close modal
if (closeModal) {
  closeModal.addEventListener("click", () => {
    taskModal.style.display = "none";
  });
}

if (modalDate) {
  modalDate.addEventListener("change", () => {
    updateModalCheckbox();
  });
}

// ✅ update old dates from modal
if (modalDone) {
  modalDone.addEventListener("change", () => {
    const key = modalDate.value + "_" + currentModalTask;
    dailyStatus[key] = modalDone.checked;
    saveData();
    renderTasks();
    renderHistory();
    renderModalHistory();
    renderModalGraph();
  });
}

// ✅ close when click outside
window.addEventListener("click", (e) => {
  if (e.target === taskModal) taskModal.style.display = "none";
});