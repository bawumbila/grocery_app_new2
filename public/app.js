// Global state
let lists = [];
let currentListId = null;
let groceries = [];
let currentFilter = "all";

// API Base URLs
const LISTS_API_URL = "/api/lists";

// Initialize app
document.addEventListener("DOMContentLoaded", () => {
  loadLists();
  setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
  // List selector
  document
    .getElementById("listSelector")
    .addEventListener("change", onListSelect);

  // Add grocery form
  document.getElementById("groceryForm").addEventListener("submit", addGrocery);

  // Edit grocery form
  document.getElementById("editForm").addEventListener("submit", updateGrocery);

  // New list form
  document
    .getElementById("newListForm")
    .addEventListener("submit", createNewList);

  // Rename list form
  document
    .getElementById("renameListForm")
    .addEventListener("submit", renameList);

  // Filter buttons
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      document
        .querySelectorAll(".filter-btn")
        .forEach((b) => b.classList.remove("active"));
      e.target.classList.add("active");
      currentFilter = e.target.dataset.filter;
      renderGroceries();
    });
  });

  // Modal close buttons
  window.addEventListener("click", (e) => {
    if (e.target.classList.contains("modal")) {
      e.target.classList.remove("show");
    }
  });
}

// Load all lists
async function loadLists() {
  try {
    const response = await fetch(LISTS_API_URL);
    lists = await response.json();
    renderListSelector();

    // Auto-select first list if available
    if (lists.length > 0 && !currentListId) {
      currentListId = lists[0].id;
      document.getElementById("listSelector").value = currentListId;
      await loadCurrentList();
    }
  } catch (error) {
    console.error("Error loading lists:", error);
    alert("Failed to load lists");
  }
}

// Render list selector dropdown
function renderListSelector() {
  const selector = document.getElementById("listSelector");
  selector.innerHTML = '<option value="">Select a list...</option>';

  lists.forEach((list) => {
    const option = document.createElement("option");
    option.value = list.id;
    option.textContent = `${list.name} (${list.itemCount} items)`;
    selector.appendChild(option);
  });
}

// Handle list selection
async function onListSelect(e) {
  currentListId = e.target.value || null;

  if (currentListId) {
    await loadCurrentList();
    document.getElementById("listActions").style.display = "flex";
    document.getElementById("addSection").style.display = "block";
    document.getElementById("filterSection").style.display = "flex";
  } else {
    groceries = [];
    renderGroceries();
    document.getElementById("listActions").style.display = "none";
    document.getElementById("addSection").style.display = "none";
    document.getElementById("filterSection").style.display = "none";
    document.getElementById("listTitle").textContent =
      "Select or Create a List";
    document.getElementById("emptyState").classList.add("show");
  }
}

// Load current list items
async function loadCurrentList() {
  if (!currentListId) return;

  try {
    const response = await fetch(`${LISTS_API_URL}/${currentListId}`);
    const list = await response.json();

    document.getElementById("listTitle").textContent = list.name;
    groceries = list.items;
    renderGroceries();
  } catch (error) {
    console.error("Error loading list:", error);
    alert("Failed to load list items");
  }
}

// Create new list
async function createNewList(e) {
  e.preventDefault();

  const name = document.getElementById("newListName").value.trim();

  if (!name) {
    alert("Please enter a list name");
    return;
  }

  try {
    const response = await fetch(LISTS_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name }),
    });

    if (response.ok) {
      const newList = await response.json();
      await loadLists();

      // Select the new list
      currentListId = newList.id;
      document.getElementById("listSelector").value = currentListId;
      await loadCurrentList();

      closeNewListModal();
      document.getElementById("listActions").style.display = "flex";
      document.getElementById("addSection").style.display = "block";
      document.getElementById("filterSection").style.display = "flex";
    } else {
      throw new Error("Failed to create list");
    }
  } catch (error) {
    console.error("Error creating list:", error);
    alert("Failed to create list");
  }
}

// Rename current list
async function renameList(e) {
  e.preventDefault();

  if (!currentListId) return;

  const name = document.getElementById("renameListName").value.trim();

  if (!name) {
    alert("Please enter a list name");
    return;
  }

  try {
    const response = await fetch(`${LISTS_API_URL}/${currentListId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name }),
    });

    if (response.ok) {
      await loadLists();
      document.getElementById("listTitle").textContent = name;
      closeRenameListModal();
    } else {
      throw new Error("Failed to rename list");
    }
  } catch (error) {
    console.error("Error renaming list:", error);
    alert("Failed to rename list");
  }
}

// Delete current list
async function deleteList() {
  if (!currentListId) return;

  if (
    !confirm("Are you sure you want to delete this list and all its items?")
  ) {
    return;
  }

  try {
    const response = await fetch(`${LISTS_API_URL}/${currentListId}`, {
      method: "DELETE",
    });

    if (response.ok) {
      currentListId = null;
      groceries = [];
      await loadLists();

      document.getElementById("listSelector").value = "";
      document.getElementById("listTitle").textContent =
        "Select or Create a List";
      document.getElementById("listActions").style.display = "none";
      document.getElementById("addSection").style.display = "none";
      document.getElementById("filterSection").style.display = "none";
      renderGroceries();
    }
  } catch (error) {
    console.error("Error deleting list:", error);
    alert("Failed to delete list");
  }
}

// Add new grocery
async function addGrocery(e) {
  e.preventDefault();

  if (!currentListId) {
    alert("Please select a list first");
    return;
  }

  const name = document.getElementById("itemName").value.trim();
  const quantity = parseInt(document.getElementById("itemQuantity").value);
  const price = parseFloat(document.getElementById("itemPrice").value) || 0;
  const category = document.getElementById("itemCategory").value;

  if (!name) {
    alert("Please enter an item name");
    return;
  }

  try {
    const response = await fetch(
      `${LISTS_API_URL}/${currentListId}/groceries`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          quantity,
          price,
          category,
          purchased: false,
        }),
      },
    );

    if (response.ok) {
      const newGrocery = await response.json();
      groceries.push(newGrocery);
      renderGroceries();

      // Reset form
      document.getElementById("groceryForm").reset();
      document.getElementById("itemQuantity").value = 1;
      document.getElementById("itemPrice").value = 0;

      // Update list count
      await loadLists();
    } else {
      throw new Error("Failed to add grocery");
    }
  } catch (error) {
    console.error("Error adding grocery:", error);
    alert("Failed to add grocery item");
  }
}

// Toggle purchased status
async function togglePurchased(id) {
  if (!currentListId) return;

  const grocery = groceries.find((g) => g.id === id);
  if (!grocery) return;

  try {
    const response = await fetch(
      `${LISTS_API_URL}/${currentListId}/groceries/${id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...grocery,
          purchased: !grocery.purchased,
        }),
      },
    );

    if (response.ok) {
      const updated = await response.json();
      const index = groceries.findIndex((g) => g.id === id);
      groceries[index] = updated;
      renderGroceries();
    }
  } catch (error) {
    console.error("Error toggling purchased status:", error);
    alert("Failed to update item");
  }
}

// Open edit modal
function openEditModal(id) {
  const grocery = groceries.find((g) => g.id === id);
  if (!grocery) return;

  document.getElementById("editId").value = grocery.id;
  document.getElementById("editName").value = grocery.name;
  document.getElementById("editQuantity").value = grocery.quantity;
  document.getElementById("editPrice").value = grocery.price || 0;
  document.getElementById("editCategory").value = grocery.category;

  document.getElementById("editModal").classList.add("show");
}

// Close edit modal
function closeEditModal() {
  document.getElementById("editModal").classList.remove("show");
  document.getElementById("editForm").reset();
}

// Update grocery
async function updateGrocery(e) {
  e.preventDefault();

  if (!currentListId) return;

  const id = document.getElementById("editId").value;
  const name = document.getElementById("editName").value.trim();
  const quantity = parseInt(document.getElementById("editQuantity").value);
  const price = parseFloat(document.getElementById("editPrice").value) || 0;
  const category = document.getElementById("editCategory").value;

  const grocery = groceries.find((g) => g.id === id);
  if (!grocery) return;

  try {
    const response = await fetch(
      `${LISTS_API_URL}/${currentListId}/groceries/${id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          quantity,
          price,
          category,
          purchased: grocery.purchased,
        }),
      },
    );

    if (response.ok) {
      const updated = await response.json();
      const index = groceries.findIndex((g) => g.id === id);
      groceries[index] = updated;
      renderGroceries();
      closeEditModal();
    }
  } catch (error) {
    console.error("Error updating grocery:", error);
    alert("Failed to update item");
  }
}

// Delete grocery
async function deleteGrocery(id) {
  if (!currentListId) return;

  if (!confirm("Are you sure you want to delete this item?")) {
    return;
  }

  try {
    const response = await fetch(
      `${LISTS_API_URL}/${currentListId}/groceries/${id}`,
      {
        method: "DELETE",
      },
    );

    if (response.ok) {
      groceries = groceries.filter((g) => g.id !== id);
      renderGroceries();

      // Update list count
      await loadLists();
    }
  } catch (error) {
    console.error("Error deleting grocery:", error);
    alert("Failed to delete item");
  }
}

// Render groceries based on current filter
function renderGroceries() {
  const container = document.getElementById("groceryItems");
  const emptyState = document.getElementById("emptyState");

  let filteredGroceries = groceries;

  if (currentFilter === "active") {
    filteredGroceries = groceries.filter((g) => !g.purchased);
  } else if (currentFilter === "purchased") {
    filteredGroceries = groceries.filter((g) => g.purchased);
  }

  if (filteredGroceries.length === 0) {
    container.innerHTML = "";
    emptyState.classList.add("show");
    if (currentListId) {
      emptyState.textContent =
        currentFilter === "all"
          ? "No items in this list. Add your first item above!"
          : `No ${currentFilter} items.`;
    } else {
      emptyState.textContent =
        "Select a list from above or create a new one to get started!";
    }
    return;
  }

  emptyState.classList.remove("show");

  // Calculate total cost
  const totalCost = filteredGroceries.reduce((sum, grocery) => {
    const price = parseFloat(grocery.price) || 0;
    const quantity = parseInt(grocery.quantity) || 0;
    return sum + price * quantity;
  }, 0);

  container.innerHTML = filteredGroceries
    .map((grocery) => {
      const price = parseFloat(grocery.price) || 0;
      const quantity = parseInt(grocery.quantity) || 1;
      const itemTotal = (price * quantity).toFixed(2);

      return `
        <div class="grocery-item ${grocery.purchased ? "purchased" : ""}">
            <div class="item-left">
                <input 
                    type="checkbox" 
                    class="checkbox" 
                    ${grocery.purchased ? "checked" : ""}
                    onchange="togglePurchased('${grocery.id}')"
                >
                <div class="item-info">
                    <h3>${escapeHtml(grocery.name)}</h3>
                    <div class="item-details">
                        <span>Qty: ${grocery.quantity}</span>
                        <span class="category-badge">${escapeHtml(grocery.category)}</span>
                        ${price > 0 ? `<span class="price-tag">$${price.toFixed(2)} ea • Total: $${itemTotal}</span>` : ""}
                    </div>
                </div>
            </div>
            <div class="item-actions">
                <button class="btn btn-edit" onclick="openEditModal('${grocery.id}')">Edit</button>
                <button class="btn btn-delete" onclick="deleteGrocery('${grocery.id}')">Delete</button>
            </div>
        </div>
    `;
    })
    .join("");

  // Add total cost display if any items have prices
  if (totalCost > 0) {
    container.innerHTML += `
            <div class="total-cost">
                <strong>Total Cost:</strong> $${totalCost.toFixed(2)}
            </div>
        `;
  }
}

// Modal functions
function openNewListModal() {
  document.getElementById("newListModal").classList.add("show");
  document.getElementById("newListName").focus();
}

function closeNewListModal() {
  document.getElementById("newListModal").classList.remove("show");
  document.getElementById("newListForm").reset();
}

function openRenameListModal() {
  if (!currentListId) return;

  const currentList = lists.find((l) => l.id === currentListId);
  if (currentList) {
    document.getElementById("renameListName").value = currentList.name;
  }

  document.getElementById("renameListModal").classList.add("show");
  document.getElementById("renameListName").focus();
}

function closeRenameListModal() {
  document.getElementById("renameListModal").classList.remove("show");
  document.getElementById("renameListForm").reset();
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
