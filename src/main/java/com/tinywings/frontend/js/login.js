document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("loginForm");
    const errorMsg = document.getElementById("errorMsg");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const username = document.getElementById("username").value;
        const password = document.getElementById("password").value;

        try {
            const token = await loginUser(username, password);

            // Save token in browser
            localStorage.setItem("jwtToken", token);
            localStorage.setItem("username", username);

            // Redirect to home page
            window.location.href = "home.html";

        } catch (error) {
            errorMsg.innerText = "Login failed. Check username/password.";
        }
    });
});
