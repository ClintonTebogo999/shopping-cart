// User registration function
function register() {
  const username = document.getElementById("reg-username").value;
  const password = document.getElementById("reg-password").value;

  // Validate input
  if (!username || !password) {
    alert("Please enter username and password.");
    return;
  }

  // Send registration request to server
  fetch("http://localhost:3000/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  })
    .then((res) => res.json())
    .then((data) => alert(data.message));
}

// User login function
function login() {
  const username = document.getElementById("login-username").value;
  const password = document.getElementById("login-password").value;

  // Send login request to server
  fetch("http://localhost:3000/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  })
    .then((res) => {
      if (!res.ok) throw new Error("Invalid credentials");
      return res.json();
    })
    .then((data) => {
      alert(data.message);
      sessionStorage.setItem("userId", data.userId); // Store user ID
      window.location.href = "index.html"; // Redirect to main page
    })
    .catch((err) => alert(err.message));
}

// Show login form, hide register form
function showLogin() {
  document.querySelector(".register").classList.add("hidden");
  document.querySelector(".register").classList.remove("visible");

  document.querySelector(".login").classList.remove("hidden");
  document.querySelector(".login").classList.add("visible");

  document.getElementById("login-username").focus();
}

// Show register form, hide login form
function showRegister() {
  document.querySelector(".login").classList.add("hidden");
  document.querySelector(".login").classList.remove("visible");

  document.querySelector(".register").classList.remove("hidden");
  document.querySelector(".register").classList.add("visible");

  document.getElementById("reg-username").focus();
}

// Initialize page - show login form by default
document.addEventListener("DOMContentLoaded", () => {
  document.querySelector(".login").classList.add("visible");
  document.querySelector(".register").classList.add("hidden");
});
