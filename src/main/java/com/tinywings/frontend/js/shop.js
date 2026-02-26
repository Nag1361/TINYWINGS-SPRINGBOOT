const token = localStorage.getItem("token");

if (!token) {
  window.location.href = "login.html";
}
async function loadProducts() {
  const res = await apiGet("/shop/products");
  const data = await res.json();
  console.log(data);
}
