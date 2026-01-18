const username = document.getElementById("username");
const password = document.getElementById("password");
const msg = document.getElementById("msg");

let users = JSON.parse(localStorage.getItem("users")) || {};

// ✅ Signup
document.getElementById("signupBtn").addEventListener("click", () => {
  const user = username.value.trim();
  const pass = password.value.trim();

  if (!user || !pass) {
    msg.innerText = "Please enter username & password!";
    return;
  }

  if (users[user]) {
    msg.innerText = "User already exists! Please login.";
    return;
  }

  users[user] = pass;
  localStorage.setItem("users", JSON.stringify(users));

  msg.style.color = "green";
  msg.innerText = "Signup Successful ✅ Now login!";
});

// ✅ Login
document.getElementById("loginBtn").addEventListener("click", () => {
  const user = username.value.trim();
  const pass = password.value.trim();

  if (!user || !pass) {
    msg.innerText = "Please enter username & password!";
    return;
  }

  if (users[user] && users[user] === pass) {
    localStorage.setItem("loggedInUser", user);
    msg.style.color = "green";
    msg.innerText = "Login successful ✅";
    setTimeout(() => {
      window.location.href = "index.html";
    }, 800);
  } else {
    msg.style.color = "red";
    msg.innerText = "Wrong username or password ❌";
  }
});