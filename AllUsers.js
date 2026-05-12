// ===== SAMPLE DATA ===================================================
// In backend you will fetch this from MySQL instead of hardcoding.
let users = [
  {
    userId: 1,
    name: "Neon Admin",
    email: "neonadmin@gmail.com",
    accountId: "PR001_Pasig",
    department: "PR Mariposa Pasig",
    active: true,
  },
  {
    userId: 2,
    name: "Chris Admin",
    email: "chrisadmin@gmail.com",
    accountId: "PO001_Pasig",
    department: "PO Mariposa Pasig",
    active: true,
  },
  {
    userId: 3,
    name: "Ada Wong",
    email: "AdaWong@gmail.com",
    accountId: "PR002_Pasig",
    department: "PR Mariposa Pasig",
    active: true,
  },
];
// Next numeric primary key (for DB, you'll use AUTO_INCREMENT instead)
let nextUserId = users.length + 1;

// ===== DOM ELEMENTS ==================================================
const userTableBody = document.getElementById("userTableBody");
const openCreateModalBtn = document.getElementById("openCreateModalBtn");

// Create modal
const createModal = document.getElementById("createModal");
const nameInput = document.getElementById("nameInput");
const emailInput = document.getElementById("emailInput");
const idSelect = document.getElementById("idSelect");
const deptInput = document.getElementById("deptInput");
const createCancelBtn = document.getElementById("createCancelBtn");
const createNextBtn = document.getElementById("createNextBtn");

// Confirm create modal
const confirmCreateModal = document.getElementById("confirmCreateModal");
const confirmNameSpan = document.getElementById("confirmName");
const confirmEmailSpan = document.getElementById("confirmEmail");
const confirmIdSpan = document.getElementById("confirmId");
const confirmDeptSpan = document.getElementById("confirmDept");
const confirmCreateBtn = document.getElementById("confirmCreateBtn");
const cancelConfirmCreateBtn = document.getElementById(
  "cancelConfirmCreateBtn"
);

// View / deactivate modal
const viewUserModal = document.getElementById("viewUserModal");
const viewNameSpan = document.getElementById("viewName");
const viewEmailSpan = document.getElementById("viewEmail");
const viewIdSpan = document.getElementById("viewId");
const viewDeptSpan = document.getElementById("viewDept");
const viewCancelBtn = document.getElementById("viewCancelBtn");
const deactivateBtn = document.getElementById("deactivateBtn");

// Deactivate confirm modal
const deactivateConfirmModal = document.getElementById(
  "deactivateConfirmModal"
);
const deactivateYesBtn = document.getElementById("deactivateYesBtn");
const deactivateNoBtn = document.getElementById("deactivateNoBtn");

// Keep track of which user is currently viewed / deactivated
let currentViewedUserId = null;

// ===== UTILS =========================================================

function openModal(modalEl) {
  modalEl.classList.add("open");
  modalEl.setAttribute("aria-hidden", "false");
}

function closeModal(modalEl) {
  modalEl.classList.remove("open");
  modalEl.setAttribute("aria-hidden", "true");
}

// Get highest numeric code for a type (PR or PO)
function getNextCodeFor(prefix) {
  let maxNum = 0;

  users.forEach((user) => {
    if (!user.accountId.startsWith(prefix)) return;
    const match = user.accountId.match(/^[A-Z]{2}(\d{3})/);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > maxNum) maxNum = num;
    }
  });

  const nextNum = (maxNum + 1).toString().padStart(3, "0");
  return `${prefix}${nextNum}_Pasig`;
}

function refreshIdOptions() {
  const prCode = getNextCodeFor("PR");
  const poCode = getNextCodeFor("PO");

  idSelect.innerHTML = `
    <option value="${prCode}">${prCode}</option>
    <option value="${poCode}">${poCode}</option>
  `;
  // Auto-set department for first option
  updateDeptFromId();
}

function updateDeptFromId() {
  const val = idSelect.value || "";
  if (val.startsWith("PR")) {
    deptInput.value = "PR Mariposa Pasig";
  } else if (val.startsWith("PO")) {
    deptInput.value = "PO Mariposa Pasig";
  } else {
    deptInput.value = "";
  }
}

// Basic email and name validation
function validateCreateForm() {
  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const idCode = idSelect.value;

  const errors = [];

  // Name: only letters and spaces, max 60 chars
  if (!name) {
    errors.push("Name is required.");
  } else if (!/^[A-Za-z\s]+$/.test(name)) {
    errors.push("Name can contain letters and spaces only.");
  } else if (name.length > 60) {
    errors.push("Name must not exceed 60 characters.");
  }

  // Email: username (6–30) + @gmail.com
  const emailMatch = email.match(/^([a-zA-Z0-9._%+-]+)@gmail\.com$/);
  if (!emailMatch) {
    errors.push("Email must be a valid @gmail.com address.");
  } else {
    const username = emailMatch[1];
    if (username.length < 6 || username.length > 30) {
      errors.push(
        "Gmail username (before @gmail.com) must be 6–30 characters."
      );
    }
  }

  // Check duplicate email / ID
  const duplicateMail = users.some(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.active
  );
  if (duplicateMail) {
    errors.push("This email is already used by another active account.");
  }

  const duplicateId = users.some(
    (u) => u.accountId.toLowerCase() === idCode.toLowerCase() && u.active
  );
  if (duplicateId) {
    errors.push("This ID is already used by another active account.");
  }

  if (errors.length > 0) {
    alert(errors.join("\n"));
    return false;
  }

  return true;
}

// Render table rows
function renderUserTable() {
  userTableBody.innerHTML = "";

  users
    .filter((u) => u.active)
    .forEach((user) => {
      const tr = document.createElement("tr");
      tr.dataset.userId = String(user.userId);

      tr.innerHTML = `
        <td>${user.name}</td>
        <td>${user.email}</td>
        <td>${user.accountId}</td>
        <td>${user.department}</td>
        <td class="col-action">
          <button class="view-btn" data-user-id="${
            user.userId
          }">View</button>
        </td>
      `;

      userTableBody.appendChild(tr);
    });
}

// ===== EVENT HANDLERS ===============================================

// Open Create modal
openCreateModalBtn.addEventListener("click", () => {
  // Reset inputs
  nameInput.value = "";
  emailInput.value = "";
  refreshIdOptions();

  openModal(createModal);
});

// ID change -> update department field
idSelect.addEventListener("change", updateDeptFromId);

// Cancel Create (close first modal)
createCancelBtn.addEventListener("click", () => {
  closeModal(createModal);
});

// Step 1: validate & open confirm modal
createNextBtn.addEventListener("click", () => {
  if (!validateCreateForm()) return;

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const idCode = idSelect.value;
  const dept = deptInput.value;

  // Fill confirm labels
  confirmNameSpan.textContent = name;
  confirmEmailSpan.textContent = email;
  confirmIdSpan.textContent = idCode;
  confirmDeptSpan.textContent = dept;

  openModal(confirmCreateModal);
});

// Cancel from confirm -> just close confirm modal
cancelConfirmCreateBtn.addEventListener("click", () => {
  closeModal(confirmCreateModal);
});

// Final create after Confirm
confirmCreateBtn.addEventListener("click", () => {
  const newUser = {
    userId: nextUserId++,
    name: confirmNameSpan.textContent,
    email: confirmEmailSpan.textContent,
    accountId: confirmIdSpan.textContent,
    department: confirmDeptSpan.textContent,
    active: true,
  };

  // Frontend only: push into array.
  // BACKEND: here you would send an Ajax/fetch POST to PHP to insert into DB,
  // then re-fetch or update the table from server response.
  users.push(newUser);

  renderUserTable();

  // Close both modals
  closeModal(confirmCreateModal);
  closeModal(createModal);
});

// Table "View" button (event delegation)
userTableBody.addEventListener("click", (e) => {
  const target = e.target;
  if (!(target instanceof HTMLElement)) return;

  if (target.classList.contains("view-btn")) {
    const userId = Number(target.dataset.userId);
    const user = users.find((u) => u.userId === userId);
    if (!user) return;

    currentViewedUserId = userId;

    viewNameSpan.textContent = user.name;
    viewEmailSpan.textContent = user.email;
    viewIdSpan.textContent = user.accountId;
    viewDeptSpan.textContent = user.department;

    openModal(viewUserModal);
  }
});

// Close View modal
viewCancelBtn.addEventListener("click", () => {
  closeModal(viewUserModal);
  currentViewedUserId = null;
});

// Click Deactivate -> open warning modal
deactivateBtn.addEventListener("click", () => {
  if (!currentViewedUserId) return;
  openModal(deactivateConfirmModal);
});

// Deactivate = Yes
deactivateYesBtn.addEventListener("click", () => {
  if (!currentViewedUserId) return;

  const idx = users.findIndex((u) => u.userId === currentViewedUserId);
  if (idx !== -1) {
    // Frontend: just mark inactive.
    // BACKEND: Here call PHP endpoint to mark as deactivated in DB.
    users[idx].active = false;
  }

  renderUserTable();

  closeModal(deactivateConfirmModal);
  closeModal(viewUserModal);
  currentViewedUserId = null;
});

// Deactivate = No
deactivateNoBtn.addEventListener("click", () => {
  closeModal(deactivateConfirmModal);
});

// ===== INITIAL RENDER ===============================================
refreshIdOptions();
renderUserTable();
