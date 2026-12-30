// Finanzas IA · Comidas — pantalla aparte (comidas.html). Se entra con el botón «Comidas» del inicio.
// Usa la misma sesión que la app. El permiso lo revisa el Apps Script (archivo «Comidas»): solo el administrador.
"use strict";

(() => {

    const API_URL = "https://script.google.com/macros/s/AKfycbyfEWrjGVOfzTpDpLri3TFVsgeU9cxBVBmQDE1JJHCIO50gqsjXTy7-4k5G9YYiPawWsA/exec";

    const META_INICIAL = 100;

    const $ = (id) => document.getElementById(id);

    let lista = [], meta = 0, dia = null, platos = [], borrador = null, porBorrar = "", destinoFoto = "plato", ocupado = false, tAviso = null;

    // ---------- Utilidades ----------

    const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };

    const red = (n) => Math.round(num(n));

    const soles = (n) => "S/ " + num(n).toFixed(2);

    const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

    const dos = (n) => String(n).padStart(2, "0");

    const fecha = (d) => dos(d.getDate()) + "/" + dos(d.getMonth() + 1) + "/" + d.getFullYear();

    const suma = (l, k) => l.reduce((t, c) => t + num(c[k]), 0);

    const delDia = (f) => lista.filter((c) => c.fecha === f);

    const metaHoy = () => meta || META_INICIAL;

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

    function recibir(r) { lista = r.comidas || []; meta = num(r.meta); pintar(); }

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

        $("metaBtn").textContent = `${meta ? "Meta" : "Pon tu meta"} ${m} g`;

        $("tituloDia").textContent = f === hoy ? "Hoy" : new Date(...f.split("/").reverse().map((x, i) => Number(x) - (i === 1 ? 1 : 0))).toLocaleDateString("es-PE", { weekday: "long" });

        $("prot").textContent = p;

        $("avance").style.strokeDasharray = `${Math.min(100, p / m * 100)} 100`;

        $("falta").textContent = falta > 0 ? `Te faltan ${falta} g para tu meta` : "Llegaste a tu meta";

        const trozo = [`${p} g de proteína`, `${soles(gasto)} en comida`, falta > 0 ? `faltan ${falta} g` : "meta cumplida", `${kcal} kcal`].map((t) => `${t}<b>✦</b>`).join("");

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

        $("hoja").innerHTML = `<form id="formMeta" novalidate><h2 id="hojaTitulo" tabindex="-1" autofocus>Tu meta</h2>
            <label for="h-meta">Gramos de proteína al día</label><input id="h-meta" name="meta" type="number" inputmode="numeric" min="20" max="300" value="${metaHoy()}">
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

        else if (e.target.id === "formMeta") trabajar("", async () => { const r = await api("comidaMeta", { meta: Number($("h-meta").value) }); $("hoja").close(); recibir(r); avisar("Meta guardada"); }, true);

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

    // ---------- Inicio ----------

    if (!sesion()) { location.replace("./"); return; }

    pintar();

    trabajar("Cargando tus comidas…", async () => recibir(await api("comidaLeer")));

})();
