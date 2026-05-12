/* =========================================
   pr-print.js
   - Simple front-end print engine
   - Loads PR data (for now from PR_PRINT_DATA)
   - Renders layout and calls window.print()
   ========================================= */

// 🔸 SAMPLE DATA ONLY.
// Later, replace PR_PRINT_DATA with data from PHP/DB.
const PR_PRINT_DATA = {
  "PR-10650": {
    prNumber: "PR-10650",
    date: "Nov 7 2025",
    branchName: "Mariposa - Pasig",
    address: "Pasig City, Philippines",
    supplierName: "Sample Supplier Inc.",
    items: [
      {
        qty: 10,
        unit: "pcs",
        product: "Bath Towel",
        description: "White hotel bath towel",
        supplier: "Sample Supplier Inc.",
        unitPrice: 120,
        price: 1200,
      },
      {
        qty: 5,
        unit: "box",
        product: "Tissue",
        description: "Facial tissue",
        supplier: "Sample Supplier Inc.",
        unitPrice: 80,
        price: 400,
      },
    ],
  },

  "PR-10651": {
    prNumber: "PR-10651",
    date: "Nov 7 2025",
    branchName: "Mariposa - Pasig",
    address: "Pasig City, Philippines",
    supplierName: "Another Supplier Corp.",
    items: [
      {
        qty: 3,
        unit: "ctn",
        product: "Shampoo",
        description: "Guest shampoo bottles",
        supplier: "Another Supplier Corp.",
        unitPrice: 500,
        price: 1500,
      },
    ],
  },

  "PR-10652": {
    prNumber: "PR-10652",
    date: "Nov 8 2025",
    branchName: "Mariposa - Makati",
    address: "Makati City, Philippines",
    supplierName: "Makati Supplier",
    items: [
      {
        qty: 2,
        unit: "roll",
        product: "Wallpaper",
        description: "Lobby wallpaper",
        supplier: "Makati Supplier",
        unitPrice: 1500,
        price: 3000,
      },
    ],
  },
};

// Format as PHP-like peso string
function formatCurrency(value) {
  if (value == null || isNaN(value)) return "";
  return value.toLocaleString("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 2,
  });
}

function renderPrintPage() {
  const params = new URLSearchParams(window.location.search);
  const series = params.get("series") || "PR-10650";

  const data = PR_PRINT_DATA[series] || {
    prNumber: series,
    date: "",
    branchName: "",
    address: "",
    supplierName: "",
    items: [],
  };

  // Fill header fields
  document.getElementById("prNumber").textContent = data.prNumber || series;
  document.getElementById("prDate").textContent = data.date || "";
  document.getElementById("branchName").textContent = data.branchName || "";
  document.getElementById("address").textContent = data.address || "";
  document.getElementById("supplierName").textContent = data.supplierName || "";

  // Fill items table
  const tbody = document.getElementById("itemsBody");
  tbody.innerHTML = "";

  let grandTotal = 0;

  if (Array.isArray(data.items) && data.items.length) {
    data.items.forEach((item) => {
      const tr = document.createElement("tr");

      const price =
        typeof item.price === "number"
          ? item.price
          : (Number(item.qty) || 0) * (Number(item.unitPrice) || 0);

      grandTotal += price;

      tr.innerHTML = `
        <td>${item.qty ?? ""}</td>
        <td>${item.unit ?? ""}</td>
        <td>${item.product ?? ""}</td>
        <td>${item.description ?? ""}</td>
        <td>${item.supplier ?? ""}</td>
        <td>${item.unitPrice != null ? formatCurrency(item.unitPrice) : ""}</td>
        <td>${price ? formatCurrency(price) : ""}</td>
      `;

      tbody.appendChild(tr);
    });
  } else {
    // Still show one empty row so layout matches your design
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>&nbsp;</td>
      <td></td>
      <td></td>
      <td></td>
      <td></td>
      <td></td>
      <td></td>
    `;
    tbody.appendChild(tr);
  }

  // Show grand total
  document.getElementById("grandTotal").textContent = grandTotal
    ? formatCurrency(grandTotal)
    : "";
}

// Run when page is loaded, then open print dialog
window.addEventListener("load", () => {
  renderPrintPage();

  // Small timeout so rendering finishes before print dialog
  setTimeout(() => {
    window.print();

    // If you always open this in a new tab, you can auto-close:
    // window.close();
  }, 300);
});
