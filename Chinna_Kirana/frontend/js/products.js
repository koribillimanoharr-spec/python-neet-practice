
const API_URL = "http://127.0.0.1:8000";

const productForm = document.getElementById("productForm");
const productTable = document.getElementById("productTable");
const message = document.getElementById("message");


// --------------------------------
// LOAD CATEGORIES
// --------------------------------

async function loadCategories() {

    try {

        const response = await fetch(
            `${API_URL}/api/products/categories/`
        );

        if (!response.ok) {
            throw new Error("Could not load categories");
        }

        const categories = await response.json();

        const categorySelect = document.getElementById("category_id");

        categorySelect.innerHTML =
            '<option value="">Select Category</option>';

        categories.forEach(category => {

            const option = document.createElement("option");

            option.value = category.id;
            option.textContent = category.name;

            categorySelect.appendChild(option);

        });

    } catch (error) {

        console.error(error);

    }

}


// --------------------------------
// ADD PRODUCT
// --------------------------------

productForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const productData = {

        name: document.getElementById("name").value.trim(),

        barcode: document.getElementById("barcode").value.trim() || null,

        company: document.getElementById("company").value.trim(),

        category_id:
            document.getElementById("category_id").value
                ? Number(document.getElementById("category_id").value)
                : null,

        unit: document.getElementById("unit").value,

        purchase_price: Number(
            document.getElementById("purchase_price").value
        ),

        retail_price: Number(
            document.getElementById("retail_price").value
        ),

        wholesale_price: Number(
            document.getElementById("wholesale_price").value
        ),

        gst_percent: Number(
            document.getElementById("gst_percent").value
        ),

        stock: Number(
            document.getElementById("stock").value
        ),

        low_stock_limit: Number(
            document.getElementById("low_stock_limit").value
        )

    };

    try {

        const response = await fetch(
            `${API_URL}/api/products/`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(productData)
            }
        );

        const result = await response.json();

        if (!response.ok) {

            throw new Error(
                result.detail || "Unable to save product"
            );

        }

        message.textContent = "Product saved successfully!";
        message.style.color = "green";

        productForm.reset();

        await loadProducts();

    } catch (error) {

        message.textContent = error.message;
        message.style.color = "red";

    }

});


// --------------------------------
// LOAD PRODUCTS
// --------------------------------

async function loadProducts(keyword = "") {

    try {

        let url = `${API_URL}/api/products/`;

        if (keyword.trim()) {

            url = `${API_URL}/api/products/search/${encodeURIComponent(keyword)}`;

        }

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Unable to load products");
        }

        const products = await response.json();

        productTable.innerHTML = "";

        if (products.length === 0) {

            productTable.innerHTML = `
                <tr>
                    <td colspan="8">No products found</td>
                </tr>
            `;

            return;

        }

        products.forEach(product => {

            const row = document.createElement("tr");

            const values = [
                product.id,
                product.name,
                product.company || "-",
                `₹${product.purchase_price}`,
                `₹${product.retail_price}`,
                `₹${product.wholesale_price}`,
                product.stock
            ];

            values.forEach(value => {

                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);

            });

            const actionCell = document.createElement("td");

            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";
            deleteButton.style.background = "#dc2626";

            deleteButton.addEventListener("click", function() {
                deleteProduct(product.id);
            });

            actionCell.appendChild(deleteButton);
            row.appendChild(actionCell);

            productTable.appendChild(row);

        });

    } catch (error) {

        console.error(error);

        productTable.innerHTML = `
            <tr>
                <td colspan="8">Unable to load products</td>
            </tr>
        `;

    }

}


// --------------------------------
// DELETE PRODUCT
// --------------------------------

async function deleteProduct(productId) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {

        const response = await fetch(
            `${API_URL}/api/products/${productId}`,
            {
                method: "DELETE"
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.detail || "Delete failed");
        }

        alert("Product deleted successfully!");

        loadProducts();

    } catch (error) {

        alert(error.message);

    }

}


// --------------------------------
// SEARCH PRODUCTS
// --------------------------------

document.getElementById("searchProduct").addEventListener(
    "input",
    function() {

        loadProducts(this.value);

    }
);


// --------------------------------
// INITIAL LOAD
// --------------------------------

loadCategories();
loadProducts();
