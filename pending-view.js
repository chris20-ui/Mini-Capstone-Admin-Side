// pending-view.js – logic for the Purchasing Request view (Accept / Reject)

document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const series = params.get("series") || "PR-10650";

  const prNumberSpan = document.getElementById("prNumber");
  prNumberSpan.textContent = series;

  // For now just drop in some demo branch/date.
  // Later you will load real values from your DB using PHP.
  document.getElementById("branchField").value = "Mariposa Pasig";
  document.getElementById("dateField").value = "Nov 7 2025";

  document
    .getElementById("backFromPending")
    .addEventListener("click", () => history.back());

  document.getElementById("rejectBtn").addEventListener("click", () => {
    const ok = confirm("Are you sure you want to REJECT this request?");
    if (!ok) return;

    // TODO: backend: update status to 'Rejected' in DB before redirecting.
    window.location.href = "pending.html";
  });

  document.getElementById("acceptBtn").addEventListener("click", () => {
    const ok = confirm("Accept this request and create a Purchasing Order?");
    if (!ok) return;

    // TODO: backend: mark as Approved + create PO record.
    const url = new URL("pr-order.html", window.location.href);
    url.searchParams.set("series", series);
    window.location.href = url.toString();
  });
});
