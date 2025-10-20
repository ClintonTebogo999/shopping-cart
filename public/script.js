// Get DOM elements
const productsContainer = document.querySelector(".items");
const cartContainer = document.querySelector(".cart");
const logoutBtn = document.getElementById("logout-btn");

// Check if user is logged in
if (!sessionStorage.getItem("userId")) {
  window.location.href = "login.html";
}

// Helper function to create elements
function createEl(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

// Load and display products
fetch("http://localhost:3000/products")
  .then((res) => res.json())
  .then((products) => {
    productsContainer.innerHTML = "";
    products.forEach((product) => {
      const card = createEl("div", "product");
      card.appendChild(createEl("h3", "product-title", product.name));
      card.appendChild(createEl("p", "product-price", `R${product.price}`));

      const btn = createEl("button", "add-btn", "Add to Cart");
      btn.addEventListener("click", () => addToCart(product.id));
      card.appendChild(btn);

      productsContainer.appendChild(card);
    });
  });

// Add item to cart
function addToCart(productId) {
  fetch("http://localhost:3000/cart", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ product_id: productId, quantity: 1 }),
  })
    .then((res) => res.json())
    .then((data) => {
      alert(data.message);
      loadCart();
    });
}

// Load and display cart
function loadCart() {
  fetch("http://localhost:3000/cart")
    .then((res) => res.json())
    .then((items) => {
      cartContainer.innerHTML = "";

      if (!items || items.length === 0) {
        cartContainer.appendChild(
          createEl("p", "cart-empty", "Your cart is empty.")
        );
        return;
      }

      const list = createEl("div", "cart-list");
      let totalCost = 0;

      items.forEach((item) => {
        totalCost += parseFloat(item.total);

        const itemEl = createEl("div", "cart-item");

        // Left side: name and price
        const left = createEl("div", "cart-item-left");
        left.appendChild(createEl("h4", "cart-item-name", item.name));
        left.appendChild(createEl("p", "cart-item-price", `R${item.price}`));

        // Right side: quantity controls and total
        const right = createEl("div", "cart-item-right");

        // Quantity controls
        const qtyControls = createEl("div", "cart-qty");
        const decrBtn = createEl("button", "qty-btn qty-decr", "−");
        const qtyValue = createEl("span", "qty-value", item.quantity);
        const incrBtn = createEl("button", "qty-btn qty-incr", "+");

        decrBtn.addEventListener("click", () =>
          updateQuantity(item.id, item.quantity - 1)
        );
        incrBtn.addEventListener("click", () =>
          updateQuantity(item.id, item.quantity + 1)
        );

        qtyControls.append(decrBtn, qtyValue, incrBtn);

        // Remove button
        const removeBtn = createEl("button", "remove-btn", "Remove");
        removeBtn.addEventListener("click", () => removeItem(item.id));

        // Item total
        const itemTotal = createEl("p", "cart-item-total", `R${item.total}`);

        right.append(qtyControls, removeBtn, itemTotal);
        itemEl.append(left, right);
        list.appendChild(itemEl);
      });

      // Display total
      const totalEl = createEl(
        "h3",
        "cart-total",
        `Cart Total: R${totalCost.toFixed(2)}`
      );
      cartContainer.append(list, totalEl);
    })
    .catch(() => {
      cartContainer.innerHTML = "<p class='cart-error'>Unable to load cart</p>";
    });
}

// Update item quantity
function updateQuantity(id, newQty) {
  if (newQty <= 0) {
    removeItem(id);
    return;
  }

  fetch(`http://localhost:3000/cart/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ quantity: newQty }),
  })
    .then((res) => res.json())
    .then(() => loadCart());
}

// Remove item from cart
function removeItem(id) {
  fetch(`http://localhost:3000/cart/${id}`, {
    method: "DELETE",
  })
    .then((res) => res.json())
    .then(() => loadCart());
}

// Logout function
logoutBtn.addEventListener("click", () => {
  sessionStorage.removeItem("userId");
  window.location.href = "login.html";
});

// Initial load
loadCart();
