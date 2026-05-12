/* ======================================================
   INVENTORY.JS – CATEGORY + ITEM FILTERS
   MULTI-ROW EDIT MODAL (M3) + INLINE LOW-STOCK COLUMN
   ====================================================== */

document.addEventListener("DOMContentLoaded", () => {
  setupSearch();
  setupStatusFilter();
  setupCategoryFilter();
  setupItemFilter();
  setupSelection();
  setupEditModalButtons();
  setupTopButtons();
  setupStockButtons();
  setupAddDeleteRow();
  initializeStatusOnLoad();
});

/* ===============================
   CATEGORY → ITEM LIST MAP
   =============================== */
const CATEGORY_MAP = {
  PCS: [
    "Door signage","Electric fan","Extension cord","Light bulb",
    "Pillow","Remote control","Soap dish","Trash bin",
    "Wall clock","Wall sticker small piece"
  ],
  SET: [
    "Curtain set","Pillowcase set","Towel set"
  ],
  PAIR: ["Room slippers"],
  BOX: [
    "Light bulbs","Tissue box","Trash bags"
  ],
  PK: [
    "Air freshener refill pack","Face towel pack",
    "Toilet tissue pack","Trash bag pack"
  ],
  CTN: [
    "Shampoo small bottles","Soap bars",
    "Tissue rolls","Toothbrush","Toothbrush sets"
  ],
  ROLL: ["Wallpaper roll","Wall sticker roll"],
  M: ["Wall sticker continuous roll"],
  L: [
    "Disinfectant","Fabric conditioner",
    "Glass cleaner","Liquid detergent"
  ],
  ML: [
    "Alcohol bottles","Liquid hand soap refill","Room spray"
  ]
};

let currentStatusFilter = "all";
let currentCategory = "all";
let currentItem = "all";

/* Helper: infer category from product name */
function inferCategoryFromName(name) {
  const lower = name.trim().toLowerCase();
  for (const [cat, items] of Object.entries(CATEGORY_MAP)) {
    if (items.some(i => i.toLowerCase() === lower)) {
      return cat;
    }
  }
  return "PCS"; // default
}

/* ======================================================
   SEARCH BAR
   ====================================================== */
function setupSearch() {
  const input = document.getElementById("inventorySearch");
  if (!input) return;
  input.addEventListener("input", applyFilters);
}

/* ======================================================
   STATUS SORT DROPDOWN
   ====================================================== */
function setupStatusFilter() {
  const select = document.getElementById("statusSortSelect");
  if (!select) return;

  select.addEventListener("change", () => {
    currentStatusFilter = select.value;
    applyFilters();
  });
}

/* ======================================================
   CATEGORY DROPDOWN
   ====================================================== */
function setupCategoryFilter() {
  const categorySelect = document.getElementById("categorySelect");
  const itemSelect = document.getElementById("itemSelect");
  if (!categorySelect || !itemSelect) return;

  categorySelect.addEventListener("change", () => {
    currentCategory = categorySelect.value;

    // reset item dropdown
    itemSelect.innerHTML = "";
    itemSelect.disabled = false;

    if (currentCategory === "all") {
      itemSelect.disabled = true;
      itemSelect.innerHTML = "<option value='all'>Select Category First</option>";
      currentItem = "all";
      applyFilters();
      return;
    }

    // First option: "All <CAT> Items"
    const optAll = document.createElement("option");
    optAll.value = "all";
    optAll.textContent = `All ${currentCategory} Items`;
    itemSelect.appendChild(optAll);

    CATEGORY_MAP[currentCategory].forEach(item => {
      const opt = document.createElement("option");
      opt.value = item.toLowerCase();
      opt.textContent = item;
      itemSelect.appendChild(opt);
    });

    currentItem = "all";
    applyFilters();
  });
}

/* ======================================================
   ITEM DROPDOWN
   ====================================================== */
function setupItemFilter() {
  const itemSelect = document.getElementById("itemSelect");
  if (!itemSelect) return;

  itemSelect.addEventListener("change", () => {
    currentItem = itemSelect.value;
    applyFilters();
  });
}

/* ======================================================
   SELECT ROWS / SELECT ALL
   ====================================================== */
function setupSelection() {
  const selectAll = document.getElementById("selectAll");
  const tbody = document.getElementById("inventoryTableBody");
  if (!selectAll || !tbody) return;

  selectAll.addEventListener("change", () => {
    tbody.querySelectorAll(".row-check").forEach(cb => {
      cb.checked = selectAll.checked;
    });
  });

  tbody.addEventListener("change", e => {
    if (!e.target.classList.contains("row-check")) return;
    const checkboxes = [...tbody.querySelectorAll(".row-check")];
    selectAll.checked = checkboxes.length > 0 && checkboxes.every(cb => cb.checked);
  });
}

/* ======================================================
   MULTI-ROW EDIT MODAL (M3)
   ====================================================== */
function setupEditModalButtons() {
  const editBtn   = document.getElementById("editBtn");
  const modal     = document.getElementById("editModal");
  const modalClose = document.getElementById("modalClose");
  const modalCancel = document.getElementById("modalCancelBtn");
  const modalSave = document.getElementById("modalSaveBtn");
  const card = document.getElementById("inventoryCard");

  if (!editBtn || !modal || !card) return;

  editBtn.addEventListener("click", () => {
    const selectedRows = [...document.querySelectorAll(".row-check:checked")];

    if (selectedRows.length === 0) {
      alert("Select at least one row to edit.");
      return;
    }

    card.classList.add("edit-mode");       // show low stock column
    openEditModal(selectedRows);
  });

  function closeAll() {
    closeModal();
    card.classList.remove("edit-mode");
  }

  modalClose.addEventListener("click", closeAll);
  modalCancel.addEventListener("click", closeAll);

  modalSave.addEventListener("click", () => {
    saveModalChanges();
    card.classList.remove("edit-mode");
  });
}

/* Top Save / Cancel buttons just control modal + edit mode */
function setupTopButtons() {
  const saveBtn   = document.getElementById("saveBtn");
  const cancelBtn = document.getElementById("cancelBtn");
  const card      = document.getElementById("inventoryCard");
  const modal     = document.getElementById("editModal");

  if (!saveBtn || !cancelBtn || !card || !modal) return;

  function isModalOpen() {
    return modal.style.display === "flex";
  }

  saveBtn.addEventListener("click", () => {
    if (isModalOpen()) {
      saveModalChanges();
      card.classList.remove("edit-mode");
    }
  });

  cancelBtn.addEventListener("click", () => {
    closeModal();
    card.classList.remove("edit-mode");
  });
}

function openEditModal(rows) {
  const modal = document.getElementById("editModal");
  const modalForm = document.getElementById("modalForm");
  if (!modal || !modalForm) return;

  modalForm.innerHTML = "";

  rows.forEach((row, index) => {
    const key  = row.querySelector(".key-text").textContent.trim();
    const name = row.querySelector(".name-text").textContent.trim();
    const low  = row.querySelector(".low-input")?.value || "10";

    const block = document.createElement("div");
    block.className = "modal-row-block";
    block.innerHTML = `
      <h4>Item ${index + 1}</h4>
      <input type="text" class="modal-key" data-id="${row.dataset.id}" value="${key}" placeholder="Key">
      <input type="text" class="modal-name" value="${name}" placeholder="Product Name">
      <input type="number" class="modal-low" min="1" value="${low}" placeholder="Low Stock Threshold">
    `;
    modalForm.appendChild(block);
  });

  modal.style.display = "flex";
}

function saveModalChanges() {
  const modal = document.getElementById("editModal");
  const blocks = document.querySelectorAll(".modal-row-block");
  if (!modal || blocks.length === 0) return;

  blocks.forEach(block => {
    const id      = block.querySelector(".modal-key").dataset.id;
    const keyVal  = block.querySelector(".modal-key").value.trim();
    const nameVal = block.querySelector(".modal-name").value.trim();
    const lowVal  = block.querySelector(".modal-low").value;

    const row = document.querySelector(`tr[data-id="${id}"]`);
    if (!row) return;

    row.querySelector(".key-text").textContent  = keyVal || "000";
    row.querySelector(".name-text").textContent = nameVal || "New Item";
    const lowInput = row.querySelector(".low-input");
    if (lowInput) lowInput.value = lowVal || "10";

    // update category based on name so filters work
    row.dataset.category = inferCategoryFromName(nameVal);

    updateStatus(row);
  });

  closeModal();
  applyFilters();
}

function closeModal() {
  const modal = document.getElementById("editModal");
  if (modal) modal.style.display = "none";
}

/* ======================================================
   STOCK BUTTONS (+ / −)
   ====================================================== */
function setupStockButtons() {
  const tbody = document.getElementById("inventoryTableBody");
  if (!tbody) return;

  tbody.addEventListener("click", e => {
    const btn = e.target.closest("button.small-btn");
    if (!btn) return;

    const row = btn.closest("tr");
    const qtyEl = row.querySelector(".qty-text");
    let qty = parseInt(qtyEl.textContent, 10);

    const amountInput = row.querySelector(".stock-input");
    let amount = parseInt(amountInput.value, 10) || 1;
    if (amount < 1) amount = 1;

    if (btn.dataset.action === "add") qty += amount;
    if (btn.dataset.action === "subtract") qty = Math.max(0, qty - amount);

    qtyEl.textContent = qty;
    updateStatus(row);
    applyFilters();
  });
}

/* ======================================================
   ADD / DELETE ROWS
   ====================================================== */
function setupAddDeleteRow() {
  const addBtn = document.getElementById("addRowBtn");
  const delBtn = document.getElementById("deleteRowBtn");
  const tbody  = document.getElementById("inventoryTableBody");

  if (!addBtn || !delBtn || !tbody) return;

  addBtn.addEventListener("click", () => {
    const newId = Date.now().toString();

    // default category based on current filter if not "all"
    const category = currentCategory === "all" ? "PCS" : currentCategory;

    const row = document.createElement("tr");
    row.dataset.id = newId;
    row.dataset.category = category;

    row.innerHTML = `
      <td><input type="checkbox" class="row-check"></td>
      <td class="key-cell"><span class="key-text">000</span></td>
      <td class="name-cell"><span class="name-text">New Item</span></td>
      <td><span class="qty-text">0</span></td>
      <td class="stock-controls">
        <input type="number" class="stock-input edit-only" min="1" value="1">
        <button class="small-btn" data-action="add">+</button>
        <button class="small-btn" data-action="subtract">−</button>
      </td>
      <td class="low-setting-cell edit-only">
        <input type="number" class="low-input" min="1" value="10">
      </td>
      <td class="status-cell">Out of Stock</td>
    `;

    tbody.appendChild(row);
    updateStatus(row);
    applyFilters();
  });

  delBtn.addEventListener("click", () => {
    document.querySelectorAll(".row-check:checked").forEach(cb => {
      cb.closest("tr").remove();
    });
    applyFilters();
  });
}

/* Set status + category on any rows that already exist in HTML */
function initializeStatusOnLoad() {
  document.querySelectorAll("#inventoryTableBody tr").forEach(row => {
    const nameText = row.querySelector(".name-text");
    if (nameText && !row.dataset.category) {
      row.dataset.category = inferCategoryFromName(nameText.textContent);
    }
    updateStatus(row);
  });
}

/* ======================================================
   STATUS UPDATE LOGIC (GREEN / YELLOW / RED)
   ====================================================== */
function updateStatus(row) {
  const qtyText = row.querySelector(".qty-text");
  const statusCell = row.querySelector(".status-cell");
  if (!qtyText || !statusCell) return;

  const qty = parseInt(qtyText.textContent, 10) || 0;
  const lowInput = row.querySelector(".low-input");
  const low = parseInt(lowInput?.value || "10", 10);

  statusCell.classList.remove("status-full", "status-low", "status-out");

  if (qty === 0) {
    statusCell.textContent = "Out of Stock";
    statusCell.classList.add("status-out");
    row.dataset.status = "out";
  } else if (qty <= low) {
    statusCell.textContent = "Low Stock";
    statusCell.classList.add("status-low");
    row.dataset.status = "low";
  } else {
    statusCell.textContent = "Full Stock";
    statusCell.classList.add("status-full");
    row.dataset.status = "full";
  }
}

/* ======================================================
   APPLY ALL FILTERS (search + category + item + status)
   ====================================================== */
function applyFilters() {
  const tbody = document.getElementById("inventoryTableBody");
  if (!tbody) return;

  const term = (document.getElementById("inventorySearch")?.value || "")
    .toLowerCase();

  const rows = tbody.querySelectorAll("tr");

  rows.forEach(row => {
    let visible = true;

    const keyText  = row.querySelector(".key-text")?.textContent.toLowerCase() || "";
    const nameText = row.querySelector(".name-text")?.textContent.toLowerCase() || "";
    const rowCategory = row.dataset.category || "PCS";
    const rowStatus   = row.dataset.status || "out";

    /* SEARCH FILTER */
    if (term && !keyText.includes(term) && !nameText.includes(term)) {
      visible = false;
    }

    /* CATEGORY FILTER */
    if (currentCategory !== "all" && rowCategory !== currentCategory) {
      visible = false;
    }

    /* ITEM FILTER */
    if (currentItem !== "all" && nameText !== currentItem.toLowerCase()) {
      visible = false;
    }

    /* STATUS FILTER */
    if (currentStatusFilter !== "all" && rowStatus !== currentStatusFilter) {
      visible = false;
    }

    row.style.display = visible ? "" : "none";
  });
}


/* ======================================================
   INLINE EDIT MODE: KEY, PRODUCT NAME, LOW STOCK
   ====================================================== */
document.addEventListener("DOMContentLoaded", () => {
  const editBtn = document.getElementById("editBtn");
  const saveBtn = document.getElementById("saveBtn");
  const cancelBtn = document.getElementById("cancelBtn");
  const card = document.getElementById("inventoryCard");
  const tbody = document.getElementById("inventoryTableBody");

  if (!editBtn || !saveBtn || !cancelBtn || !card) return;

  // Initially hide Save/Cancel
  saveBtn.style.display = "none";
  cancelBtn.style.display = "none";

  editBtn.addEventListener("click", () => {
    card.classList.add("edit-mode");

    editBtn.style.display = "none";
    saveBtn.style.display = "inline-block";
    cancelBtn.style.display = "inline-block";

    // Enable editing for key & product
    tbody.querySelectorAll("tr").forEach(row => {
      if (row.querySelector(".row-check:checked")) {
        enableInlineEditing(row);
      }
    });
  });

  cancelBtn.addEventListener("click", () => {
    card.classList.remove("edit-mode");
    editBtn.style.display = "inline-block";
    saveBtn.style.display = "none";
    cancelBtn.style.display = "none";
    disableInlineEditing(tbody);
  });

  saveBtn.addEventListener("click", () => {
    tbody.querySelectorAll("tr").forEach(row => {
      if (row.classList.contains("editing-row")) {
        saveInlineChanges(row);
      }
    });

    // Reset UI
    card.classList.remove("edit-mode");
    editBtn.style.display = "inline-block";
    saveBtn.style.display = "none";
    cancelBtn.style.display = "none";

    // Uncheck all boxes
    tbody.querySelectorAll(".row-check").forEach(cb => (cb.checked = false));
    document.getElementById("selectAll").checked = false;

    applyFilters();
  });
});

function enableInlineEditing(row) {
  row.classList.add("editing-row");

  const keyText = row.querySelector(".key-text");
  const nameText = row.querySelector(".name-text");

  if (keyText && !row.querySelector(".key-input")) {
    const input = document.createElement("input");
    input.type = "text";
    input.value = keyText.textContent.trim();
    input.className = "key-input";
    keyText.style.display = "none";
    row.querySelector(".key-cell").appendChild(input);
  }

  if (nameText && !row.querySelector(".name-input")) {
    const input = document.createElement("input");
    input.type = "text";
    input.value = nameText.textContent.trim();
    input.className = "name-input";
    input.addEventListener("input", () => {
      input.value = input.value.replace(/[0-9]/g, ""); // prevent numbers
    });
    nameText.style.display = "none";
    row.querySelector(".name-cell").appendChild(input);
  }
}

function saveInlineChanges(row) {
  const keyInput = row.querySelector(".key-input");
  const nameInput = row.querySelector(".name-input");

  if (keyInput) {
    row.querySelector(".key-text").textContent = keyInput.value.trim() || "000";
    keyInput.remove();
  }

  if (nameInput) {
    row.querySelector(".name-text").textContent = nameInput.value.trim() || "Unnamed";
    nameInput.remove();
  }

  row.querySelector(".key-text").style.display = "inline-block";
  row.querySelector(".name-text").style.display = "inline-block";
  row.classList.remove("editing-row");

  updateStatus(row);
}

function disableInlineEditing(tbody) {
  tbody.querySelectorAll(".key-input, .name-input").forEach(input => input.remove());
  tbody.querySelectorAll(".key-text, .name-text").forEach(span => (span.style.display = "inline-block"));
  tbody.querySelectorAll("tr").forEach(row => row.classList.remove("editing-row"));
}
