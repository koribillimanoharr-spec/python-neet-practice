
const settingsForm = document.getElementById("settingsForm");
const settingsMessage = document.getElementById("settingsMessage");

// Load saved shop settings
function loadSettings() {

    const settings = JSON.parse(
        localStorage.getItem("chinnaKiranaSettings") || "{}"
    );

    document.getElementById("shopName").value =
        settings.shopName || "";

    document.getElementById("ownerName").value =
        settings.ownerName || "";

    document.getElementById("shopPhone").value =
        settings.shopPhone || "";

    document.getElementById("shopEmail").value =
        settings.shopEmail || "";

    document.getElementById("gstNumber").value =
        settings.gstNumber || "";

    document.getElementById("shopState").value =
        settings.shopState || "Andhra Pradesh";

    document.getElementById("shopAddress").value =
        settings.shopAddress || "";

    document.getElementById("invoicePrefix").value =
        settings.invoicePrefix || "CK";

    document.getElementById("defaultGST").value =
        settings.defaultGST ?? 0;
}

// Save shop settings
settingsForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const settings = {
        shopName: document.getElementById("shopName").value.trim(),
        ownerName: document.getElementById("ownerName").value.trim(),
        shopPhone: document.getElementById("shopPhone").value.trim(),
        shopEmail: document.getElementById("shopEmail").value.trim(),
        gstNumber: document.getElementById("gstNumber").value.trim(),
        shopState: document.getElementById("shopState").value.trim(),
        shopAddress: document.getElementById("shopAddress").value.trim(),
        invoicePrefix: document.getElementById("invoicePrefix").value.trim(),
        defaultGST: Number(document.getElementById("defaultGST").value)
    };

    localStorage.setItem(
        "chinnaKiranaSettings",
        JSON.stringify(settings)
    );

    settingsMessage.textContent =
        "Shop settings saved successfully!";

});

// Load settings when page opens
loadSettings();
