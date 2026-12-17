
const productForm = document.getElementById("productForm");

productForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("name").value;
    const company = document.getElementById("company").value;
    const purchase = document.getElementById("purchase").value;
    const retail = document.getElementById("retail").value;
    const wholesale = document.getElementById("wholesale").value;
    const stock = document.getElementById("stock").value;

    const table = document.getElementById("productList");

    const row = table.insertRow();

    row.insertCell(0).innerText = name;
    row.insertCell(1).innerText = company;
    row.insertCell(2).innerText = purchase;
    row.insertCell(3).innerText = retail;
    row.insertCell(4).innerText = wholesale;
    row.insertCell(5).innerText = stock;

    productForm.reset();

});
