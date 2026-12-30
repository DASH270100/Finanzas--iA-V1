// Finanzas IA · Comidas — pantalla aparte (comidas.html). Se entra con el botón «Comidas» del inicio.
// Usa la misma sesión que la app. El permiso lo revisa el Apps Script (archivo «Comidas»): solo el administrador.
"use strict";

(() => {

    const API_URL = "https://script.google.com/macros/s/AKfycbyfEWrjGVOfzTpDpLri3TFVsgeU9cxBVBmQDE1JJHCIO50gqsjXTy7-4k5G9YYiPawWsA/exec";

    const $ = (id) => document.getElementById(id);

    let lista = [], metas = null, diario = [], pesoInicial = 0, dia = null, platos = [], borrador = null, porBorrar = "", destinoFoto = "plato", ocupado = false, tAviso = null;

    // ---------- Utilidades ----------

    const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };

    const red = (n) => Math.round(num(n));

    const soles = (n) => "S/ " + num(n).toFixed(2);

    const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

    const dos = (n) => String(n).padStart(2, "0");

    const fecha = (d) => dos(d.getDate()) + "/" + dos(d.getMonth() + 1) + "/" + d.getFullYear();

    const suma = (l, k) => l.reduce((t, c) => t + num(c[k]), 0);

    const delDia = (f) => lista.filter((c) => c.fecha === f);

    const metaHoy = () => (metas && metas.proteina) || 100;

    const miles = (n) => red(n).toLocaleString("en-US");

    const aFecha = (t) => { const [d, m, a] = t.split("/").map(Number); return new Date(a, m - 1, d); };

    const media = (l, k) => { const v = l.map((x) => x[k]).filter((x) => x > 0); return v.length ? (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) + " de 5" : "—"; };

    const sesion = () => { try { return localStorage.getItem("finanzasia_pin") || ""; } catch (e) { return ""; } };

    const porSol = (l) => { const c = l.filter((x) => x.precio > 0), g = suma(c, "precio"); return g ? (suma(c, "proteina") / g).toFixed(1) + " g" : "—"; };

    function decir(t, error) { $("estado").textContent = t || ""; $("estado").classList.toggle("error", !!error); }

    function avisar(t) { const a = $("aviso"); a.textContent = t; a.classList.add("ver"); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove("ver"), 3200); }

    async function api(accion, extra = {}) {

        let r;

        try {
            r = await fetch(API_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ accion, pin: sesion(), ...extra }) });
            if (!r.ok) throw new Error();
            r = await r.json();
        } catch (e) { throw new Error("No hay conexión. Inténtalo otra vez."); }

        if (r.ok) return r;

        // Sin sesión válida: se entra por la app de finanzas
        if (["PIN incorrecto", "ACCESO_PAUSADO", "CAMBIAR_CLAVE"].includes(r.error)) { location.replace("./"); throw new Error("Vuelve a entrar en Finanzas."); }

        throw new Error(r.error === "Acción desconocida" ? "Falta activar Comidas en Apps Script: la línea en Codigo.gs y una Nueva versión en Implementar." : r.error || "No se pudo completar.");

    }

    function recibir(r) { lista = r.comidas || []; metas = r.metas || null; diario = r.diario || []; pesoInicial = num(r.pesoInicial); pintar(); }

    async function trabajar(mensaje, tarea, enHoja) {

        if (ocupado) return;

        ocupado = true;

        document.body.classList.add("trabajando");

        const quietos = [...document.querySelectorAll("main button, dialog button")].filter((b) => !b.disabled);

        quietos.forEach((b) => { b.disabled = true; });

        if (enHoja) { const h = $("hojaEstado"); if (h) h.textContent = ""; } else { decir(mensaje); window.scrollTo({ top: 0 }); }

        try { await tarea(); decir(""); }
        catch (e) { const h = $("hojaEstado"); if (enHoja && h) h.textContent = e.message; else decir(e.message, true); }
        finally { ocupado = false; document.body.classList.remove("trabajando"); quietos.forEach((b) => { b.disabled = false; }); }

    }

    // ---------- Pantallas ----------

    function ir(nombre) {

        document.body.dataset.pantalla = nombre;

        document.querySelectorAll("[data-seccion]").forEach((s) => { s.hidden = s.dataset.seccion !== nombre; });

        document.querySelectorAll("nav [data-ir]").forEach((b) => { if (b.dataset.ir === nombre) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });

        if (!ocupado) decir("");

        window.scrollTo({ top: 0 });

    }

    const dato = (t, v) => `<div><dt>${t}</dt><dd>${v}</dd></div>`;

    function pintar() {

        const hoy = fecha(new Date()), f = dia || hoy, comidas = delDia(f), m = metaHoy();

        const p = red(suma(comidas, "proteina")), gasto = suma(comidas, "precio"), falta = m - p, kcal = red(suma(comidas, "calorias"));

        $("metaBtn").hidden = !metas;

        $("tituloDia").textContent = f === hoy ? "Hoy" : new Date(...f.split("/").reverse().map((x, i) => Number(x) - (i === 1 ? 1 : 0))).toLocaleDateString("es-PE", { weekday: "long" });

        $("prot").textContent = p;

        $("avance").style.strokeDasharray = `${Math.min(100, p / m * 100)} 100`;

        $("falta").textContent = falta > 0 ? `Faltan ${falta} g` : "Meta de proteína lista";

        // Las calorías son una referencia, no un castigo: pasarse no se marca en rojo
        const tope2 = metas ? metas.calorias : 0;

        $("avanceKcal").style.strokeDasharray = `${tope2 ? Math.min(100, kcal / tope2 * 100) : 0} 100`;

        $("kcalTxt").textContent = tope2 ? `${miles(kcal)} de ${miles(tope2)} kcal` : `${miles(kcal)} kcal`;

        const ahora = diario.find((x) => x.fecha === hoy) || {};

        $("animos").hidden = f !== hoy || !metas;

        ["energia", "animo"].forEach((k) => { $(k).innerHTML = [1, 2, 3, 4, 5].map((n) => `<button type="button" data-nota="${k}" data-valor="${n}" aria-pressed="${ahora[k] === n}">${n}</button>`).join(""); });

        const trozo = [`${p} g de proteína`, `${soles(gasto)} en comida`, falta > 0 ? `faltan ${falta} g` : "meta cumplida", `${miles(kcal)} kcal`].map((t) => `${t}<b>✦</b>`).join("");

        $("cinta").innerHTML = `<span>${trozo.repeat(6)}</span>`;

        $("datos").innerHTML = dato("Gastado", soles(gasto)) + dato("Por cada sol", porSol(comidas)) + dato("Carbos", red(suma(comidas, "carbohidratos")) + " g") + dato("Grasas", red(suma(comidas, "grasas")) + " g");

        $("listaTitulo").textContent = f === hoy ? "Lo que comiste" : "Lo que comiste ese día";

        $("lista").innerHTML = comidas.length ? [...comidas].reverse().map((c) => `
            <div class="fila"><div><strong>${esc(c.nombre)}</strong><small>${esc(c.hora)} · ${red(c.calorias)} kcal${c.precio ? " · " + soles(c.precio) : ""}</small></div>
            <b>${red(c.proteina)} g</b><button type="button" class="quitar${porBorrar === c.id ? " seguro" : ""}" data-borrar="${esc(c.id)}" aria-label="Borrar ${esc(c.nombre)}">${porBorrar === c.id ? "¿Seguro?" : "Borrar"}</button></div>`).join("")
            : '<p class="vacio">Nada todavía. Tómale una foto a tu plato o escribe qué comiste.</p>';

        // Lo que más repites
        const veces = new Map();

        lista.forEach((c) => { const k = c.nombre.toLowerCase(); veces.set(k, { n: (veces.get(k) || { n: 0 }).n + 1, c }); });

        const top = [...veces.values()].filter((v) => v.n > 1).sort((a, b) => b.n - a.n).slice(0, 6);

        $("frecuentes").hidden = !top.length;

        $("portadas").innerHTML = top.map((v) => `<button type="button" data-repetir="${esc(v.c.id)}"><strong>${esc(v.c.nombre)}</strong><span>${red(v.c.proteina)} g · ${v.n} veces</span></button>`).join("");

        // Semana
        const dias = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d; });

        const tot = dias.map((d) => red(suma(delDia(fecha(d)), "proteina"))), tope = Math.max(m, ...tot);

        $("barras").innerHTML = dias.map((d, i) => `<button type="button" data-dia="${fecha(d)}" aria-label="${d.toLocaleDateString("es-PE", { weekday: "long", day: "numeric" })}, ${tot[i]} gramos. Ver día"><b>${tot[i] || ""}</b><span><i class="${tot[i] >= m ? "llego" : ""}" style="height:${red(tot[i] / tope * 100)}%"></i></span><small>${"DLMMJVS"[d.getDay()]}</small></button>`).join("");

        const claves = new Set(dias.map(fecha)), sem = lista.filter((c) => claves.has(c.fecha)), con = tot.filter((t) => t > 0);

        $("datosSemana").innerHTML = dato("Promedio", (con.length ? red(con.reduce((a, b) => a + b, 0) / con.length) : 0) + " g") + dato("Con meta", tot.filter((t) => t >= m).length + " de 7") + dato("Gastado", soles(suma(sem, "precio"))) + dato("Por cada sol", porSol(sem));

        const dSem = diario.filter((x) => claves.has(x.fecha));

        $("datosAnimo").innerHTML = dato("Energía", media(dSem, "energia")) + dato("Conmigo mismo", media(dSem, "animo")) + dato("Movimiento", suma(dSem, "minutos") + " min");

        pintarPeso();

    }

    function pintarPeso() {

        const l = diario.filter((x) => x.peso > 0), ult = l.length ? l[l.length - 1] : null, peso = ult ? ult.peso : pesoInicial, obj = metas ? metas.peso : 0;

        $("pesoBtn").hidden = !metas;

        if (!peso) { $("pesoNum").textContent = "—"; $("pesoTxt").textContent = ""; $("pesoNota").textContent = ""; $("pesoGrafico").innerHTML = ""; return; }

        const bajo = Math.round((pesoInicial - peso) * 10) / 10, falta = Math.round((peso - obj) * 10) / 10;

        $("pesoNum").innerHTML = `${peso}<small>kg</small>`;

        $("pesoTxt").textContent = falta <= 0 ? `Llegaste a tu meta de ${obj} kg. Elige la siguiente en Metas.` : `Meta: ${obj} kg. ${bajo > 0 ? `Bajaste ${bajo} kg, te faltan ${falta}.` : `Te faltan ${falta} kg.`}`;

        // Si baja demasiado rápido, avisa: más de 1.2 kg por semana en dos semanas o más
        const antes = ult && [...l].reverse().find((x) => aFecha(ult.fecha) - aFecha(x.fecha) >= 14 * 864e5);

        const ritmo = antes ? (antes.peso - ult.peso) / ((aFecha(ult.fecha) - aFecha(antes.fecha)) / (7 * 864e5)) : 0;

        $("pesoNota").textContent = ritmo > 1.2 ? "Estás bajando muy rápido. Come un poco más y consúltalo con un médico o nutricionista." : "Una vez por semana basta, el mismo día y a la misma hora.";

        // Línea del peso con la meta punteada
        const pts = l.slice(-16);

        if (pts.length < 2) { $("pesoGrafico").innerHTML = ""; return; }

        const x0 = aFecha(pts[0].fecha).getTime(), dx = Math.max(1, aFecha(pts[pts.length - 1].fecha).getTime() - x0), v = pts.map((q) => q.peso).concat(obj), mx = Math.max(...v) + .5, mn = Math.min(...v) - .5;

        const X = (q) => 6 + (aFecha(q.fecha).getTime() - x0) / dx * 338, Y = (n) => 14 + (mx - n) / (mx - mn) * 122, fin = pts[pts.length - 1];

        $("pesoGrafico").innerHTML = `<svg viewBox="0 0 350 166" role="img" aria-label="Peso de ${pts[0].peso} a ${fin.peso} kilos">
            <path d="M6 ${Y(obj)}H344" stroke="#7B96FF" stroke-width="1.5" stroke-dasharray="4 7"/><text x="6" y="${Y(obj) - 8}">Meta ${obj} kg</text>
            <polyline points="${pts.map((q) => X(q).toFixed(1) + "," + Y(q.peso).toFixed(1)).join(" ")}" stroke="#7DF9FF" stroke-width="4"/>
            <circle cx="${X(fin)}" cy="${Y(fin.peso)}" r="6" fill="#7DF9FF" stroke="none"/>
            <text x="6" y="163">${esc(pts[0].fecha.slice(0, 5))}</text><text x="344" y="163" text-anchor="end">${esc(fin.fecha.slice(0, 5))}</text></svg>`;


    }

    // ---------- Hoja para revisar y guardar ----------

    function revisar(c) {

        borrador = { detalle: c.detalle || "", id: "C" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8) };

        const campo = (k, t, paso) => `<div><label for="h-${k}">${t}</label><input id="h-${k}" name="${k}" type="number" inputmode="decimal" min="0" step="${paso}" placeholder="0" value="${num(c[k]) || ""}"></div>`;

        const nota = c.confianza ? `Estimación con confianza ${esc(c.confianza)}.${c.duda ? " Puede cambiar por: " + esc(c.duda.charAt(0).toLowerCase() + c.duda.slice(1)).replace(/\.$/, "") + "." : ""}` : "Corrige lo que haga falta.";

        $("hoja").innerHTML = `<form id="formGuardar" novalidate>
            <h2 id="hojaTitulo" tabindex="-1" autofocus>Revisa y guarda</h2><p>${nota}</p>
            <label for="h-nombre">Qué comiste</label><input id="h-nombre" name="nombre" type="text" maxlength="80" value="${esc(c.nombre || "")}">
            ${c.detalle ? `<p style="margin-top:8px;font-size:15px">${esc(c.detalle)}</p>` : ""}
            <div class="campos">${campo("proteina", "Proteína (g)", 1)}${campo("calorias", "Calorías", 1)}${campo("carbohidratos", "Carbos (g)", 1)}${campo("grasas", "Grasas (g)", 1)}${campo("precio", "Precio (S/)", 0.01)}</div>
            <label class="check"><input name="gasto" type="checkbox" checked> Anotarlo también en mis gastos</label>
            <div id="hojaEstado" class="hoja-estado" role="alert"></div>
            <div class="pie"><button type="button" class="enlace" data-cerrar>Cancelar</button><button type="submit" class="principal">Guardar</button></div></form>`;

        $("hoja").showModal();

    }

    function pedirMeta() {

        const c = (k, t, extra) => `<label for="h-${k}">${t}</label><input id="h-${k}" name="${k}" type="number" inputmode="numeric" value="${metas[k]}"><p class="nota-pie">${extra}</p>`;

        $("hoja").innerHTML = `<form id="formMeta" novalidate><h2 id="hojaTitulo" tabindex="-1" autofocus>Tus metas</h2>
            <p>Se ajustan solas con cada peso que anotes. Si cambias una, se queda fija; déjala vacía para volver a la calculada.</p>
            ${c("proteina", "Proteína al día (g)", `Calculada: ${metas.auto.proteina} g`)}${c("calorias", "Calorías al día", `Calculadas: ${miles(metas.auto.calorias)}. Es una referencia, no un límite exacto`)}${c("peso", "Próxima meta de peso (kg)", `Sugerida: ${metas.auto.peso} kg`)}
            <div id="hojaEstado" class="hoja-estado" role="alert"></div>
            <div class="pie"><button type="button" class="enlace" data-cerrar>Cancelar</button><button type="submit" class="principal">Guardar</button></div></form>`;

        $("hoja").showModal();

    }

    function pedirPeso() {

        $("hoja").innerHTML = `<form id="formPeso" novalidate><h2 id="hojaTitulo">Tu peso hoy</h2>
            <label for="h-kg">Kilos</label><input id="h-kg" name="kg" type="number" inputmode="decimal" step="0.1" autofocus>
            <div id="hojaEstado" class="hoja-estado" role="alert"></div>
            <div class="pie"><button type="button" class="enlace" data-cerrar>Cancelar</button><button type="submit" class="principal">Guardar</button></div></form>`;

        $("hoja").showModal();

    }

    function guardar(form) {

        const d = new FormData(form), c = { ...borrador, nombre: String(d.get("nombre")).trim() };

        ["proteina", "calorias", "carbohidratos", "grasas", "precio"].forEach((k) => { c[k] = num(d.get(k)); });

        c.gasto = d.get("gasto") === "on" && c.precio > 0;

        if (!c.nombre) { $("hojaEstado").textContent = "Escribe qué comiste."; $("h-nombre").focus(); return; }

        trabajar("", async () => {

            const r = await api("comidaGuardar", c);

            dia = null;

            $("hoja").close();

            $("textoPlato").value = $("textoMenu").value = "";

            $("textoPlato").style.height = "";

            limpiarMenu();

            recibir(r);

            ir("hoy");

            avisar(c.gasto ? "Comida y gasto guardados" : "Comida guardada");

        }, true);

    }

    // ---------- Analizar ----------

    function calcular(que, texto, imagen) {

        const menu = que === "menu";

        if (!texto && !imagen) { $(menu ? "textoMenu" : "textoPlato").focus(); return; }

        return trabajar(menu ? "Comparando los platos…" : "Calculando tu plato…", async () => {

            const r = await api(menu ? "comidaMenu" : "comidaAnalizar", { texto, ...(imagen ? { imagen } : {}) });

            if (!menu) { revisar(r.comida); return; }

            platos = r.platos;

            $("menuEntrada").hidden = true;

            $("menuResultado").innerHTML = platos.map((p, i) => `
                <article class="plato${i ? "" : " mejor"}"><div class="plato-cab"><strong class="plato-nom">${esc(p.nombre)}</strong><span class="plato-precio">${p.precio ? soles(p.precio) : "Sin precio"}</span></div>
                <p>${esc(p.motivo)}</p><small>${red(p.proteina)} g de proteína · ${red(p.calorias)} kcal · llena ${red(p.saciedad)} de 5</small>
                <button type="button" class="elegir" data-plato="${i}">Pedí este</button></article>${i || !r.consejo ? "" : `<p class="consejo">${esc(r.consejo)}</p>`}`).join("") +
                '<button type="button" class="enlace" data-otro-menu>Ver otro menú</button>';

        });

    }

    function limpiarMenu() { platos = []; $("menuResultado").innerHTML = ""; $("menuEntrada").hidden = false; }

    // Achica la foto: viaja más rápido y gasta menos. No se guarda en ningún lado.
    function achicar(archivo) {

        return new Promise((bien, mal) => {

            const url = URL.createObjectURL(archivo), img = new Image();

            img.onload = () => {

                URL.revokeObjectURL(url);

                const k = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight)), l = document.createElement("canvas");

                l.width = Math.max(1, red(img.naturalWidth * k)); l.height = Math.max(1, red(img.naturalHeight * k));

                l.getContext("2d").drawImage(img, 0, 0, l.width, l.height);

                bien(l.toDataURL("image/jpeg", 0.75).split(",")[1] || "");

            };

            img.onerror = () => { URL.revokeObjectURL(url); mal(new Error("Ese archivo no parece una foto.")); };

            img.src = url;

        });

    }

    // ---------- Eventos ----------

    document.addEventListener("click", (e) => {

        const b = e.target.closest("button");

        if (!b) return;

        const d = b.dataset;

        if (d.ir) { if (d.ir === "hoy") { dia = null; pintar(); } ir(d.ir); }

        else if (d.foto) { destinoFoto = d.foto; $("archivo").value = ""; $("archivo").click(); }

        else if (d.dia) { dia = d.dia === fecha(new Date()) ? null : d.dia; pintar(); ir("hoy"); }

        else if (d.plato) revisar(platos[Number(d.plato)]);

        else if ("otroMenu" in d) limpiarMenu();

        else if ("cerrar" in d) $("hoja").close();

        else if (b.id === "metaBtn") pedirMeta();

        else if (b.id === "pesoBtn") pedirPeso();

        else if (d.nota) trabajar("", async () => { recibir(await api("comidaDia", { [d.nota]: Number(d.valor) })); avisar("Anotado"); }, true);

        else if (b.id === "aMano") revisar({});

        else if (d.repetir) { const c = lista.find((x) => x.id === d.repetir); if (c) revisar({ ...c, confianza: "" }); }

        else if (d.borrar) {

            // Dos toques para borrar
            if (porBorrar !== d.borrar) { porBorrar = d.borrar; pintar(); return; }

            const c = lista.find((x) => x.id === d.borrar);

            trabajar("Borrando…", async () => { const r = await api("comidaBorrar", { id: d.borrar }); porBorrar = ""; recibir(r); avisar(c && c.enGastos ? "Borrada. El gasto sigue en Finanzas." : "Comida borrada"); });

        }

    });

    document.addEventListener("submit", (e) => {

        e.preventDefault();

        if (e.target.id === "formPlato") calcular("plato", $("textoPlato").value.trim());

        else if (e.target.id === "formMenu") calcular("menu", $("textoMenu").value.trim());

        else if (e.target.id === "formGuardar") guardar(e.target);

        // Solo queda fija la meta que cambiaste; las demás siguen calculándose solas
        else if (e.target.id === "formMeta") trabajar("", async () => { const o = {}; ["proteina", "calorias", "peso"].forEach((k) => { const n = Number($("h-" + k).value); o[k] = n && n !== metas.auto[k] ? n : 0; }); const r = await api("comidaMeta", o); $("hoja").close(); recibir(r); avisar("Metas guardadas"); }, true);

        else if (e.target.id === "formPeso") trabajar("", async () => { const n = Number($("h-kg").value); if (!n) throw new Error("Escribe tu peso en kilos."); const r = await api("comidaDia", { peso: n }); $("hoja").close(); recibir(r); avisar("Peso anotado"); }, true);

    });

    // La barra crece con el texto; Enter calcula
    const ajustar = () => { const t = $("textoPlato"); t.style.height = "auto"; t.style.height = Math.min(160, t.scrollHeight + 2) + "px"; };

    $("textoPlato").addEventListener("input", ajustar);

    $("textoPlato").addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); $("formPlato").requestSubmit(); } });

    $("archivo").addEventListener("change", async () => {

        const a = $("archivo").files[0], que = destinoFoto;

        if (!a) return;

        try { await calcular(que, $(que === "menu" ? "textoMenu" : "textoPlato").value.trim(), await achicar(a)); } catch (e) { decir(e.message, true); }

    });

    // Para mover.js: anota los minutos de la rutina
    window.comidasApp = { minutos: async (n) => recibir(await api("comidaDia", { minutos: n })) };

    // ---------- Inicio ----------

    if (!sesion()) { location.replace("./"); return; }

    pintar();

    trabajar("Cargando tus comidas…", async () => recibir(await api("comidaLeer")));

})();
