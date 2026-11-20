const STORAGE_KEY = "pulsehabito_datos_v1";

const DEFAULT_STATE = {
    points: 0,
    habits: [
        { id: 1, title: "Beber agua al despertar", type: "positivo", count: 0 },
        { id: 2, title: "Revisar el celular antes de dormir", type: "evitar", count: 0 }
    ]
};

let state = loadState();
let currentFilter = "todos";
let searchQuery = "";

const habitForm = document.getElementById("habit-form");
const habitInput = document.getElementById("habit-input");
const habitType = document.getElementById("habit-type");
const habitList = document.getElementById("habit-list");
const searchInput = document.getElementById("search-input");
const filterButtons = document.querySelectorAll(".filter-btn");
const tabButtons = document.querySelectorAll(".tab-btn");
const views = document.querySelectorAll(".view");

const statTotal = document.getElementById("stat-total");
const statDone = document.getElementById("stat-done");
const statPoints = document.getElementById("stat-points");

const btnDemo = document.getElementById("btn-demo");
const btnReset = document.getElementById("btn-reset");

function loadState() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved ? JSON.parse(saved) : structuredClone(DEFAULT_STATE);
    } catch {
        return structuredClone(DEFAULT_STATE);
    }
}

function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function renderHabits() {
    const filtered = state.habits.filter((habit) => {
        const matchesType = currentFilter === "todos" || habit.type === currentFilter;
        const matchesText = habit.title.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesType && matchesText;
    });

    habitList.innerHTML = "";

    if (filtered.length === 0) {
        habitList.innerHTML = '<li class="hint">No hay hábitos que coincidan con tu filtro.</li>';
        renderStats();
        return;
    }

    filtered.forEach((habit) => {
        const li = document.createElement("li");
        li.className = "habit-item";

        const badgeClass = habit.type === "positivo" ? "badge-positivo" : "badge-evitar";
        const badgeText = habit.type === "positivo" ? "Sumar +10" : "Evitar -5";

        li.innerHTML = `
      <div class="habit-info">
        <span class="badge ${badgeClass}">${badgeText}</span>
        <span><strong>${escapeHtml(habit.title)}</strong> (Veces: ${habit.count})</span>
      </div>
      <div class="habit-actions">
        <button type="button" data-action="mark" data-id="${habit.id}">Registrar</button>
        <button type="button" class="btn-danger" data-action="delete" data-id="${habit.id}">✕</button>
      </div>
    `;

        habitList.appendChild(li);
    });

    renderStats();
}

function renderStats() {
    const totalHabits = state.habits.length;
    const totalMarks = state.habits.reduce((acc, h) => acc + h.count, 0);

    statTotal.textContent = totalHabits;
    statDone.textContent = totalMarks;
    statPoints.textContent = state.points;
}

function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

habitForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = habitInput.value.trim();
    if (!title) return;

    state.habits.unshift({
        id: Date.now(),
        title,
        type: habitType.value,
        count: 0
    });

    habitInput.value = "";
    saveState();
    renderHabits();
});

habitList.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;

    const id = Number(btn.dataset.id);
    const action = btn.dataset.action;
    const habit = state.habits.find((h) => h.id === id);
    if (!habit) return;

    if (action === "mark") {
        habit.count += 1;
        state.points += habit.type === "positivo" ? 10 : -5;
    } else if (action === "delete") {
        state.habits = state.habits.filter((h) => h.id !== id);
    }

    saveState();
    renderHabits();
});

searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderHabits();
});

filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        filterButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        currentFilter = btn.dataset.filter;
        renderHabits();
    });
});

tabButtons.forEach((tab) => {
    tab.addEventListener("click", () => {
        const targetView = tab.dataset.view;
        tabButtons.forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");

        views.forEach((v) => {
            v.classList.toggle("active", v.id === `view-${targetView}`);
        });
    });
});

btnDemo.addEventListener("click", () => {
    state = {
        points: 20,
        habits: [
            { id: 101, title: "Leer 15 páginas", type: "positivo", count: 2 },
            { id: 102, title: "Caminar 25 minutos", type: "positivo", count: 1 },
            { id: 103, title: "Pedir comida rápida entre semana", type: "evitar", count: 1 }
        ]
    };
    saveState();
    renderHabits();
});

btnReset.addEventListener("click", () => {
    state = { points: 0, habits: [] };
    saveState();
    renderHabits();
});

renderHabits();