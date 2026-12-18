const API_URL = "/api/products";

let allProducts = [];

const byId = (id) => document.getElementById(id);

const rupees = (value) => {

    return "₹" + Number(value || 0).toFixed(2);

};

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

        throw new Error(
            data.detail || "Something went wrong"
        );

    }

    return data;

}

// Get all products

async function loadProducts() {

    try {

        allProducts = await request(API_URL);

        renderProducts();

    } catch (error) {

        byId("productsTable").innerHTML = `

            <tr>
                <td colspan="7">
                    ${safeText(error.message)}
                </td>
            </tr>

        `;

    }

}

// Display products in table

function renderProducts() {

    const search = byId("searchInput").value
        .trim()
        .toLowerCase();

    const filtered = allProducts.filter(product =>

        product.name.toLowerCase().includes(search) ||

        (product.company || "").toLowerCase().includes(search)

    );

    if (filtered.length === 0) {

        byId("productsTable").innerHTML = `

            <tr>
                <td colspan="7">
                    No products found.
                </td>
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

            <td>
                ${safeText(product.company || "—")}
            </td>

            <td>
                ${rupees(product.purchase_price)}
            </td>

            <td>
                ${rupees(product.retail_price)}
            </td>

            <td>
                ${rupees(product.wholesale_price)}
            </td>

            <td>
                ${product.stock} ${safeText(product.unit)}
            </td>

            <td class="action-cell">

                <button
                    class="mini-button"
                    onclick="editProduct(${product.id})"
                >
                    Edit
                </button>

                <button
                    class="mini-button delete-button"
                    onclick="deleteProduct(${product.id})"
                >
                    Delete
                </button>

            </td>

        </tr>

    `).join("");

}

// Collect product form data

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

// Reset product form

function resetForm() {

    byId("productForm").reset();

    byId("productId").value = "";

    byId("category").value = "General";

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

byId("productForm").addEventListener("submit", async function(event) {

    event.preventDefault();

    const id = byId("productId").value;

    const url = id
        ? `${API_URL}/${id}`
        : API_URL;

    const method = id
        ? "PUT"
        : "POST";

    try {

        await request(url, {

            method: method,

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

        byId("formMessage").textContent =
            error.message;

        byId("formMessage").className =
            "message error-message";

    }

});

// Edit product

window.editProduct = function(id) {

    const product = allProducts.find(
        item => item.id === id
    );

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

    const confirmDelete = confirm(
        "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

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

// Search products

byId("searchInput").addEventListener(
    "input",
    renderProducts
);

// Initial loading

loadProducts();
