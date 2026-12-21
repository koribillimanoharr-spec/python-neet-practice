
const API_URL = "/api/products";

let allProducts = [];
let selectedCategory = "All";
let customCategories = [];

const byId = id => document.getElementById(id);

const rupees = value =>
    "₹" + Number(value || 0).toFixed(2);

function safeText(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// API request function
async function request(url, options = {}) {
    const response = await fetch(url, {
        headers: {
            "Content-Type": "application/json"
        },
        ...options
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.detail || "Something went wrong");
    }

    return data;
}

// Load products
async function loadProducts() {
    try {
        allProducts = await request(API_URL);

        renderCategoryCounts();
        renderProducts();

    } catch (error) {
        byId("productsTable").innerHTML = `
            <tr>
                <td colspan="7">${safeText(error.message)}</td>
            </tr>
        `;
        byId("productCount").textContent = "Unable to load products";
    }
}

// Get all category names
function getCategories() {
    const categories = [
        "Snack Items",
        "Personal Care",
        "Home Care",
        "Groceries",
        ...customCategories,
        ...allProducts.map(product =>
            (product.category || "General").trim()
        )
    ];

    return [...new Set(categories.filter(Boolean))];
}

// Count products in each category
function renderCategoryCounts() {
    const count = category =>
        category === "All"
            ? allProducts.length
            : allProducts.filter(product =>
                (product.category || "General").toLowerCase() ===
                category.toLowerCase()
            ).length;

    byId("allCount").textContent =
        `${count("All")} products`;

    byId("snackCount").textContent =
        `${count("Snack Items")} products`;

    byId("personalCount").textContent =
        `${count("Personal Care")} products`;

    byId("homeCount").textContent =
        `${count("Home Care")} products`;

    byId("groceryCount").textContent =
        `${count("Groceries")} products`;

    // Show custom category cards
    const standardCategories = [
        "Snack Items",
        "Personal Care",
        "Home Care",
        "Groceries"
    ];

    const extraCategories = getCategories().filter(category =>
        !standardCategories.some(item =>
            item.toLowerCase() === category.toLowerCase()
        )
    );

    byId("customCategoryGrid").innerHTML =
        extraCategories.map(category => `
            <button class="category-card ${
                selectedCategory.toLowerCase() === category.toLowerCase()
                    ? "active" : ""
            }" data-category="${safeText(category)}">

                <div class="category-icon">🗂️</div>

                <h3>${safeText(category)}</h3>

                <span class="category-count">
                    ${count(category)} products
                </span>

            </button>
        `).join("");
}

// Display products
function renderProducts() {
    const search = byId("searchInput").value.trim().toLowerCase();

    let filtered = allProducts.filter(product => {
        const matchesSearch =
            (product.name || "").toLowerCase().includes(search) ||
            (product.company || "").toLowerCase().includes(search);

        const matchesCategory =
            selectedCategory === "All" ||
            (product.category || "General").toLowerCase() ===
            selectedCategory.toLowerCase();

        return matchesSearch && matchesCategory;
    });

    byId("listHeading").textContent =
        selectedCategory === "All"
            ? "All Products"
            : selectedCategory;

    byId("productCount").textContent =
        `${filtered.length} product(s) found`;

    if (filtered.length === 0) {
        byId("productsTable").innerHTML = `
            <tr>
                <td colspan="7">No products found.</td>
            </tr>
        `;
        return;
    }

    byId("productsTable").innerHTML = filtered.map(product => `
        <tr>
            <td>
                <strong>${safeText(product.name)}</strong>
                <br>
                <small>${safeText(product.category)}</small>
            </td>

            <td>${safeText(product.company || "—")}</td>

            <td>${rupees(product.purchase_price)}</td>

            <td>${rupees(product.retail_price)}</td>

            <td>${rupees(product.wholesale_price)}</td>

            <td>${safeText(product.stock)} ${safeText(product.unit)}</td>

            <td class="action-cell">
                <button class="mini-button"
                    onclick="editProduct(${product.id})">
                    Edit
                </button>

                <button class="mini-button delete-button"
                    onclick="deleteProduct(${product.id})">
                    Delete
                </button>
            </td>
        </tr>
    `).join("");
}

// Select a category
byId("categoryGrid").addEventListener("click", event => {
    const card = event.target.closest("[data-category]");

    if (!card) return;

    selectedCategory = card.dataset.category;

    updateActiveCategory();
    renderProducts();
});

byId("customCategoryGrid").addEventListener("click", event => {
    const card = event.target.closest("[data-category]");

    if (!card) return;

    selectedCategory = card.dataset.category;

    updateActiveCategory();
    renderProducts();
});

// Highlight selected category
function updateActiveCategory() {
    document.querySelectorAll(".category-card[data-category]")
        .forEach(card => {
            card.classList.toggle(
                "active",
                card.dataset.category.toLowerCase() ===
                selectedCategory.toLowerCase()
            );
        });
}

// Add custom category
byId("addCategoryButton").addEventListener("click", () => {
    const category = prompt("Enter your new category name:");

    if (category === null) return;

    const name = category.trim();

    if (!name) {
        alert("Please enter a category name.");
        return;
    }

    const exists = getCategories().some(item =>
        item.toLowerCase() === name.toLowerCase()
    );

    if (exists) {
        alert("This category already exists.");
        return;
    }

    customCategories.push(name);

    // Automatically select the new category
    selectedCategory = name;

    // Set the new category in the product form
    byId("category").value = name;

    renderCategoryCounts();
    updateActiveCategory();
    renderProducts();

    alert("Category created. Add a product to this category to save it.");
});

// Form data
function getFormData() {
    return {
        name: byId("name").value.trim(),
        company: byId("company").value.trim(),
        category: byId("category").value.trim() || "General",
        unit: byId("unit").value,
        purchase_price: Number(byId("purchasePrice").value),
        retail_price: Number(byId("retailPrice").value),
        wholesale_price: Number(byId("wholesalePrice").value),
        stock: Number(byId("stock").value),
        low_stock_limit: Number(byId("lowStockLimit").value),
        gst_percent: Number(byId("gstPercent").value)
    };
}

// Reset form
function resetForm() {
    byId("productForm").reset();

    byId("productId").value = "";
    byId("category").value = "Groceries";

    byId("purchasePrice").value = "0";
    byId("retailPrice").value = "0";
    byId("wholesalePrice").value = "0";
    byId("stock").value = "0";
    byId("lowStockLimit").value = "5";
    byId("gstPercent").value = "0";

    byId("formHeading").textContent = "Add New Product";
    byId("saveButton").textContent = "Save Product";
}

// Add or update product
byId("productForm").addEventListener("submit", async event => {
    event.preventDefault();

    const id = byId("productId").value;

    const url = id ? `${API_URL}/${id}` : API_URL;
    const method = id ? "PUT" : "POST";

    try {
        await request(url, {
            method,
            body: JSON.stringify(getFormData())
        });

        byId("formMessage").textContent = id
            ? "Product updated successfully."
            : "Product added successfully.";

        byId("formMessage").className =
            "message success-message";

        resetForm();

        await loadProducts();

    } catch (error) {
        byId("formMessage").textContent = error.message;
        byId("formMessage").className =
            "message error-message";
    }
});

// Edit product
window.editProduct = function(id) {
    const product = allProducts.find(item => item.id === id);

    if (!product) return;

    byId("productId").value = product.id;
    byId("name").value = product.name;
    byId("company").value = product.company || "";
    byId("category").value = product.category || "General";
    byId("unit").value = product.unit || "pcs";

    byId("purchasePrice").value = product.purchase_price;
    byId("retailPrice").value = product.retail_price;
    byId("wholesalePrice").value = product.wholesale_price;
    byId("stock").value = product.stock;
    byId("lowStockLimit").value = product.low_stock_limit;
    byId("gstPercent").value = product.gst_percent;

    byId("formHeading").textContent = "Edit Product";
    byId("saveButton").textContent = "Update Product";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
};

// Delete product
window.deleteProduct = async function(id) {
    if (!confirm("Are you sure you want to delete this product?")) {
        return;
    }

    try {
        await request(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        byId("formMessage").textContent =
            "Product deleted successfully.";

        byId("formMessage").className =
            "message success-message";

        await loadProducts();

    } catch (error) {
        alert(error.message);
    }
};

// Cancel edit
byId("cancelEdit").addEventListener("click", resetForm);

// Search
byId("searchInput").addEventListener("input", renderProducts);

// Initial load
loadProducts();
