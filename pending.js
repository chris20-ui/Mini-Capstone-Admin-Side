// PENDING.JS  – list of pending PRs shown in pending.html
// Later, replace the `pendingRequests` array with data from PHP/MySQL.

document.addEventListener("DOMContentLoaded", () => {
  const tbody = document.getElementById("pendingTableBody");

  // --- SAMPLE DATA (for testing ONLY) --------------------
  const pendingRequests = [
    {
      series: "PR-10650",
      requester: "Leon Kennedy",
      date: "Nov 7 2025",
      branch: "Mariposa Pasig",
    },
    {
      series: "PR-10651",
      requester: "Ada Wong",
      date: "Nov 7 2025",
      branch: "Mariposa Pasig",
    },
  ];
  // In PHP you would echo rows here instead of using JS.

  function renderPending() {
    tbody.innerHTML = "";

    pendingRequests.forEach((r) => {
      const tr = document.createElement("tr");

      const tdSeries = document.createElement("td");
      tdSeries.textContent = r.series;
      tr.appendChild(tdSeries);

      const tdReq = document.createElement("td");
      tdReq.textContent = r.requester;
      tr.appendChild(tdReq);

      const tdDate = document.createElement("td");
      tdDate.textContent = r.date;
      tr.appendChild(tdDate);

      const tdBranch = document.createElement("td");
      tdBranch.textContent = r.branch;
      tr.appendChild(tdBranch);

      const tdAction = document.createElement("td");
      const btn = document.createElement("button");
      btn.className = "view-btn";
      btn.textContent = "View";

      btn.addEventListener("click", () => {
        const url = new URL("pending-view.html", window.location.href);
        url.searchParams.set("series", r.series);
        window.location.href = url.toString();
      });

      tdAction.appendChild(btn);
      tr.appendChild(tdAction);

      tbody.appendChild(tr);
    });
  }

  renderPending();
});
