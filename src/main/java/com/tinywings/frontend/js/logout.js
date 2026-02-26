function logout() {
  localStorage.removeItem("token");
  window.location.href = "login.html";
}
const token = localStorage.getItem("token");

if (!token) {
  window.location.href = "login.html";
}
