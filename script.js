console.log("Flower shop javascript connected!");
// Load saved cart from LocalStorage, or initialize empty array if none exists
let cart = JSON.parse(localStorage.getItem("flowerShopCart")) || [];

// DOM Element references
const toastContainer = document.getElementById("toast-container");
const cartIcon = document.getElementById("cart-icon");
const cartContainer = document.getElementById("cart-container");
const cartCountElement = document.getElementById("cart-count");
const cartItemsElement = document.getElementById("cart-items");
const cartTotalPriceElement = document.getElementById("cart-total-price");
const addToCartButtons = document.querySelectorAll(".cart-btn");

// Toggle Cart visibility on icon click
cartIcon.addEventListener("click", (e) => {
    e.preventDefault();
    cartContainer.classList.toggle("active");
});

// Save cart array to browser's LocalStorage
function saveCart() {
    localStorage.setItem("flowerShopCart", JSON.stringify(cart));
}

// Render cart UI elements and calculate total
function updateCartUI() {
    // 1. Update Badge Count (Sum of all item quantities)
    const totalCount = cart.reduce((total, item) => total + item.quantity, 0);
    cartCountElement.innerText = totalCount;

    // 2. Clear current items list
    cartItemsElement.innerHTML = "";

    if (cart.length === 0) {
        cartItemsElement.innerHTML = '<p class="empty-msg">Your cart is currently empty.</p>';
        cartTotalPriceElement.innerText = "₹0";
        return;
    }

    let grandTotal = 0;

    // 3. Render each item in the cart
    cart.forEach((item, index) => {
        // Extract numeric value from price string (e.g. "₹450" -> 450)
        const itemPriceNum = parseInt(item.price.replace(/[^\d]/g, ""), 10) || 0;
        const itemSubtotal = itemPriceNum * item.quantity;
        grandTotal += itemSubtotal;

        const cartItemDiv = document.createElement("div");
        cartItemDiv.classList.add("cart-item");
        cartItemDiv.innerHTML = `
            <div class="cart-item-details">
                <div class="cart-item-title">${item.title}</div>
                <div class="cart-item-price">${item.price} x ${item.quantity} = ₹${itemSubtotal}</div>
                <div class="cart-quantity-controls">
                    <button onclick="changeQuantity(${index}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="changeQuantity(${index}, 1)">+</button>
                </div>
            </div>
            <i class="fas fa-trash remove-btn" onclick="removeItem(${index})"></i>
        `;
        cartItemsElement.appendChild(cartItemDiv);
    });

    // 4. Update grand total display
    cartTotalPriceElement.innerText = `₹${grandTotal}`;
}

// Add product to cart
addToCartButtons.forEach((button) => {
    button.addEventListener("click", (event) => {
        event.preventDefault();

        const productBox = button.closest(".box");
        const title = productBox.querySelector("h3").innerText;
        const priceText = productBox.querySelector(".price").childNodes[0].nodeValue.trim();

        // Check if item already exists in cart
        const existingItem = cart.find((item) => item.title === title);

        

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                title: title,
                price: priceText,
                quantity: 1
            });
        }

        saveCart();
updateCartUI();
showToast(`${title} added to cart!`);
cartContainer.classList.add("active"); // Automatically open cart when item is added
    });
});

// Change Item Quantity
window.changeQuantity = function(index, change) {
    cart[index].quantity += change;
    if (cart[index].quantity <= 0) {
        cart.splice(index, 1); // Remove if quantity reaches 0
    }
    saveCart();
    updateCartUI();
};

// Remove Item from Cart
window.removeItem = function(index) {
    cart.splice(index, 1);
    saveCart();
    updateCartUI();
};

// Initial Render on Page Load
updateCartUI();

// Function to show toast notification
function showToast(message) {
    const toast = document.createElement("div");
    toast.classList.add("toast");
    toast.innerHTML = `<i class="fas fa-check-circle" style="color: var(--pink);"></i> ${message}`;
    
    toastContainer.appendChild(toast);

    // Remove toast after 3 seconds
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// Select Search & Filter Elements
const searchInput = document.getElementById("search-input");
const priceFilter = document.getElementById("price-filter");
const productBoxes = document.querySelectorAll(".products .box-container .box");

// Function to filter products based on search term and price selection
function filterProducts() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedPrice = priceFilter.value;

    productBoxes.forEach((box) => {
        // Extract product title
        const title = box.querySelector("h3").innerText.toLowerCase();

        // Extract numeric price value
        const priceText = box.querySelector(".price").childNodes[0].nodeValue.trim();
        const priceNum = parseInt(priceText.replace(/[^\d]/g, ""), 10) || 0;

        // Check search match
        const matchesSearch = title.includes(searchTerm);

        // Check price range match
        let matchesPrice = false;
        if (selectedPrice === "all") {
            matchesPrice = true;
        } else if (selectedPrice === "under500" && priceNum < 500) {
            matchesPrice = true;
        } else if (selectedPrice === "500to700" && priceNum >= 500 && priceNum <= 700) {
            matchesPrice = true;
        } else if (selectedPrice === "above700" && priceNum > 700) {
            matchesPrice = true;
        }

        // Show product box if both criteria pass, otherwise hide it
        if (matchesSearch && matchesPrice) {
            box.style.display = "block";
        } else {
            box.style.display = "none";
        }
    });
}

// Attach event listeners for real-time typing and dropdown changes
if (searchInput && priceFilter) {
    searchInput.addEventListener("input", filterProducts);
    priceFilter.addEventListener("change", filterProducts);
}
// Select Modal Elements
const checkoutBtn = document.querySelector(".checkout-btn");
const checkoutModal = document.getElementById("checkout-modal");
const closeModalBtn = document.getElementById("close-modal");
const checkoutForm = document.getElementById("checkout-form");
const modalTotalPrice = document.getElementById("modal-total-price");

// Open Modal when Checkout button is clicked
if (checkoutBtn) {
    checkoutBtn.addEventListener("click", (e) => {
        e.preventDefault();
        
        if (cart.length === 0) {
            showToast("Your cart is empty!");
            return;
        }

        // Update modal total price text
        modalTotalPrice.innerText = cartTotalPriceElement.innerText;
        
        // Hide cart dropdown and show modal
        cartContainer.classList.remove("active");
        checkoutModal.classList.add("active");
    });
}

// Close Modal when 'X' is clicked
if (closeModalBtn) {
    closeModalBtn.addEventListener("click", () => {
        checkoutModal.classList.remove("active");
    });
}

// Handle Form Submission & Save Order to MongoDB
if (checkoutForm) {
    checkoutForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const name = document.getElementById("cust-name").value;
        const phone = document.getElementById("cust-phone").value;
        const address = document.getElementById("cust-address").value;
        const totalPrice = modalTotalPrice.innerText;

        // Prepare order data
        const orderData = {
            customerName: name,
            phone: phone,
            address: address,
            totalPrice: totalPrice
        };

        try {
            // Send order to backend
            const response = await fetch("https://flower-shop-backend-dmz2.onrender.com/api/orders", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(orderData)
            });

            const result = await response.json();

            if (response.ok) {
                showToast(`Thank you, ${name}! Order placed and saved successfully.`);

                // Clear cart
                cart = [];
                saveCart();
                updateCartUI();

                // Reset form and close modal
                checkoutForm.reset();
                checkoutModal.classList.remove("active");

            } else {
                showToast("Failed to place order: " + result.error);
            }

        } catch (error) {
            console.error("Backend connection error:", error);
            showToast("Unable to connect to server. Please try again.");
        }
    });
}// Auth Elements
const userBtn = document.getElementById("user-btn");
const authModal = document.getElementById("auth-modal");
const closeAuthModal = document.getElementById("close-auth-modal");

const loginBox = document.getElementById("login-box");
const registerBox = document.getElementById("register-box");
const showRegister = document.getElementById("show-register");
const showLogin = document.getElementById("show-login");

const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");

// Toggle Auth Modal
if (userBtn) {
    userBtn.addEventListener("click", (e) => {
        e.preventDefault();
        const savedUser = JSON.parse(localStorage.getItem("user"));
        if (savedUser) {
            if (confirm(`Logged in as ${savedUser.name}. Do you want to Sign Out?`)) {
                localStorage.removeItem("authToken");
                localStorage.removeItem("user");
                showToast("Signed out successfully.");
            }
        } else {
            authModal.classList.add("active");
        }
    });
}

if (closeAuthModal) {
    closeAuthModal.addEventListener("click", () => {
        authModal.classList.remove("active");
    });
}

// Switch between Login and Register views
if (showRegister && showLogin) {
    showRegister.addEventListener("click", (e) => {
        e.preventDefault();
        loginBox.style.display = "none";
        registerBox.style.display = "block";
    });

    showLogin.addEventListener("click", (e) => {
        e.preventDefault();
        registerBox.style.display = "none";
        loginBox.style.display = "block";
    });
}

// Submit Register Form
if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = document.getElementById("reg-name").value;
        const email = document.getElementById("reg-email").value;
        const password = document.getElementById("reg-password").value;

        try {
            const res = await fetch("https://flower-shop-backend-dmz2.onrender.com/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password })
            });
            const data = await res.json();

            

                if (res.ok) {
                showToast("Registration successful! Please sign in.");
                registerForm.reset();
                registerBox.style.display = "none";
                loginBox.style.display = "block";
            }
             else {
                showToast("Error: " + data.error);
            }
        } catch (err) {
            showToast("Server error. Check backend connection.");
        }
    });
}

// Submit Login Form
if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = document.getElementById("login-email").value;
        const password = document.getElementById("login-password").value;

        try {
            const res = await fetch("https://flower-shop-backend-dmz2.onrender.com/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();

            if (res.ok) {
                localStorage.setItem("authToken", data.token);
                localStorage.setItem("user", JSON.stringify(data.user));
                showToast(`Welcome back, ${data.user.name}!`);
                loginForm.reset();
                authModal.classList.remove("active");
            } else {
                showToast("Login failed: " + data.error);
            }
        } catch (err) {
            showToast("Server error. Check backend connection.");
        }
    });
}
// Submit Contact Us Form
const contactForm = document.getElementById("contact-form");

if (contactForm) {
    contactForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const name = document.getElementById("contact-name").value;
        const email = document.getElementById("contact-email").value;
        const phone = document.getElementById("contact-phone").value;
        const message = document.getElementById("contact-message").value;

        try {
            const res = await fetch("https://flower-shop-backend-dmz2.onrender.com/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, phone, message })
            });
            const data = await res.json();

            if (res.ok) {
                showToast("Thank you! Your message has been sent.");
                contactForm.reset();
            } else {
                showToast("Error: " + data.error);
            }
        } catch (err) {
            showToast("Server error. Check backend connection.");
        }
    });
}