
const API_URL = "http://127.0.0.1:8000";

const customerForm = document.getElementById("customerForm");
const customerTable = document.getElementById("customerTable");
const customerMessage = document.getElementById("customerMessage");
const searchCustomer = document.getElementById("searchCustomer");

// Load customers
async function loadCustomers(keyword = "") {
    try {
        let url = `${API_URL}/api/customers/`;

        if (keyword.trim() !== "") {
            url = `${API_URL}/api/customers/search/${encodeURIComponent(keyword)}`;
        }

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Unable to load customers");
        }

        const customers = await response.json();

        customerTable.innerHTML = "";

        customers.forEach(customer => {
            const row = document.createElement("tr");

            const values = [
                customer.id,
                customer.name,
                customer.phone || "-",
                customer.customer_type || "-",
                customer.opening_balance ?? 0,
                customer.address || "-"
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
                deleteCustomer(customer.id);
            });

            actionCell.appendChild(deleteButton);
            row.appendChild(actionCell);

            customerTable.appendChild(row);
        });

    } catch (error) {
        console.error(error);
        customerMessage.textContent = "Error loading customers.";
    }
}

// Add customer
customerForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const customerData = {
        name: document.getElementById("customerName").value.trim(),
        phone: document.getElementById("customerPhone").value.trim() || null,
        customer_type: document.getElementById("customerType").value,
        opening_balance: Number(document.getElementById("openingBalance").value) || 0,
        address: document.getElementById("customerAddress").value.trim()
    };

    try {
        const response = await fetch(`${API_URL}/api/customers/`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(customerData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                typeof result.detail === "string"
                    ? result.detail
                    : JSON.stringify(result.detail)
            );
        }

        customerMessage.textContent = "Customer added successfully!";
        customerForm.reset();

        loadCustomers();

    } catch (error) {
        customerMessage.textContent = error.message;
    }
});

// Delete customer
async function deleteCustomer(customerId) {
    if (!confirm("Are you sure you want to delete this customer?")) {
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/api/customers/${customerId}`,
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

        customerMessage.textContent = "Customer deleted successfully!";
        loadCustomers();

    } catch (error) {
        customerMessage.textContent = error.message;
    }
}

// Search customers
searchCustomer.addEventListener("input", function() {
    loadCustomers(this.value);
});

// Initial loading
loadCustomers();
