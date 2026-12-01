protegerPagina("admin");

const nombresPeriodo = {
    daily: "☀️ Diario",
    weekly: "🌗 Semanal",
    monthly: "🌕 Mensual"
};

let indiceEditando = null;

function obtenerConsejos() {
    return JSON.parse(localStorage.getItem("consejosAdmin")) || [];
}

function guardarConsejos(lista) {
    localStorage.setItem("consejosAdmin", JSON.stringify(lista));
}

function mostrarTabla() {
    const lista = obtenerConsejos();
    const filtro = document.getElementById("filtroSigno")?.value || "";
    const tbody = document.getElementById("tablaConsejos");

    const listaFiltrada = filtro
        ? lista.filter(item => item.signo === filtro)
        : lista;

    if (listaFiltrada.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4" class="text-center py-4">🌙 No hay consejos registrados para mostrar.</td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = listaFiltrada.map(item => {
        const indiceReal = lista.indexOf(item);
        const periodoTexto = nombresPeriodo[item.periodo || "daily"] || item.periodo;

        return `
            <tr>
                <td>${item.signo}</td>
                <td>${periodoTexto}</td>
                <td>${item.consejo}</td>
                <td class="text-end">
                    <button type="button" class="btn btn-warning btn-sm me-1" onclick="prepararEdicion(${indiceReal})">
                        ✏️ Editar
                    </button>
                    <button type="button" class="btn btn-danger btn-sm" onclick="eliminarConsejo(${indiceReal})">
                        🗑️ Eliminar
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}

function prepararEdicion(indice) {
    const lista = obtenerConsejos();
    const item = lista[indice];
    if (!item) return;

    indiceEditando = indice;
    document.getElementById("signoConsejo").value = item.signo;
    document.getElementById("periodoConsejo").value = item.periodo || "daily";
    document.getElementById("textoConsejo").value = item.consejo;

    document.getElementById("btnGuardarConsejo").textContent = "💾 Guardar";
    document.getElementById("btnCancelarEdicion").classList.remove("d-none");
}

function cancelarEdicion() {
    indiceEditando = null;
    document.getElementById("formConsejo").reset();
    document.getElementById("btnGuardarConsejo").textContent = "+ Agregar";
    document.getElementById("btnCancelarEdicion").classList.add("d-none");
}

function eliminarConsejo(indice) {
    const lista = obtenerConsejos();
    lista.splice(indice, 1);
    guardarConsejos(lista);

    if (indiceEditando === indice) {
        cancelarEdicion();
    }
    mostrarTabla();
}

document.getElementById("formConsejo").addEventListener("submit", (e) => {
    e.preventDefault();

    const signo = document.getElementById("signoConsejo").value;
    const periodo = document.getElementById("periodoConsejo").value;
    const consejo = document.getElementById("textoConsejo").value.trim();
    if (!consejo) return;

    const lista = obtenerConsejos();

    if (indiceEditando !== null) {
        lista[indiceEditando] = { signo, periodo, consejo };
        cancelarEdicion();
    } else {
        lista.push({ signo, periodo, consejo });
        document.getElementById("textoConsejo").value = "";
    }

    guardarConsejos(lista);
    mostrarTabla();
});

document.getElementById("btnCancelarEdicion").addEventListener("click", cancelarEdicion);
document.getElementById("filtroSigno").addEventListener("change", mostrarTabla);

document.getElementById("limpiarCacheBtn").addEventListener("click", () => {
    localStorage.removeItem("traduccionesHoroscopo");
    alert("🧹 Caché de traducciones limpiada.");
});

document.getElementById("cerrarSesionBtn")?.addEventListener("click", () => {
    sessionStorage.clear();
    window.location.href = "login.html"; // Cambia a "login.html" si tu archivo se llama así
});

mostrarTabla();