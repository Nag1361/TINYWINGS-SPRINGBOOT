async function fetchWithAuth(url, options = {}) {
    const token = getToken();

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    const headers = {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + token,
        ...(options.headers || {})
    };

    const response = await fetch(API_BASE_URL + url, {
        ...options,
        headers
    });

    if (response.status === 401 || response.status === 403) {
        logout();
        return;
    }

    return response.text(); // 👈 backend returns String
}
