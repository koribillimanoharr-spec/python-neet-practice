const dashboardMoney = (value) => {
    return "₹" + Number(value || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
};

async function loadDashboard() {

    try {

        const response = await fetch("/api/dashboard");

        if (!response.ok) {
            throw new Error("Could not load dashboard");
        }

        const data = await response.json();

        document.getElementById("productCount").textContent =
            data.product_count;

        document.getElementById("stockValue").textContent =
            dashboardMoney(data.stock_value);

        document.getElementById("lowStockCount").textContent =
            data.low_stock_count;

        const table = document.getElementById("lowStockTable");

        if (data.low_stock.length === 0) {

            table.innerHTML = `
                <tr>
                    <td colspan="3">
                        No low stock products. Great!
                    </td>
                </tr>
            `;

        } else {

            table.innerHTML = data.low_stock.map(product => `

                <tr>

                    <td>
                        <strong>${escapeText(product.name)}</strong>
                    </td>

                    <td>
                        ${product.stock} ${escapeText(product.unit)}
                    </td>

                    <td>
                        <span class="status-warning">
                            Restock needed
                        </span>
                    </td>

                </tr>

            `).join("");

        }

    } catch (error) {

        console.error(error);

        document.getElementById("lowStockTable").innerHTML = `
            <tr>
                <td colspan="3">
                    ${escapeText(error.message)}
                </td>
            </tr>
        `;

    }

}

function escapeText(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({

        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"

    })[char]);

}

// Display today's date

document.getElementById("todayDate").textContent =

    new Date().toLocaleDateString("en-IN", {

        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric"

    });

// Load dashboard data

loadDashboard();

