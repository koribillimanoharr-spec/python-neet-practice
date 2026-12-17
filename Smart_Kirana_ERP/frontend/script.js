

// Select all navigation buttons
const buttons = document.querySelectorAll("nav button");

// Add click action to every button
buttons.forEach(function(button) {

    button.addEventListener("click", function() {

        alert("You clicked: " + button.innerText);

    });

});
