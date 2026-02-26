document.addEventListener("DOMContentLoaded", async () => {

    // 🔐 Step 1: Login check
    if (!isLoggedIn()) {
        window.location.href = "login.html";
        return;
    }

    try {
        // 🔗 Step 2: Call backend
        const response = await fetchWithAuth("/auth/test");

        // 🖥️ Step 3: Show data
        document.getElementById("welcomeText").innerText = response;

    } catch (err) {
        console.error(err);
        document.getElementById("welcomeText").innerText =
            "Something went wrong 😢";
    }
});
