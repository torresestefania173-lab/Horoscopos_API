// Valida login y guarda sesión en sessionStorage
const loginForm = document.getElementById("loginForm");
if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const user = document.getElementById("usuario").value.trim();
        const pass = document.getElementById("clave").value.trim();
        const mensaje = document.getElementById("mensaje");

        if (user === "admin" && pass === "1234") {
            sessionStorage.setItem("usuario", user);
            sessionStorage.setItem("rol", "admin");
            window.location.href = "admin.html";
        } else if (user === "usuario" && pass === "1234") {
            sessionStorage.setItem("usuario", user);
            sessionStorage.setItem("rol", "usuario");
            window.location.href = "horoscopos.html";
        } else {
            mensaje.textContent = "Usuario o contraseña incorrectos";
        }
    });
}

// Revisa sesión y activa botón cerrar sesión
function protegerPagina(rolNecesario) {
    const user = sessionStorage.getItem("usuario");
    const rol = sessionStorage.getItem("rol");

    if (!user || rol !== rolNecesario) {
        window.location.href = "login.html";
        return;
    }

    const etiqueta = document.getElementById("usuario");
    if (etiqueta) etiqueta.textContent = user;

    const btnCerrar = document.getElementById("cerrarSesion");
    if (btnCerrar) {
        btnCerrar.addEventListener("click", () => {
            sessionStorage.clear();
            window.location.href = "login.html";
        });
    }
}