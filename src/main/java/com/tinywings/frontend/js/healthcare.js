async function loadHealthTips() {
  const res = await apiGet("/healthcare/tips");
  const data = await res.json();
  console.log(data);
}
