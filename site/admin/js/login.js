// Login demonstrativo para apresentação acadêmica.
// Não substitui autenticação real no backend.
const form = document.getElementById("login-form");
const error = document.getElementById("login-error");

form.addEventListener("submit", (evento) => {
    evento.preventDefault();

    const usuario = document.getElementById("username").value.trim();
    const senha = document.getElementById("password").value;

    if (usuario === "admin" && senha === "gm2026") {
        sessionStorage.setItem("gmAdminDemo", "true");
        window.location.href = "dashboard.html";
    } else {
        error.textContent = "Usuário ou senha incorretos.";
    }
});
