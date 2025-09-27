// Helper: Get users from localStorage
function getUsers() {
  return JSON.parse(localStorage.getItem("users")) || [];
}

// Helper: Save users
function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

// Registration
document.addEventListener("DOMContentLoaded", () => {
  const regForm = document.getElementById("registerForm");
  if (regForm) {
    regForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const username = document.getElementById("username").value.trim();
      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value.trim();

      let users = getUsers();

      // Check duplicate email
      if (users.find(u => u.email === email)) {
        alert("Email already registered!");
        return;
      }

      const newUser = {
        username,
        email,
        password,
        bio: "",
        profilePic: "",
        followers: [],
        following: []
      };

      users.push(newUser);
      saveUsers(users);

      alert("Registration successful! Please login.");
      window.location.href = "login.html";
    });
  }
});
