protegerPagina("usuario");

const nombresEs = {
    aries: "Aries", taurus: "Tauro", gemini: "Géminis", cancer: "Cáncer",
    leo: "Leo", virgo: "Virgo", libra: "Libra", scorpio: "Escorpio",
    sagittarius: "Sagitario", capricorn: "Capricornio", aquarius: "Acuario", pisces: "Piscis"
};

const simbolosSignos = {
    aries: "♈", taurus: "♉", gemini: "♊", cancer: "♋",
    leo: "♌", virgo: "♍", libra: "♎", scorpio: "♏",
    sagittarius: "♐", capricorn: "♑", aquarius: "♒", pisces: "♓"
};

const elementos = {
    aries: "Fuego", leo: "Fuego", sagittarius: "Fuego",
    taurus: "Tierra", virgo: "Tierra", capricorn: "Tierra",
    gemini: "Aire", libra: "Aire", aquarius: "Aire",
    cancer: "Agua", scorpio: "Agua", pisces: "Agua"
};

const emojiElemento = {
    Fuego: "🔥",
    Tierra: "🌿",
    Aire: "🌬️",
    Agua: "💧"
};

// Traduce con MyMemory usando caché por fecha en localStorage y respaldo si se acaba el cupo
async function traducirAEspanol(textoIngles, claveBase) {
    if (!textoIngles) return "";

    const fecha = new Date().toISOString().slice(0, 10);
    const clave = `${claveBase}_${fecha}`;
    const cache = JSON.parse(localStorage.getItem("traduccionesHoroscopo")) || {};

    if (cache[clave] && cache[clave].original === textoIngles) {
        return cache[clave].traducido;
    }

    const trozos = [];
    for (let i = 0; i < textoIngles.length; i += 400) {
        trozos.push(textoIngles.slice(i, i + 400));
    }

    let textoFinal = "";
    let cupoAgotado = false;

    for (const parte of trozos) {
        if (cupoAgotado) {
            textoFinal += parte + " ";
            continue;
        }

        try {
            const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(parte)}&langpair=en|es`);
            const data = await res.json();
            const traducido = data.responseData?.translatedText || "";

            if (
                !traducido ||
                traducido.includes("QUERY LENGTH LIMIT EXCEEDED") ||
                traducido.includes("MYMEMORY WARNING")
            ) {
                cupoAgotado = true;
                textoFinal += parte + " ";
            } else {
                textoFinal += traducido + " ";
            }
        } catch {
            cupoAgotado = true;
            textoFinal += parte + " ";
        }
    }

    const resultadoLimpio = textoFinal.trim();

    if (!cupoAgotado && resultadoLimpio) {
        cache[clave] = { original: textoIngles, traducido: resultadoLimpio };
        localStorage.setItem("traduccionesHoroscopo", JSON.stringify(cache));
    }

    return resultadoLimpio;
}

// 1 y 2: Consulta la API según signo y periodo (diario, semanal o mensual)
async function consultarHoroscopo() {
    const signo = document.getElementById("signoSelect").value;
    const periodo = document.getElementById("periodoSelect").value;
    const resultado = document.getElementById("resultado");

    resultado.innerHTML = `<div class="card card-mistica p-4 shadow"><p class="mb-0">✨ Consultando las estrellas...</p></div>`;

    try {
        const res = await fetch(`https://freehoroscopeapi.com/api/v1/get-horoscope/${periodo}?sign=${signo}`);
        const data = await res.json();
        const textoIngles = data.data?.horoscope || data.horoscope || "Sin lectura disponible.";
        const textoMostrado = await traducirAEspanol(textoIngles, `${signo}_${periodo}`);

        // Muestra consejos agregados por el administrador en localStorage para ese signo y periodo
        const consejosAdmin = JSON.parse(localStorage.getItem("consejosAdmin")) || [];
        const extras = consejosAdmin.filter(
            c => c.signo.toLowerCase() === nombresEs[signo].toLowerCase() && (c.periodo || "daily") === periodo
        );
        const htmlExtras = extras.length > 0
            ? `<hr style="border-color: rgba(167,139,250,0.3);"><h6 style="color: #c4b5fd;">✨ Consejo Astral:</h6>` +
              extras.map(e => `<p class="mb-1" style="color: #93c5fd;">✦ ${e.consejo}</p>`).join("")
            : "";

        const elem = elementos[signo];

        resultado.innerHTML = `
            <div class="card card-mistica p-4 shadow">
                <h3>${simbolosSignos[signo]} ${nombresEs[signo]} <span class="badge bg-primary fs-6">${emojiElemento[elem]} ${elem}</span></h3>
                <p class="mt-3" style="line-height: 1.7;">${textoMostrado}</p>
                ${htmlExtras}
            </div>
        `;
    } catch (error) {
        resultado.innerHTML = `<div class="alert alert-danger">🌌 Error al conectar con la API.</div>`;
    }
}

// 3: Detectar signo por fecha de nacimiento
document.getElementById("detectarBtn").addEventListener("click", () => {
    const fecha = document.getElementById("fechaNac").value;
    if (!fecha) return alert("🌙 Elige una fecha de nacimiento");

    const [, mes, dia] = fecha.split("-").map(Number);
    let signo = "aries";

    if ((mes === 3 && dia >= 21) || (mes === 4 && dia <= 19)) signo = "aries";
    else if ((mes === 4 && dia >= 20) || (mes === 5 && dia <= 20)) signo = "taurus";
    else if ((mes === 5 && dia >= 21) || (mes === 6 && dia <= 20)) signo = "gemini";
    else if ((mes === 6 && dia >= 21) || (mes === 7 && dia <= 22)) signo = "cancer";
    else if ((mes === 7 && dia >= 23) || (mes === 8 && dia <= 22)) signo = "leo";
    else if ((mes === 8 && dia >= 23) || (mes === 9 && dia <= 22)) signo = "virgo";
    else if ((mes === 9 && dia >= 23) || (mes === 10 && dia <= 22)) signo = "libra";
    else if ((mes === 10 && dia >= 23) || (mes === 11 && dia <= 21)) signo = "scorpio";
    else if ((mes === 11 && dia >= 22) || (mes === 12 && dia <= 21)) signo = "sagittarius";
    else if ((mes === 12 && dia >= 22) || (mes === 1 && dia <= 19)) signo = "capricorn";
    else if ((mes === 1 && dia >= 20) || (mes === 2 && dia <= 18)) signo = "aquarius";
    else signo = "pisces";

    document.getElementById("signoSelect").value = signo;
    consultarHoroscopo();
});

// 4: Explorar signos agrupados por Fuego, Tierra, Aire o Agua
document.getElementById("elementoSelect").addEventListener("change", () => {
    const elem = document.getElementById("elementoSelect").value;
    const resultado = document.getElementById("resultado");
    if (!elem) return consultarHoroscopo();

    const lista = Object.keys(elementos).filter(s => elementos[s] === elem);
    resultado.innerHTML = `
        <div class="card card-mistica p-4 shadow">
            <h4>${emojiElemento[elem]} Signos de ${elem}</h4>
            <div class="row g-2 mt-2">
                ${lista.map(s => `
                    <div class="col-md-4">
                        <button class="btn btn-outline-light w-100" onclick="elegirDesdeElemento('${s}')">${simbolosSignos[s]} ${nombresEs[s]}</button>
                    </div>
                `).join("")}
            </div>
        </div>
    `;
});

function elegirDesdeElemento(signo) {
    document.getElementById("signoSelect").value = signo;
    document.getElementById("elementoSelect").value = "";
    consultarHoroscopo();
}

// 5: Guardar, ver y consultar el signo guardado en localStorage
function actualizarSignoGuardado() {
    const guardado = localStorage.getItem("miSigno");
    const elem = elementos[guardado];
    document.getElementById("signoGuardadoTexto").textContent =
        guardado ? `${simbolosSignos[guardado]} ${nombresEs[guardado]} (${emojiElemento[elem]} ${elem})` : "Ninguno todavía";
}

document.getElementById("guardarSignoBtn").addEventListener("click", () => {
    const signo = document.getElementById("signoSelect").value;
    localStorage.setItem("miSigno", signo);
    actualizarSignoGuardado();
    alert("✨ Guardaste tu signo: " + simbolosSignos[signo] + " " + nombresEs[signo]);
});

document.getElementById("verGuardadoBtn").addEventListener("click", () => {
    const guardado = localStorage.getItem("miSigno");
    if (!guardado) return alert("🌙 Aún no has guardado ningún signo.");
    document.getElementById("signoSelect").value = guardado;
    consultarHoroscopo();
});

document.getElementById("consultarBtn").addEventListener("click", consultarHoroscopo);

actualizarSignoGuardado();
consultarHoroscopo();