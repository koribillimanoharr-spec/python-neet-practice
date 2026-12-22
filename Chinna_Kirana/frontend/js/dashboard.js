
const API_URL = "http://127.0.0.1:8000";

async function loadDashboard() {

    try {

        const response = await fetch(
            `${API_URL}/api/dashboard/`
        );

        if (!response.ok) {
            throw new Error("Failed to load dashboard");
        }

        const data = await response.json();

        // Display dashboard counts
        document.getElementById("productCount").textContent =
            data.product_count;

        document.getElementById("customerCount").textContent =
            data.customer_count;

        document.getElementById("supplierCount").textContent =
            data.supplier_count;

        document.getElementById("salesCount").textContent =
            data.total_sales;

        document.getElementById("purchaseCount").textContent =
            data.total_purchases;

        document.getElementById("lowStockCount").textContent =
            data.low_stock_count;

        // Display low stock products
        const table = document.getElementById("lowStockTable");

        table.innerHTML = "";

        if (data.low_stock_products.length === 0) {

            table.innerHTML = `
                <tr>
                    <td colspan="3">No low stock products</td>
                </tr>
            `;

        } else {

            data.low_stock_products.forEach(product => {

                const row = document.createElement("tr");

                const nameCell = document.createElement("td");
                nameCell.textContent = product.name;

                const stockCell = document.createElement("td");
                stockCell.textContent = product.stock;

                const limitCell = document.createElement("td");
                limitCell.textContent = product.low_stock_limit;

                row.append(nameCell, stockCell, limitCell);
                table.appendChild(row);

            });

        }

    } catch (error) {

        console.error("Dashboard error:", error);

        document.getElementById("lowStockTable").innerHTML = `
            <tr>
                <td colspan="3">Unable to load dashboard data</td>
            </tr>
        `;

    }

}

// Load dashboard when page opens
loadDashboard();
