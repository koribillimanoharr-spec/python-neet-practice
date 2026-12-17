
document.addEventListener("DOMContentLoaded", function () {

    const pageContent = document.getElementById("pageContent");

    window.showPage = function (page) {

        const pages = {
            dashboard: `
                <h2>Dashboard</h2>
                <p>Welcome to Smart Kirana ERP!</p>
                <p>Manage your wholesale and retail shop here.</p>
            `,
            billing: `
                <h2>Billing</h2>
                <p>Billing module coming soon.</p>
            `,
            purchases: `
                <h2>Purchases</h2>
                <p>Purchase management coming soon.</p>
            `,
            customers: `
                <h2>Customers</h2>
                <p>Customer management coming soon.</p>
            `,
            reports: `
                <h2>Reports</h2>
                <p>Business reports coming soon.</p>
            `
        };

        pageContent.innerHTML =
            pages[page] || "<h2>Page not found</h2>";
    };

    // Open dashboard when website starts
    showPage("dashboard");

});

