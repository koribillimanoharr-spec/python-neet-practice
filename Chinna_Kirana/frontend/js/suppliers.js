
const API_URL = "http://127.0.0.1:8000";

const supplierForm = document.getElementById("supplierForm");
const supplierTable = document.getElementById("supplierTable");
const supplierMessage = document.getElementById("supplierMessage");
const searchSupplier = document.getElementById("searchSupplier");

// Load suppliers
async function loadSuppliers(keyword = "") {
    try {
        let url = `${API_URL}/api/suppliers/`;

        if (keyword.trim() !== "") {
            url = `${API_URL}/api/suppliers/search/${encodeURIComponent(keyword)}`;
        }

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Unable to load suppliers");
        }

        const suppliers = await response.json();

        supplierTable.innerHTML = "";

        suppliers.forEach(supplier => {
            const row = document.createElement("tr");

            const values = [
                supplier.id,
                supplier.name,
                supplier.phone || "-",
                supplier.gst_number || "-",
                supplier.opening_balance ?? 0,
                supplier.address || "-"
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            const actionCell = document.createElement("td");
            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", () => {
                deleteSupplier(supplier.id);
            });

            actionCell.appendChild(deleteButton);
            row.appendChild(actionCell);

            supplierTable.appendChild(row);
        });

    } catch (error) {
        console.error(error);
        supplierMessage.textContent = error.message;
    }
}

// Add supplier
supplierForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const supplierData = {
        name: document.getElementById("supplierName").value.trim(),
        phone: document.getElementById("supplierPhone").value.trim() || null,
        gst_number: document.getElementById("supplierGST").value.trim(),
        opening_balance: Number(document.getElementById("openingBalance").value) || 0,
        address: document.getElementById("supplierAddress").value.trim()
    };

    try {
        const response = await fetch(`${API_URL}/api/suppliers/`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(supplierData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                typeof result.detail === "string"
                    ? result.detail
                    : JSON.stringify(result.detail)
            );
        }

        supplierMessage.textContent = "Supplier added successfully!";
        supplierForm.reset();

        loadSuppliers();

    } catch (error) {
        supplierMessage.textContent = error.message;
    }
});

// Delete supplier
async function deleteSupplier(supplierId) {
    if (!confirm("Are you sure you want to delete this supplier?")) {
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/api/suppliers/${supplierId}`,
            { method: "DELETE" }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                typeof result.detail === "string"
                    ? result.detail
                    : JSON.stringify(result.detail)
            );
        }

        supplierMessage.textContent = "Supplier deleted successfully!";
        loadSuppliers();

    } catch (error) {
        supplierMessage.textContent = error.message;
    }
}

// Search suppliers
searchSupplier.addEventListener("input", function() {
    loadSuppliers(this.value);
});

// Initial loading
loadSuppliers();
