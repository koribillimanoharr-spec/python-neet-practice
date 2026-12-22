
const API_URL = "http://127.0.0.1:8000";

const stockForm = document.getElementById("stockForm");
const stockProductSelect = document.getElementById("stockProductId");
const stockMessage = document.getElementById("stockMessage");

// Load products into dropdown
async function loadProducts() {
    try {
        const response = await fetch(`${API_URL}/api/products/`);

        if (!response.ok) {
            throw new Error("Unable to load products");
        }

        const products = await response.json();

        stockProductSelect.innerHTML =
            '<option value="">Select Product</option>';

        products.forEach(product => {
            const option = document.createElement("option");
            option.value = product.id;
            option.textContent = `${product.name} (Stock: ${product.stock})`;
            stockProductSelect.appendChild(option);
        });

    } catch (error) {
        stockMessage.textContent = error.message;
    }
}

// Load current inventory
async function loadInventory() {
    try {
        const response = await fetch(`${API_URL}/api/inventory/`);

        if (!response.ok) {
            throw new Error("Unable to load inventory");
        }

        const inventory = await response.json();

        const inventoryTable = document.getElementById("inventoryTable");
        inventoryTable.innerHTML = "";

        document.getElementById("totalProducts").textContent =
            inventory.length;

        let lowStockCount = 0;

        inventory.forEach(product => {
            const isLowStock =
                Number(product.stock) <= Number(product.low_stock_limit);

            if (isLowStock) {
                lowStockCount++;
            }

            const row = document.createElement("tr");

            const values = [
                product.id,
                product.name,
                product.company || "-",
                product.stock,
                product.low_stock_limit,
                isLowStock ? "Low Stock" : "Available"
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            inventoryTable.appendChild(row);
        });

        document.getElementById("lowStockCount").textContent =
            lowStockCount;

    } catch (error) {
        stockMessage.textContent = error.message;
    }
}

// Load low-stock products
async function loadLowStock() {
    try {
        const response = await fetch(`${API_URL}/api/inventory/low-stock`);

        if (!response.ok) {
            throw new Error("Unable to load low-stock products");
        }

        const products = await response.json();

        const table = document.getElementById("lowStockTable");
        table.innerHTML = "";

        products.forEach(product => {
            const row = document.createElement("tr");

            [
                product.id,
                product.name,
                product.stock,
                product.low_stock_limit
            ].forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            table.appendChild(row);
        });

    } catch (error) {
        stockMessage.textContent = error.message;
    }
}

// Load stock movement history
async function loadStockHistory() {
    try {
        const response = await fetch(`${API_URL}/api/inventory/history`);

        if (!response.ok) {
            throw new Error("Unable to load stock history");
        }

        const movements = await response.json();

        const table = document.getElementById("stockHistoryTable");
        table.innerHTML = "";

        movements.forEach(movement => {
            const row = document.createElement("tr");

            const values = [
                movement.id,
                movement.product_name || movement.product_id,
                movement.movement_type,
                movement.quantity,
                movement.reference || "-",
                movement.notes || "-",
                movement.created_at
                    ? new Date(movement.created_at).toLocaleString()
                    : "-"
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            table.appendChild(row);
        });

    } catch (error) {
        stockMessage.textContent = error.message;
    }
}

// Adjust stock
stockForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const productId = Number(stockProductSelect.value);
    const quantity = Number(document.getElementById("stockQuantity").value);
    const movementType = document.getElementById("movementType").value;
    const notes = document.getElementById("stockNotes").value.trim();

    if (!productId || quantity <= 0 || !Number.isFinite(quantity)) {
        stockMessage.textContent = "Please enter valid stock details.";
        return;
    }

    try {
        const params = new URLSearchParams({
            product_id: productId,
            quantity: quantity,
            movement_type: movementType,
            notes: notes
        });

        const response = await fetch(
            `${API_URL}/api/inventory/adjust?${params.toString()}`,
            { method: "POST" }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                typeof result.detail === "string"
                    ? result.detail
                    : JSON.stringify(result.detail)
            );
        }

        stockMessage.textContent = "Stock updated successfully!";
        stockForm.reset();

        await Promise.all([
            loadProducts(),
            loadInventory(),
            loadLowStock(),
            loadStockHistory()
        ]);

    } catch (error) {
        stockMessage.textContent = error.message;
    }
});

// Initial loading
async function initializeInventory() {
    await Promise.all([
        loadProducts(),
        loadInventory(),
        loadLowStock(),
        loadStockHistory()
    ]);
}

initializeInventory();
