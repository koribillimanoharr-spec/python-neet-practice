
const API_URL = "http://127.0.0.1:8000";

const saleForm = document.getElementById("saleForm");
const customerSelect = document.getElementById("customerId");
const productSelect = document.getElementById("productId");
const saleItemsTable = document.getElementById("saleItemsTable");
const saleMessage = document.getElementById("saleMessage");

let products = [];
let saleItems = [];

// Load customers
async function loadCustomers() {
    try {
        const response = await fetch(`${API_URL}/api/customers/`);
        if (!response.ok) throw new Error("Could not load customers");

        const customers = await response.json();

        customers.forEach(customer => {
            const option = document.createElement("option");
            option.value = customer.id;
            option.textContent = customer.name;
            customerSelect.appendChild(option);
        });

    } catch (error) {
        saleMessage.textContent = error.message;
    }
}

// Load products
async function loadProducts() {
    try {
        const response = await fetch(`${API_URL}/api/products/`);
        if (!response.ok) throw new Error("Could not load products");

        products = await response.json();

        products.forEach(product => {
            const option = document.createElement("option");
            option.value = product.id;
            option.textContent = `${product.name} (Stock: ${product.stock})`;
            productSelect.appendChild(option);
        });

    } catch (error) {
        saleMessage.textContent = error.message;
    }
}

// Select product and set its price
productSelect.addEventListener("change", function() {
    const product = products.find(
        item => item.id === Number(this.value)
    );

    if (!product) return;

    const saleType = document.getElementById("saleType").value;

    document.getElementById("sellingPrice").value =
        saleType === "WHOLESALE"
            ? product.wholesale_price
            : product.retail_price;

    document.getElementById("gstPercent").value =
        product.gst_percent;
});

// Update price when sale type changes
document.getElementById("saleType").addEventListener("change", function() {
    productSelect.dispatchEvent(new Event("change"));
});

// Add product to bill
document.getElementById("addItemButton").addEventListener("click", function() {
    const productId = Number(productSelect.value);
    const quantity = Number(document.getElementById("quantity").value);
    const price = Number(document.getElementById("sellingPrice").value);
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
        alert("Enter a valid selling price.");
        return;
    }

    if (gstPercent < 0 || !Number.isFinite(gstPercent)) {
        alert("Enter a valid GST percentage.");
        return;
    }

    if (quantity > Number(product.stock)) {
        alert("Insufficient stock!");
        return;
    }

    const existingItem = saleItems.find(
        item => item.product_id === productId
    );

    if (existingItem) {
        if (existingItem.quantity + quantity > Number(product.stock)) {
            alert("Insufficient stock for this quantity!");
            return;
        }

        existingItem.quantity += quantity;
    } else {
        saleItems.push({
            product_id: productId,
            product_name: product.name,
            quantity: quantity,
            price: price,
            gst_percent: gstPercent
        });
    }

    renderSaleItems();

    productSelect.value = "";
    document.getElementById("quantity").value = 1;
    document.getElementById("sellingPrice").value = "";
    document.getElementById("gstPercent").value = 0;
});

// Calculate bill total
function calculateBillTotal() {
    let subtotal = 0;
    let gstAmount = 0;

    saleItems.forEach(item => {
        const itemAmount = item.quantity * item.price;
        subtotal += itemAmount;
        gstAmount += itemAmount * item.gst_percent / 100;
    });

    const discount = Number(document.getElementById("discount").value) || 0;

    return Math.max(0, subtotal + gstAmount - discount);
}

// Display sale items
function renderSaleItems() {
    saleItemsTable.innerHTML = "";

    saleItems.forEach((item, index) => {
        const itemTotal =
            item.quantity * item.price * (1 + item.gst_percent / 100);

        const row = document.createElement("tr");

        [
            item.product_name,
            item.quantity,
            item.price.toFixed(2),
            item.gst_percent,
            itemTotal.toFixed(2)
        ].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");
        const removeButton = document.createElement("button");

        removeButton.textContent = "Remove";

        removeButton.addEventListener("click", () => {
            saleItems.splice(index, 1);
            renderSaleItems();
        });

        actionCell.appendChild(removeButton);
        row.appendChild(actionCell);

        saleItemsTable.appendChild(row);
    });

    document.getElementById("billTotal").textContent =
        calculateBillTotal().toFixed(2);
}

// Update total when discount changes
document.getElementById("discount").addEventListener("input", renderSaleItems);

// Complete sale
saleForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (saleItems.length === 0) {
        alert("Please add at least one product.");
        return;
    }

    const discount = Number(document.getElementById("discount").value) || 0;
    const totalAmount = calculateBillTotal();
    const paidAmount = Number(document.getElementById("paidAmount").value);

    if (discount < 0 || discount > totalAmount) {
        alert("Please enter a valid discount.");
        return;
    }

    if (paidAmount < 0 || !Number.isFinite(paidAmount)) {
        alert("Please enter a valid paid amount.");
        return;
    }

    if (paidAmount > totalAmount) {
        alert("Paid amount cannot be greater than the bill total.");
        return;
    }

    const saleData = {
        customer_id: customerSelect.value
            ? Number(customerSelect.value)
            : null,
        sale_type: document.getElementById("saleType").value,
        discount: discount,
        paid_amount: paidAmount,
        payment_method: document.getElementById("paymentMethod").value,
        items: saleItems.map(item => ({
            product_id: item.product_id,
            quantity: item.quantity,
            price: item.price,
            gst_percent: item.gst_percent
        }))
    };

    try {
        const response = await fetch(`${API_URL}/api/sales/`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(saleData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                typeof result.detail === "string"
                    ? result.detail
                    : JSON.stringify(result.detail)
            );
        }

        saleMessage.textContent = "Sale completed successfully!";

        alert("Sale completed successfully!");

        saleItems = [];
        saleForm.reset();
        renderSaleItems();

        productSelect.value = "";
        customerSelect.value = "";

        await loadProducts();

    } catch (error) {
        saleMessage.textContent = error.message;
    }
});

// Initial loading
loadCustomers();
loadProducts();
renderSaleItems();
