// ================= SAMPLE DATA =================
// For now this is hard-coded so you can test the UI.
// LATER: replace this array with data coming from PHP / database.
// For example, you could echo a JSON object into a <script> tag.

const sampleTransactions = [
  {
    name: "Neon Admin",
    role: "Admin",
    activity: "Approved PR-10650 from Mariposa Pasig",
    dateTime: "2025-11-26 09:42 AM",
    department: "PR Mariposa Pasig"
  },
  {
    name: "Chris Admin",
    role: "Admin",
    activity: "Rejected PR-10651 due to incomplete details",
    dateTime: "2025-11-26 09:55 AM",
    department: "PR Mariposa Pasig"
  },
  {
    name: "Ada Wong",
    role: "PR",
    activity: "Submitted new Purchase Request PR-10652",
    dateTime: "2025-11-26 10:12 AM",
    department: "PR Mariposa Makati"
  },
  {
    name: "Yuri Chan",
    role: "Admin",
    activity: "Edited Delivery Requested On for PR-10650",
    dateTime: "2025-11-26 10:30 AM",
    department: "PR Mariposa Pasig"
  },
  {
    name: "Sandy Importa",
    role: "PR",
    activity: "Updated stock for Facial Tissue ( +20 CTN )",
    dateTime: "2025-11-26 11:05 AM",
    department: "Inventory Mariposa Pasig"
  }
];

// ================= DOM HELPERS =================

const txTableBody = document.getElementById("txTableBody");
const roleFilter = document.getElementById("roleFilter");
const searchInput = document.getElementById("searchInput");
const txCountLabel = document.getElementById("txCountLabel");

/**
 * Render the table based on the current filters.
 */
function renderTransactions() {
  const roleValue = roleFilter.value;
  const searchValue = (searchInput.value || "").toLowerCase().trim();

  txTableBody.innerHTML = "";

  let count = 0;

  sampleTransactions.forEach((tx) => {
    // Filter by role
    if (roleValue !== "All" && tx.role !== roleValue) return;

    // Filter by search (name or activity)
    const haystack = (tx.name + " " + tx.activity).toLowerCase();
    if (searchValue && !haystack.includes(searchValue)) return;

    const tr = document.createElement("tr");

    // Name
    const tdName = document.createElement("td");
    tdName.textContent = tx.name;
    tr.appendChild(tdName);

    // Role
    const tdRole = document.createElement("td");
    tdRole.textContent = tx.role;
if (tx.role === "Admin") {
  tdRole.classList.add("tx-role-admin");      // Admin (PO)
} else if (tx.role === "PR") {
  tdRole.classList.add("tx-role-requester");  // PR side, reusing blue style
}

    tr.appendChild(tdRole);

    // Activity
    const tdActivity = document.createElement("td");
    tdActivity.textContent = tx.activity;
    tr.appendChild(tdActivity);

    // Date & Time
    const tdDate = document.createElement("td");
    tdDate.textContent = tx.dateTime;
    tr.appendChild(tdDate);

    // Department / Branch
    const tdDept = document.createElement("td");
    tdDept.textContent = tx.department;
    tr.appendChild(tdDept);

    txTableBody.appendChild(tr);
    count++;
  });

  txCountLabel.textContent = `${count} record${count !== 1 ? "s" : ""}`;
}

// ================= EVENT LISTENERS =================

if (roleFilter) {
  roleFilter.addEventListener("change", renderTransactions);
}

if (searchInput) {
  searchInput.addEventListener("input", () => {
    renderTransactions();
  });
}

// Initial render
renderTransactions();

// ================= BACKEND NOTES =================
//
// When you connect this to PHP + MySQL, you have two easy options:
//
// 1) Render rows directly in PHP:
//    ------------------------------------------
//    <tbody id="txTableBody">
//      <?php foreach ($logs as $row): ?>
//        <tr>
//          <td><?= htmlspecialchars($row['name']) ?></td>
//          <td><?= htmlspecialchars($row['role']) ?></td>
//          <td><?= htmlspecialchars($row['activity']) ?></td>
//          <td><?= htmlspecialchars($row['date_time']) ?></td>
//          <td><?= htmlspecialchars($row['department']) ?></td>
//        </tr>
//      <?php endforeach; ?>
//    </tbody>
//
//    In that case you can remove the JS sampleTransactions/render code.
//
// 2) Or output JSON from PHP and replace `sampleTransactions`:
//    ------------------------------------------
//    <script>
//      const sampleTransactions = <?= json_encode($logs) ?>;
//    </script>
//    <script src="transactions.js"></script>
//
//    Then the existing renderTransactions() will work without changes.
