const token = localStorage.getItem("token");

if (!token) {
  window.location.href = "login.html";
}
async function loadProfile() {
  const res = await apiGet("/user/profile");
  const data = await res.json();
  console.log(data);
}
