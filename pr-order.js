// pr-order.js – Purchasing Order view: edit supplier & unit price, then print.
// When you move to PHP/MySQL, replace poSamples with real DB data.

document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const series = params.get("series") || "PR-10650";

  document.getElementById("poNumber").textContent = series;

  // Demo data – ONE place to change when wiring to backend
  const poSamples = {
    "PR-10650": {
      branch: "Mariposa Pasig",
      date: "Nov 7 2025",
      items: [
        {
          qty: 10,
          unit: "pcs",
          product: "Bath towel",
          description: "White hotel bath towel",
          supplier: "Sample Supplier Inc.",
          unitPrice: 120,
        },
        {
          qty: 5,
          unit: "box",
          product: "Tissue",
          description: "Facial tissue",
          supplier: "Sample Supplier Inc.",
          unitPrice: 80,
        },
      ],
    },
    "PR-10651": {
      branch: "Mariposa Pasig",
      date: "Nov 7 2025",
      items: [
        {
          qty: 3,
          unit: "pcs",
          product: "Electric fan",
          description: "Wall fan",
          supplier: "Cooling Corp.",
          unitPrice: 1500,
        },
      ],
    },
  };

  const baseData = poSamples[series] || poSamples["PR-10650"];

  const branchInput = document.getElementById("poBranch");
  const dateInput = document.getElementById("poDate");
  branchInput.value = baseData.branch;
  dateInput.value = baseData.date;

  const tbody = document.getElementById("poItemsBody");
  const grandTotalSpan = document.getElementById("grandTotalValue");

  let currentItems = JSON.parse(JSON.stringify(baseData.items));
  let originalItems = JSON.parse(JSON.stringify(baseData.items));

  function formatCurrency(num) {
    return "₱" + Number(num).toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  function computeGrandTotal() {
    const total = currentItems.reduce(
      (sum, item) => sum + item.qty * item.unitPrice,
      0
    );
    grandTotalSpan.textContent = formatCurrency(total);
  }

  function renderItems() {
    tbody.innerHTML = "";

    currentItems.forEach((item, index) => {
      const tr = document.createElement("tr");

      function tdText(text) {
        const td = document.createElement("td");
        td.textContent = text;
        return td;
      }

      tr.appendChild(tdText(item.qty));
      tr.appendChild(tdText(item.unit));
      tr.appendChild(tdText(item.product));
      tr.appendChild(tdText(item.description));

      // Supplier (editable)
      const tdSupplier = document.createElement("td");
      const supplierInput = document.createElement("input");
      supplierInput.type = "text";
      supplierInput.value = item.supplier;
      supplierInput.className = "editable-field";
      supplierInput.disabled = true;
      supplierInput.dataset.index = index;
      supplierInput.dataset.field = "supplier";
      tdSupplier.appendChild(supplierInput);
      tr.appendChild(tdSupplier);

      // Unit price (editable)
      const tdUnitPrice = document.createElement("td");
      const unitPriceInput = document.createElement("input");
      unitPriceInput.type = "number";
      unitPriceInput.min = "0";
      unitPriceInput.step = "0.01";
      unitPriceInput.value = item.unitPrice;
      unitPriceInput.className = "editable-field";
      unitPriceInput.disabled = true;
      unitPriceInput.dataset.index = index;
      unitPriceInput.dataset.field = "unitPrice";
      tdUnitPrice.appendChild(unitPriceInput);
      tr.appendChild(tdUnitPrice);

      // Total
      const tdTotal = document.createElement("td");
      const totalSpan = document.createElement("span");
      totalSpan.className = "row-total";
      totalSpan.textContent = formatCurrency(item.qty * item.unitPrice);
      tdTotal.appendChild(totalSpan);
      tr.appendChild(tdTotal);

      // Listen to edits
      supplierInput.addEventListener("input", (e) => {
        const idx = Number(e.target.dataset.index);
        currentItems[idx].supplier = e.target.value;
      });

      unitPriceInput.addEventListener("input", (e) => {
        const idx = Number(e.target.dataset.index);
        const value = parseFloat(e.target.value) || 0;
        currentItems[idx].unitPrice = value;
        totalSpan.textContent = formatCurrency(
          currentItems[idx].qty * currentItems[idx].unitPrice
        );
        computeGrandTotal();
      });

      tbody.appendChild(tr);
    });

    computeGrandTotal();
  }

  renderItems();

  // ====== Edit / Save / Cancel ======
  const editBtn = document.getElementById("editBtn");
  const saveBtn = document.getElementById("saveBtn");
  const cancelBtn = document.getElementById("cancelBtn");

  function setEditMode(on) {
    document
      .querySelectorAll(".editable-field")
      .forEach((el) => (el.disabled = !on));

    saveBtn.classList.toggle("hidden", !on);
    cancelBtn.classList.toggle("hidden", !on);
    editBtn.disabled = on;
  }

  editBtn.addEventListener("click", () => {
    setEditMode(true);
  });

  cancelBtn.addEventListener("click", () => {
    // revert to originalItems
    currentItems = JSON.parse(JSON.stringify(originalItems));
    renderItems();
    setEditMode(false);
  });

  saveBtn.addEventListener("click", () => {
    // Commit currentItems as "original"
    originalItems = JSON.parse(JSON.stringify(currentItems));

    // TODO: here you would send updated supplier/unitPrice
    // to your PHP script to save in MySQL.

    setEditMode(false);
    alert("Changes saved (frontend). Backend save goes here.");
  });

  // Back button
  document
    .getElementById("backFromOrder")
    .addEventListener("click", () => history.back());

  // Print – open pr-print.html (existing file) in new tab
  document.getElementById("printBtn").addEventListener("click", () => {
    const url = new URL("pr-print.html", window.location.href);
    url.searchParams.set("series", series); // backend can use this if needed
    window.open(url.toString(), "_blank");
  });
});
