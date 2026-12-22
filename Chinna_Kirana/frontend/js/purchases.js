
const API_URL = "http://127.0.0.1:8000";

const purchaseForm = document.getElementById("purchaseForm");
const supplierSelect = document.getElementById("supplierId");
const productSelect = document.getElementById("productId");
const purchaseItemsTable = document.getElementById("purchaseItemsTable");
const purchaseMessage = document.getElementById("purchaseMessage");

let products = [];
let purchaseItems = [];

// Load suppliers
async function loadSuppliers() {
    try {
        const response = await fetch(`${API_URL}/api/suppliers/`);

        if (!response.ok) {
            throw new Error("Unable to load suppliers");
        }

        const suppliers = await response.json();

        suppliers.forEach(supplier => {
            const option = document.createElement("option");
            option.value = supplier.id;
            option.textContent = supplier.name;
            supplierSelect.appendChild(option);
        });

    } catch (error) {
        purchaseMessage.textContent = error.message;
    }
}

// Load products
async function loadProducts() {
    try {
        const response = await fetch(`${API_URL}/api/products/`);

        if (!response.ok) {
            throw new Error("Unable to load products");
        }

        products = await response.json();

        productSelect.innerHTML = '<option value="">Select Product</option>';

        products.forEach(product => {
            const option = document.createElement("option");
            option.value = product.id;
            option.textContent = product.name;
            productSelect.appendChild(option);
        });

    } catch (error) {
        purchaseMessage.textContent = error.message;
    }
}

// Auto-fill purchase price and GST
productSelect.addEventListener("change", function() {
    const product = products.find(
        item => item.id === Number(this.value)
    );

    if (!product) return;

    document.getElementById("purchasePrice").value =
        product.purchase_price;

    document.getElementById("gstPercent").value =
        product.gst_percent;
});

// Add product to purchase
document.getElementById("addPurchaseItem").addEventListener("click", function() {

    const productId = Number(productSelect.value);
    const quantity = Number(document.getElementById("quantity").value);
    const price = Number(document.getElementById("purchasePrice").value);
    const gstPercent = Number(document.getElementById("gstPercent").value);

    const product = products.find(item => item.id === productId);

    if (!product) {
        alert("Please select a product.");
        return;
    }

    if (quantity <= 0 || !Number.isFinite(quantity)) {
        alert("Enter a valid quantity.");
        return;
    }

    if (price < 0 || !Number.isFinite(price)) {
        alert("Enter a valid purchase price.");
        return;
    }

    if (gstPercent < 0 || !Number.isFinite(gstPercent)) {
        alert("Enter a valid GST percentage.");
        return;
    }

    const existingItem = purchaseItems.find(
        item => item.product_id === productId
    );

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        purchaseItems.push({
            product_id: productId,
            product_name: product.name,
            quantity: quantity,
            price: price,
            gst_percent: gstPercent
        });
    }

    renderPurchaseItems();

    productSelect.value = "";
    document.getElementById("quantity").value = 1;
    document.getElementById("purchasePrice").value = "";
    document.getElementById("gstPercent").value = 0;
});

// Calculate purchase total
function calculatePurchaseTotal() {

    let subtotal = 0;
    let gstAmount = 0;

    purchaseItems.forEach(item => {
        const amount = item.quantity * item.price;

        subtotal += amount;
        gstAmount += amount * item.gst_percent / 100;
    });

    return subtotal + gstAmount;
}

// Display purchase items
function renderPurchaseItems() {

    purchaseItemsTable.innerHTML = "";

    purchaseItems.forEach((item, index) => {

        const total =
            item.quantity * item.price *
            (1 + item.gst_percent / 100);

        const row = document.createElement("tr");

        [
            item.product_name,
            item.quantity,
            item.price.toFixed(2),
            item.gst_percent,
            total.toFixed(2)
        ].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");
        const removeButton = document.createElement("button");

        removeButton.textContent = "Remove";

        removeButton.addEventListener("click", function() {
            purchaseItems.splice(index, 1);
            renderPurchaseItems();
        });

        actionCell.appendChild(removeButton);
        row.appendChild(actionCell);

        purchaseItemsTable.appendChild(row);
    });

    document.getElementById("purchaseTotal").textContent =
        calculatePurchaseTotal().toFixed(2);
}

// Complete purchase
purchaseForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    if (purchaseItems.length === 0) {
        alert("Please add at least one product.");
        return;
    }

    const totalAmount = calculatePurchaseTotal();
    const paidAmount = Number(document.getElementById("paidAmount").value);

    if (!Number.isFinite(paidAmount) || paidAmount < 0 || paidAmount > totalAmount) {
        alert("Enter a valid paid amount.");
        return;
    }

    const purchaseData = {
        supplier_id: supplierSelect.value
            ? Number(supplierSelect.value)
            : null,

        paid_amount: paidAmount,

        items: purchaseItems.map(item => ({
            product_id: item.product_id,
            quantity: item.quantity,
            price: item.price,
            gst_percent: item.gst_percent
        }))
    };

    try {

        const response = await fetch(`${API_URL}/api/purchases/`, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(purchaseData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                typeof result.detail === "string"
                    ? result.detail
                    : JSON.stringify(result.detail)
            );
        }

        purchaseMessage.textContent =
            "Purchase completed successfully!";

        alert("Purchase completed successfully!");

        purchaseItems = [];
        purchaseForm.reset();

        renderPurchaseItems();

        await loadProducts();

    } catch (error) {
        purchaseMessage.textContent = error.message;
    }
});

// Initial loading
loadSuppliers();
loadProducts();
renderPurchaseItems();
