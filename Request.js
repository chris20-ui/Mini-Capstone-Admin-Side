/* ==========================================================
   REQUEST.JS  (Request list: filter + search + View)
   This file assumes your Request.html has:
   - <select id="statusFilter">
   - <input id="requestSearch">
   - <tbody id="requestTableBody">
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const statusFilter = document.getElementById("statusFilter");
  const searchInput  = document.getElementById("requestSearch");
  const tbody        = document.getElementById("requestTableBody");

  // ---- SAMPLE DATA (replace with PHP/MySQL later) ----------
  const requests = [
    {
      series: "PR-10650",
      requester: "Leon Kennedy",
      date: "Nov 7 2025",
      branch: "Mariposa Pasig",
      status: "approved",          // approved | rejected
    },
    {
      series: "PR-10651",
      requester: "Ada Wong",
      date: "Nov 7 2025",
      branch: "Mariposa Pasig",
      status: "rejected",
    },
    {
      series: "PR-10652",
      requester: "Jill Valentine",
      date: "Nov 8 2025",
      branch: "Mariposa Makati",
      status: "approved",
    },
  ];

  function renderTable() {
    const statusVal = statusFilter.value;          // all | approved | rejected
    const term = searchInput.value.trim().toLowerCase();

    tbody.innerHTML = "";

    const filtered = requests.filter((r) => {
      if (statusVal !== "all" && r.status !== statusVal) return false;

      if (term) {
        const combined = `${r.series} ${r.requester}`.toLowerCase();
        if (!combined.includes(term)) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 6;
      td.textContent = "No records found.";
      td.style.textAlign = "center";
      tr.appendChild(td);
      tbody.appendChild(tr);
      return;
    }

    filtered.forEach((r) => {
      const tr = document.createElement("tr");

      // Series
      const tdSeries = document.createElement("td");
      tdSeries.textContent = r.series;
      tr.appendChild(tdSeries);

      // Requester
      const tdReq = document.createElement("td");
      tdReq.textContent = r.requester;
      tr.appendChild(tdReq);

      // Date
      const tdDate = document.createElement("td");
      tdDate.textContent = r.date;
      tr.appendChild(tdDate);

      // Branch
      const tdBranch = document.createElement("td");
      tdBranch.textContent = r.branch;
      tr.appendChild(tdBranch);

      // Status pill
      const tdStatus = document.createElement("td");
      const span = document.createElement("span");
      span.classList.add("status-pill");
      if (r.status === "approved") {
        span.classList.add("status-approved");
        span.textContent = "Approved";
      } else if (r.status === "rejected") {
        span.classList.add("status-rejected");
        span.textContent = "Rejected";
      }
      tdStatus.appendChild(span);
      tr.appendChild(tdStatus);

      // Action (View button)
      const tdAction = document.createElement("td");
      const viewBtn = document.createElement("button");
      viewBtn.textContent = "View";
      viewBtn.className = "view-btn";

      // When clicked → go to PR view page with ?series=...&status=...
      viewBtn.addEventListener("click", () => {
        const url = new URL("pr-view.html", window.location.href);
        url.searchParams.set("series", r.series);
        url.searchParams.set("status", r.status);
        window.location.href = url.toString();
      });

      tdAction.appendChild(viewBtn);
      tr.appendChild(tdAction);

      tbody.appendChild(tr);
    });
  }

  statusFilter.addEventListener("change", renderTable);
  searchInput.addEventListener("input", renderTable);

  renderTable();
});
