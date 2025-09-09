// Görev elemanları
const taskInput = document.getElementById("taskInput");
const categorySelect = document.getElementById("categorySelect");
const prioritySelect = document.getElementById("prioritySelect");
const dateInput = document.getElementById("dateInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const filterBtns = document.querySelectorAll(".filter-btn");
const clearCompleted = document.getElementById("clearCompleted");

let dragSrcEl = null;

// Tema değiştirme
function setTheme(theme) {
  document.body.className = theme + "-theme";
}

// Görev elemanı oluşturma
function createTaskElement(taskText, isCompleted=false, category="personal", priority="low", date="") {
  const li = document.createElement("li");
  li.classList.add(category, "priority-" + priority);
  li.setAttribute("draggable", true);

  const checkbox = document.createElement("span");
  checkbox.classList.add("checkbox");
  checkbox.textContent = isCompleted ? "✅" : "⬜";

  const span = document.createElement("span");
  span.textContent = taskText;
  span.classList.add("task-text");

  const categoryLabel = document.createElement("span");
  categoryLabel.classList.add("category-label");
  categoryLabel.textContent = category.charAt(0).toUpperCase() + category.slice(1);

  const priorityLabel = document.createElement("span");
  priorityLabel.classList.add("priority-label", "priority-" + priority);
  priorityLabel.textContent = priority.charAt(0).toUpperCase() + priority.slice(1);

  const dateLabel = document.createElement("span");
  dateLabel.classList.add("date-label");
  dateLabel.textContent = date ? new Date(date).toLocaleDateString("tr-TR") : "";

  if(isCompleted) li.classList.add("completed");

  checkbox.addEventListener("click", ()=>{
    li.classList.toggle("completed");
    checkbox.textContent = li.classList.contains("completed") ? "✅" : "⬜";
    saveTasks();
  });

  const deleteBtn = document.createElement("button");
  deleteBtn.textContent = "Sil";
  deleteBtn.classList.add("delete-btn");
  deleteBtn.addEventListener("click", ()=>{
    li.style.transition = "all 0.3s";
    li.style.opacity = 0;
    li.style.transform = "translateX(100%)";
    setTimeout(()=>{ li.remove(); saveTasks(); sortByPriorityAndDate(); }, 300);
  });

  li.append(checkbox, span, categoryLabel, priorityLabel, dateLabel, deleteBtn);
  taskList.appendChild(li);
  setTimeout(()=>li.classList.add("show"),10);

  // Drag & drop
  li.addEventListener('dragstart', e=>{ dragSrcEl = li; li.classList.add('dragging'); e.dataTransfer.effectAllowed='move'; });
  li.addEventListener('dragend', ()=>li.classList.remove('dragging'));
  li.addEventListener('dragover', e=>{ e.preventDefault(); e.dataTransfer.dropEffect='move'; });
  li.addEventListener('drop', e=>{
    e.stopPropagation();
    if(dragSrcEl!==li){
      let nodes = Array.from(taskList.children);
      let dragIndex = nodes.indexOf(dragSrcEl);
      let dropIndex = nodes.indexOf(li);
      if(dragIndex<dropIndex) taskList.insertBefore(dragSrcEl, li.nextSibling);
      else taskList.insertBefore(dragSrcEl, li);
      saveTasks();
    }
  });
}

// Görev ekleme
function addTask() {
  const taskText = taskInput.value.trim();
  const dateValue = dateInput.value;
  if(!taskText) return;
  createTaskElement(taskText,false,categorySelect.value,prioritySelect.value,dateValue);
  taskInput.value = "";
  dateInput.value = "";
  saveTasks();
  sortByPriorityAndDate();
}

addBtn.addEventListener("click", addTask);
taskInput.addEventListener("keydown", e=>{ if(e.key==="Enter") addTask(); });

// LocalStorage
function saveTasks(){
  const tasks = [];
  document.querySelectorAll("#taskList li").forEach(li=>{
    const category = Array.from(li.classList).find(c=>["personal","work","school"].includes(c)) || "personal";
    const priority = Array.from(li.classList).find(p=>p.startsWith("priority-"))?.replace("priority-","low") || "low";
    const dateText = li.querySelector(".date-label").textContent;
    tasks.push({ text: li.querySelector(".task-text").textContent, completed: li.classList.contains("completed"), category, priority, date: dateText });
  });
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function loadTasks(){
  const tasks = JSON.parse(localStorage.getItem("tasks") || "[]");
  tasks.forEach(t=>{
    createTaskElement(t.text,t.completed,t.category,t.priority,t.date ? new Date(t.date).toISOString().split('T')[0] : "");
  });
  sortByPriorityAndDate();
}
loadTasks();

// Öncelik + tarih sıralama
function sortByPriorityAndDate(){
  const tasks = Array.from(taskList.children);
  const priorityMap = { high: 3, medium: 2, low: 1 };
  tasks.sort((a,b)=>{
    const priA = Array.from(a.classList).find(c=>c.startsWith("priority-"))?.replace("priority-","low") || "low";
    const priB = Array.from(b.classList).find(c=>c.startsWith("priority-"))?.replace("priority-","low") || "low";
    const priorityDiff = priorityMap[priB] - priorityMap[priA];
    if(priorityDiff!==0) return priorityDiff;

    const dateA = a.querySelector(".date-label").textContent ? new Date(a.querySelector(".date-label").textContent) : new Date(8640000000000000);
    const dateB = b.querySelector(".date-label").textContent ? new Date(b.querySelector(".date-label").textContent) : new Date(8640000000000000);
    return dateA - dateB;
  });
  tasks.forEach(t=> taskList.appendChild(t));
}

// Filtreleme
filterBtns.forEach(btn=>{
  btn.addEventListener("click", ()=>{
    filterBtns.forEach(b=>b.classList.remove("active"));
    btn.classList.add("active");
    filterTasks(btn.dataset.filter);
  });
});

function filterTasks(filter){
  document.querySelectorAll("#taskList li").forEach(li=>{
    li.style.display="flex";
    if(filter==="active" && li.classList.contains("completed")) li.style.display="none";
    if(filter==="completed" && !li.classList.contains("completed")) li.style.display="none";
    if(filter==="personal" && !li.classList.contains("personal")) li.style.display="none";
    if(filter==="work" && !li.classList.contains("work")) li.style.display="none";
    if(filter==="school" && !li.classList.contains("school")) li.style.display="none";
  });
}

// Tamamlananları sil
clearCompleted.addEventListener("click", ()=>{
  document.querySelectorAll("#taskList li.completed").forEach(li=> li.remove());
  saveTasks();
  sortByPriorityAndDate();
});

