
// =====================================
// 1. SHOP INFORMATION
// =====================================

let shopName = "Smart Kirana Store";

let categories = [
    {
        name: "Snacks Items",
        icon: "🍟",
        subcategories: ["Chips", "Biscuits", "Chocolates", "Namkeen"]
    },
    {
        name: "Personal Care",
        icon: "🧴",
        subcategories: ["Soaps", "Shampoo", "Toothpaste", "Creams"]
    },
    {
        name: "Home Care",
        icon: "🧹",
        subcategories: ["Detergents", "Dishwash", "Floor Cleaners"]
    },
    {
        name: "Grocery Items",
        icon: "🌾",
        subcategories: ["Rice", "Pulses", "Cooking Oil", "Spices", "Flour"]
    },
    {
        name: "Beverages",
        icon: "🥤",
        subcategories: ["Soft Drinks", "Juices", "Water", "Tea", "Coffee"]
    }
];

// All added products will be stored here temporarily.
let products = [];

// Currently selected category and subcategory.
let selectedCategory = "";
let selectedSubcategory = "";


// =====================================
// 2. GET HTML ELEMENTS
// =====================================

const categorySection = document.getElementById("categorySection");
const subcategorySection = document.getElementById("subcategorySection");
const productSection = document.getElementById("productSection");
const productFormSection = document.getElementById("productFormSection");

const categoryList = document.getElementById("categoryList");
const subcategoryList = document.getElementById("subcategoryList");
const productList = document.getElementById("productList");

const productForm = document.getElementById("productForm");
const breadcrumb = document.getElementById("breadcrumb");


// =====================================
// 3. CREATE SHOP HEADER AND SEARCH
// =====================================

const shopHeader = document.createElement("div");

shopHeader.innerHTML = `
    <h1 id="shopTitle"></h1>

    <button id="editShopName">✏️ Change Shop Name</button>

    <input
        type="search"
        id="productSearch"
        placeholder="🔍 Search products or brands..."
    >
`;

categorySection.prepend(shopHeader);

document.getElementById("shopTitle").innerText = shopName;


// Change shop name
document.getElementById("editShopName").addEventListener("click", function() {

    const newName = prompt("Enter your shop name:", shopName);

    if (newName && newName.trim() !== "") {
        shopName = newName.trim();
        document.getElementById("shopTitle").innerText = shopName;
    }

});


// =====================================
// 4. DISPLAY MAIN CATEGORIES
// =====================================

function showCategories() {

    categorySection.hidden = false;
    subcategorySection.hidden = true;
    productSection.hidden = true;
    productFormSection.hidden = true;

    breadcrumb.innerText = "Home / Products";

    categoryList.innerHTML = "";

    categories.forEach(function(category, index) {

        const card = document.createElement("div");

        card.className = "card category-card";

        card.innerHTML = `
            <h2>${category.icon}</h2>
            <h3>${category.name}</h3>
            <p>${category.subcategories.length} subcategories</p>
        `;

        card.addEventListener("click", function() {
            openCategory(index);
        });

        categoryList.appendChild(card);

    });

    // Add another category button
    const addCard = document.createElement("div");

    addCard.className = "card category-card";

    addCard.innerHTML = `
        <h2>➕</h2>
        <h3>Add Another Category</h3>
        <p>Create your own category</p>
    `;

    addCard.addEventListener("click", addCategory);

    categoryList.appendChild(addCard);

}


// =====================================
// 5. ADD A NEW CATEGORY
// =====================================

function addCategory() {

    const name = prompt("Enter new category name:");

    if (!name || name.trim() === "") {
        return;
    }

    const exists = categories.some(function(category) {
        return category.name.toLowerCase() === name.trim().toLowerCase();
    });

    if (exists) {
        alert("This category already exists!");
        return;
    }

    categories.push({
        name: name.trim(),
        icon: "📁",
        subcategories: ["General"]
    });

    showCategories();

}


// =====================================
// 6. OPEN SELECTED CATEGORY
// =====================================

function openCategory(index) {

    selectedCategory = categories[index].name;

    categorySection.hidden = true;
    subcategorySection.hidden = false;
    productSection.hidden = true;
    productFormSection.hidden = true;

    document.getElementById("subcategoryTitle").innerText =
        selectedCategory;

    breadcrumb.innerText = "Home / Products / " + selectedCategory;

    subcategoryList.innerHTML = "";

    categories[index].subcategories.forEach(function(subcategory) {

        const card = document.createElement("div");

        card.className = "card category-card";

        card.innerHTML = `
            <h2>📁</h2>
            <h3>${subcategory}</h3>
            <p>Open subcategory</p>
        `;

        card.addEventListener("click", function() {
            openSubcategory(subcategory);
        });

        subcategoryList.appendChild(card);

    });

    // Add another subcategory
    const addCard = document.createElement("div");

    addCard.className = "card category-card";

    addCard.innerHTML = `
        <h2>➕</h2>
        <h3>Add Subcategory</h3>
    `;

    addCard.addEventListener("click", addSubcategory);

    subcategoryList.appendChild(addCard);

}


// =====================================
// 7. ADD A NEW SUBCATEGORY
// =====================================

function addSubcategory() {

    const name = prompt("Enter subcategory name:");

    if (!name || name.trim() === "") {
        return;
    }

    const category = categories.find(function(item) {
        return item.name === selectedCategory;
    });

    const exists = category.subcategories.some(function(item) {
        return item.toLowerCase() === name.trim().toLowerCase();
    });

    if (exists) {
        alert("Subcategory already exists!");
        return;
    }

    category.subcategories.push(name.trim());

    const index = categories.findIndex(function(item) {
        return item.name === selectedCategory;
    });

    openCategory(index);

}


// =====================================
// 8. OPEN PRODUCT LIST
// =====================================

function openSubcategory(subcategory) {

    selectedSubcategory = subcategory;

    categorySection.hidden = true;
    subcategorySection.hidden = true;
    productSection.hidden = false;
    productFormSection.hidden = true;

    document.getElementById("productTitle").innerText =
        selectedSubcategory;

    breadcrumb.innerText =
        "Home / Products / " + selectedCategory + " / " + selectedSubcategory;

    displayProducts();

}


// =====================================
// 9. DISPLAY PRODUCTS
// =====================================

function displayProducts() {

    productList.innerHTML = "";

    const filteredProducts = products.filter(function(product) {

        return product.category === selectedCategory &&
               product.subcategory === selectedSubcategory;

    });

    filteredProducts.forEach(function(product) {

        const row = productList.insertRow();

        row.insertCell(0).innerText = product.name;
        row.insertCell(1).innerText = product.company;
        row.insertCell(2).innerText = "₹" + product.purchase;
        row.insertCell(3).innerText = "₹" + product.retail;
        row.insertCell(4).innerText = "₹" + product.wholesale;
        row.insertCell(5).innerText = product.gst + "%";
        row.insertCell(6).innerText = product.stock;

    });

    if (filteredProducts.length === 0) {

        const row = productList.insertRow();
        const cell = row.insertCell(0);

        cell.colSpan = 7;
        cell.innerText = "No products added yet.";

    }

}


// =====================================
// 10. OPEN ADD PRODUCT FORM
// =====================================

function showProductForm() {

    productSection.hidden = true;
    productFormSection.hidden = false;

    breadcrumb.innerText =
        "Home / Products / " + selectedCategory + " / " +
        selectedSubcategory + " / Add Product";

}


// =====================================
// 11. SAVE PRODUCT IN TEMPORARY MEMORY
// =====================================

productForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const product = {

        name: document.getElementById("name").value.trim(),

        company: document.getElementById("company").value.trim(),

        category: selectedCategory,

        subcategory: selectedSubcategory,

        purchase: Number(document.getElementById("purchase").value),

        retail: Number(document.getElementById("retail").value),

        wholesale: Number(document.getElementById("wholesale").value),

        gst: Number(document.getElementById("gst").value),

        stock: Number(document.getElementById("stock").value)

    };

    products.push(product);

    alert("Product added successfully!");

    productForm.reset();

    showProducts();

});


// =====================================
// 12. NAVIGATION BACK BUTTONS
// =====================================

function showProducts() {

    productFormSection.hidden = true;
    productSection.hidden = false;

    displayProducts();

}

function showSubcategories() {

    productSection.hidden = true;
    subcategorySection.hidden = false;

    openCategory(
        categories.findIndex(function(category) {
            return category.name === selectedCategory;
        })
    );

}

function showCategoriesBack() {
    showCategories();
}

// HTML calls this function from its Back button.
function showCategories() {
    categorySection.hidden = false;
    subcategorySection.hidden = true;
    productSection.hidden = true;
    productFormSection.hidden = true;

    breadcrumb.innerText = "Home / Products";

    renderCategories();
}


// =====================================
// 13. SEARCH PRODUCTS
// =====================================

document.getElementById("productSearch").addEventListener("input", function() {

    const searchText = this.value.toLowerCase();

    const results = products.filter(function(product) {

        return product.name.toLowerCase().includes(searchText) ||
               product.company.toLowerCase().includes(searchText);

    });

    if (searchText === "") {
        showCategories();
        return;
    }

    categorySection.hidden = true;
    subcategorySection.hidden = true;
    productFormSection.hidden = true;
    productSection.hidden = false;

    document.getElementById("productTitle").innerText =
        "Search Results";

    productList.innerHTML = "";

    results.forEach(function(product) {

        const row = productList.insertRow();

        row.insertCell(0).innerText = product.name;
        row.insertCell(1).innerText = product.company;
        row.insertCell(2).innerText = "₹" + product.purchase;
        row.insertCell(3).innerText = "₹" + product.retail;
        row.insertCell(4).innerText = "₹" + product.wholesale;
        row.insertCell(5).innerText = product.gst + "%";
        row.insertCell(6).innerText = product.stock;

    });

});


// =====================================
// 14. START PRODUCTS PAGE
// =====================================

function renderCategories() {
    categoryList.innerHTML = "";

    categories.forEach(function(category, index) {

        const card = document.createElement("div");
        card.className = "card category-card";

        card.innerHTML = `
            <h2>${category.icon}</h2>
            <h3>${category.name}</h3>
            <p>${category.subcategories.length} subcategories</p>
        `;

        card.addEventListener("click", function() {
            openCategory(index);
        });

        categoryList.appendChild(card);

    });

    const addCard = document.createElement("div");
    addCard.className = "card category-card";

    addCard.innerHTML = `
        <h2>➕</h2>
        <h3>Add Another Category</h3>
    `;

    addCard.addEventListener("click", addCategory);
    categoryList.appendChild(addCard);
}

showCategories();
