const LS_KEY = "expense_tracker_items_v1";
const form = document.getElementById("expense-form");
const nameInput = document.getElementById("name-input");
const amountInput = document.getElementById("amount-input");
const addBtn = document.getElementById("add-btn");
const clearAllBtn = document.getElementById("clear-all-btn");
const expenseBody = document.getElementById("expense-body");
const totalAmountEl = document.getElementById("total-amount");

let expenses = [];        
let editId = null;        

function loadExpenses() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) expenses = parsed;
  } catch (e) {
    console.error("Failed to load expenses:", e);
    expenses = [];
  }
}

function saveExpenses() {
  localStorage.setItem(LS_KEY, JSON.stringify(expenses));
}

function renderExpenses() {
  expenseBody.innerHTML = "";

  if (expenses.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 3;
    td.style.textAlign = "center";
    td.style.padding = "20px";
    td.textContent = "No expenses yet.";
    tr.appendChild(td);
    expenseBody.appendChild(tr);
  } else {
    for (const item of expenses) {
      const tr = document.createElement("tr");

      const nameTd = document.createElement("td");
      nameTd.textContent = item.name;
      tr.appendChild(nameTd);

      const amountTd = document.createElement("td");
      amountTd.textContent = formatAmountDisplay(item.amount);
      tr.appendChild(amountTd);

      const actionsTd = document.createElement("td");
      actionsTd.style.textAlign = "center";
      const editBtn = document.createElement("button");
      editBtn.className = "small-btn";
      editBtn.type = "button";
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", () => startEdit(item.id));
      actionsTd.appendChild(editBtn);

      const delBtn = document.createElement("button");
      delBtn.className = "small-btn";
      delBtn.type = "button";
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", () => deleteExpense(item.id));
      actionsTd.appendChild(delBtn);

      tr.appendChild(actionsTd);
      expenseBody.appendChild(tr);
    }
  }

  updateTotal();
}
function formatAmountDisplay(value) {
  
  const n = Number(value);
  if (!isFinite(n)) return "0";
  if (Number.isInteger(n)) return String(n);
  
  return parseFloat(n.toFixed(2)).toString();
}
function updateTotal() {
  
  let total = 0;
  for (const item of expenses) {
    const v = Number(item.amount);
    if (isFinite(v)) total += v;
  }
 totalAmountEl.textContent = Number.isInteger(total) ? String(total) : parseFloat(total.toFixed(2)).toString();
}
function addExpense(name, amount) {
  const id = cryptoRandomId();
  expenses.push({ id, name, amount });
  saveExpenses();
  renderExpenses();
}
function startEdit(id) {
  const item = expenses.find(it => it.id === id);
  if (!item) return;
  nameInput.value = item.name;
  amountInput.value = item.amount;
  editId = id;
  addBtn.textContent = "Save";
  nameInput.focus();
}
function saveEdit(id, name, amount) {
  const idx = expenses.findIndex(it => it.id === id);
  if (idx === -1) return;
  expenses[idx].name = name;
  expenses[idx].amount = amount;
  saveExpenses();
  renderExpenses();
}
function deleteExpense(id) {
  const confirmed = confirm("Remove this expense?");
  if (!confirmed) return;
  expenses = expenses.filter(it => it.id !== id);
  saveExpenses();
 
  if (editId === id) cancelEditMode();
  renderExpenses();
}
function clearAll() {
  const confirmed = confirm("Remove ALL expenses? This cannot be undone.");
  if (!confirmed) return;
  expenses = [];
  saveExpenses();
  cancelEditMode();
  renderExpenses();
}
function cancelEditMode() {
  editId = null;
  addBtn.textContent = "Add Expense";
  form.reset();
}
function cryptoRandomId() {
 
  const arr = new Uint8Array(4);
  window.crypto.getRandomValues(arr);
  return Array.from(arr).map(b => b.toString(16).padStart(2, "0")).join("");
}
function validateInputs() {
  const name = nameInput.value.trim();
  const amountRaw = amountInput.value.trim();

  if (!name) return { ok: false, message: "Enter a name for the expense." };

  if (amountRaw === "") return { ok: false, message: "Enter an amount." };


  const amount = Number(amountRaw);
  if (!isFinite(amount) || amount < 0) return { ok: false, message: "Amount must be a non-negative number." };

  return { ok: true, name, amount };
}
form.addEventListener("submit", (ev) => {
  ev.preventDefault();
  const v = validateInputs();
  if (!v.ok) {
    alert(v.message);
    return;
  }

  if (editId) {
    saveEdit(editId, v.name, v.amount);
    cancelEditMode();
  } else {
    addExpense(v.name, v.amount);
    form.reset();
    nameInput.focus();
  }
});
clearAllBtn.addEventListener("click", () => clearAll());
function init() {
  loadExpenses();
  renderExpenses();
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && editId) {
      cancelEditMode();
    }
  });
}

init();