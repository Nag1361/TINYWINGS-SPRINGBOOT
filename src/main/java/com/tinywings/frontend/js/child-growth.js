const token = localStorage.getItem("token");

if (!token) {
  window.location.href = "login.html";
}
async function loadGrowthData() {
  const res = await apiGet("/child/growth");
  const data = await res.json();
  console.log(data);
}
