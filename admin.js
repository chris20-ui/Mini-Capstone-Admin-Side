


// Load existing requests from localStorage or create example data
let requests = JSON.parse(localStorage.getItem("requests")) || [];

// If empty, add sample record (so you can see one immediately)
if (requests.length === 0) {
  requests = [
    {
      type: "Purchase Request",
      title: "Request for Supplies",
      user: "chris",
      status: "draft",
      date: new Date().toLocaleString(),
    }
  ];
  localStorage.setItem("requests", JSON.stringify(requests));
}

// Function to render all requests
function renderRequests() {
  const tbody = document.querySelector("tbody");
  tbody.innerHTML = "";

  if (requests.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6">No records found</td></tr>`;
    return;
  }

  requests.forEach((req, index) => {
    const row = `
      <tr>
        <td>${req.type}</td>
        <td>${req.title}</td>
        <td>${req.user}</td>
        <td>${req.status}</td>
        <td>${req.date}</td>
        <td>
          <button class="approve action-btn" onclick="updateStatus(${index}, 'Approved')">Approve</button>
          <button class="reject action-btn" onclick="updateStatus(${index}, 'Rejected')">Reject</button>
        </td>
      </tr>
    `;
    tbody.innerHTML += row;
  });
}

// Function to change request status
function updateStatus(index, newStatus) {
  requests[index].status = newStatus;
  localStorage.setItem("requests", JSON.stringify(requests));
  renderRequests();
}

// Logout button functionality
document.getElementById("logoutBtn").addEventListener("click", () => {
  window.location.href = "landingpage.html";
});

const menuBtn = document.getElementById("menuBtn");
const sidebar = document.getElementById("sidebar");

if (menuBtn && sidebar) {
  let hoverTimeout;

  const openSidebar = () => {
    clearTimeout(hoverTimeout);
    sidebar.classList.add("open");
  };

  const delayedCloseSidebar = () => {
    hoverTimeout = setTimeout(() => {
      sidebar.classList.remove("open");
    }, 200); // little delay so you can move mouse into sidebar
  };

  // OPEN when mouse is on ☰
  menuBtn.addEventListener("mouseenter", openSidebar);

  // keep open while mouse inside sidebar
  sidebar.addEventListener("mouseenter", () => {
    clearTimeout(hoverTimeout);
  });

  // CLOSE when leaving ☰ or leaving sidebar
  menuBtn.addEventListener("mouseleave", delayedCloseSidebar);
  sidebar.addEventListener("mouseleave", delayedCloseSidebar);

  // optional: click toggle for touch devices
  menuBtn.addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });
}






