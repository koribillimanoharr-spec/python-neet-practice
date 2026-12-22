
const API_URL = "http://127.0.0.1:8000";

// Set today's date
const today = new Date().toISOString().split("T")[0];

document.getElementById("salesDate").value = today;
document.getElementById("purchaseDate").value = today;

const currentYear = new Date().getFullYear();
const currentMonth = new Date().getMonth() + 1;

document.getElementById("salesYear").value = currentYear;
document.getElementById("purchaseYear").value = currentYear;

document.getElementById("salesMonth").value = currentMonth;
document.getElementById("purchaseMonth").value = currentMonth;

// Format currency
function formatCurrency(amount) {
    return "₹" + Number(amount || 0).toFixed(2);
}

// Load overall business summary
async function loadSummary() {
    try {
        const response = await fetch(`${API_URL}/api/reports/summary`);

        if (!response.ok) {
            throw new Error("Unable to load business summary");
        }

        const data = await response.json();

        document.getElementById("totalSales").textContent =
            formatCurrency(data.total_sales);

        document.getElementById("totalPurchases").textContent =
            formatCurrency(data.total_purchases);

        document.getElementById("salesInvoices").textContent =
            data.sales_count;

        document.getElementById("purchaseInvoices").textContent =
            data.purchase_count;

    } catch (error) {
        console.error(error);
    }
}

// Daily sales report
document.getElementById("dailySalesButton").addEventListener("click", async function() {

    const date = document.getElementById("salesDate").value;

    if (!date) {
        alert("Please select a date.");
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/api/reports/daily-sales?report_date=${date}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Unable to load daily sales");
        }

        document.getElementById("dailySalesResult").textContent =
            `Date: ${date} | Invoices: ${data.invoice_count} | Sales: ${formatCurrency(data.total_sales)}`;

    } catch (error) {
        document.getElementById("dailySalesResult").textContent =
            error.message;
    }
});

// Monthly sales report
document.getElementById("monthlySalesButton").addEventListener("click", async function() {

    const month = document.getElementById("salesMonth").value;
    const year = document.getElementById("salesYear").value;

    try {
        const response = await fetch(
            `${API_URL}/api/reports/monthly-sales?year=${year}&month=${month}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Unable to load monthly sales");
        }

        document.getElementById("monthlySalesResult").textContent =
            `Month: ${month}/${year} | Invoices: ${data.invoice_count} | Sales: ${formatCurrency(data.total_sales)}`;

    } catch (error) {
        document.getElementById("monthlySalesResult").textContent =
            error.message;
    }
});

// Daily purchase report
document.getElementById("dailyPurchaseButton").addEventListener("click", async function() {

    const date = document.getElementById("purchaseDate").value;

    if (!date) {
        alert("Please select a date.");
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/api/reports/daily-purchases?report_date=${date}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Unable to load daily purchases");
        }

        document.getElementById("dailyPurchaseResult").textContent =
            `Date: ${date} | Invoices: ${data.invoice_count} | Purchases: ${formatCurrency(data.total_purchases)}`;

    } catch (error) {
        document.getElementById("dailyPurchaseResult").textContent =
            error.message;
    }
});

// Monthly purchase report
document.getElementById("monthlyPurchaseButton").addEventListener("click", async function() {

    const month = document.getElementById("purchaseMonth").value;
    const year = document.getElementById("purchaseYear").value;

    try {
        const response = await fetch(
            `${API_URL}/api/reports/monthly-purchases?year=${year}&month=${month}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Unable to load monthly purchases");
        }

        document.getElementById("monthlyPurchaseResult").textContent =
            `Month: ${month}/${year} | Invoices: ${data.invoice_count} | Purchases: ${formatCurrency(data.total_purchases)}`;

    } catch (error) {
        document.getElementById("monthlyPurchaseResult").textContent =
            error.message;
    }
});

// Initial loading
loadSummary();
