// Finanzas IA · Comidas · mover.js — rutinas cortas en casa, sin saltos, con un personaje animado.
// Cada ejercicio son poses (cadera, hombro, manos, pies); codos y rodillas se calculan para que el cuerpo no se deforme.
"use strict";

(() => {

    const $ = (id) => document.getElementById(id);

    const MUSLO = 35, BRAZO = 24;

    // h cadera · s hombro · m manos · p tobillos · t puntas del pie (opcional) · la 1.ª mano y pie son los de adelante
    const EJ = {
        marcha: { n: "Marcha en el sitio", c: "Sube las rodillas a tu ritmo y mueve los brazos.", f: "Más fácil: sube solo los talones.", ms: 380, poses: [
            { h: [100, 103], s: [103, 53], m: [[80, 88], [128, 72]], p: [[108, 140], [100, 172]] },
            { h: [100, 103], s: [103, 53], m: [[104, 98], [106, 98]], p: [[100, 172], [102, 172]] },
            { h: [100, 103], s: [103, 53], m: [[128, 72], [80, 88]], p: [[100, 172], [108, 140]] },
            { h: [100, 103], s: [103, 53], m: [[104, 98], [106, 98]], p: [[100, 172], [102, 172]] }] },
        silla: { n: "Siéntate y párate", c: "Pies firmes. Baja lento hasta la silla y sube empujando con los talones.", f: "Más fácil: apoya las manos en la silla.", ms: 1500, fondo: "silla", poses: [
            { h: [102, 103], s: [104, 53], m: [[142, 72], [146, 70]], p: [[104, 172], [110, 172]] },
            { h: [80, 134], s: [97, 87], m: [[138, 98], [142, 96]], p: [[104, 172], [110, 172]] }] },
        pared: { n: "Flexión en la pared", c: "Cuerpo recto. Acerca el pecho a la pared y empuja.", f: "Más fácil: acerca los pies a la pared.", ms: 1300, fondo: "pared", poses: [
            { h: [94, 105], s: [107, 57], m: [[151, 66], [151, 60]], p: [[76, 172], [82, 172]] },
            { h: [107, 110], s: [129, 65], m: [[151, 68], [151, 62]], p: [[76, 172], [82, 172]], codo: 1 }] },
        lateral: { n: "Paso al costado", c: "Un paso a cada lado y abre los brazos.", f: "Más fácil: deja las manos en la cintura.", ms: 560, frente: true, poses: [
            { h: [76, 103], s: [76, 53], m: [[56, 94], [96, 94]], p: [[69, 172], [83, 172]] },
            { h: [100, 107], s: [100, 57], m: [[44, 56], [156, 56]], p: [[70, 172], [130, 172]] },
            { h: [124, 103], s: [124, 53], m: [[104, 94], [144, 94]], p: [[117, 172], [131, 172]] },
            { h: [100, 107], s: [100, 57], m: [[44, 56], [156, 56]], p: [[70, 172], [130, 172]] }] },
        talones: { n: "Sube los talones", c: "Apóyate en una silla. Sube en puntas, aguanta un segundo y baja lento.", f: "Más fácil: apoya las dos manos.", ms: 1100, fondo: "respaldo", poses: [
            { h: [92, 103], s: [94, 53], m: [[134, 78], [138, 78]], p: [[92, 172], [97, 172]], t: [[104, 178], [109, 178]] },
            { h: [97, 91], s: [99, 41], m: [[134, 74], [138, 74]], p: [[97, 160], [102, 160]], t: [[104, 178], [109, 178]] }] },
        puente: { n: "Puente de glúteos", c: "Boca arriba. Sube la cadera apretando los glúteos y baja lento.", f: "Más fácil: sube solo un poco.", ms: 1400, fondo: "mat", poses: [
            { h: [102, 168], s: [54, 168], m: [[96, 173], [98, 173]], p: [[136, 172], [141, 172]] },
            { h: [99, 141], s: [55, 166], m: [[98, 173], [100, 173]], p: [[136, 172], [141, 172]] }] },
        boxeo: { n: "Boxeo suave", c: "Guardia arriba. Golpes sueltos, alternando los brazos, sin estirar de golpe.", f: "Más fácil: golpea más lento.", ms: 380, poses: [
            { h: [96, 106], s: [100, 56], m: [[120, 52], [124, 50]], p: [[80, 172], [116, 172]], codo: 1 },
            { h: [98, 106], s: [104, 56], m: [[151, 52], [122, 50]], p: [[80, 172], [116, 172]], codo: 1 },
            { h: [96, 106], s: [100, 56], m: [[120, 52], [124, 50]], p: [[80, 172], [116, 172]], codo: 1 },
            { h: [98, 106], s: [104, 56], m: [[120, 52], [151, 50]], p: [[80, 172], [116, 172]], codo: 1 }] },
        perro: { n: "Brazo y pierna", c: "En cuatro apoyos. Estira un brazo y la pierna contraria, sin girar la cadera.", f: "Más fácil: estira solo la pierna.", ms: 1300, fondo: "mat", poses: [
            { h: [80, 132], s: [128, 128], m: [[130, 175], [134, 175]], p: [[46, 170], [50, 170]] },
            { h: [80, 132], s: [128, 128], m: [[130, 175], [174, 118]], p: [[10, 128], [50, 170]], t: [[6, 138], [38, 174]] },
            { h: [80, 132], s: [128, 128], m: [[130, 175], [134, 175]], p: [[46, 170], [50, 170]] },
            { h: [80, 132], s: [128, 128], m: [[174, 118], [134, 175]], p: [[46, 170], [10, 128]], t: [[34, 174], [6, 138]] }] },
        estira: { n: "Estira y respira", c: "Brazos arriba. Inclínate a un lado, vuelve y cambia. Respira lento.", f: "Más fácil: hazlo con un brazo.", ms: 1900, frente: true, poses: [
            { h: [100, 103], s: [100, 53], m: [[74, 13], [126, 13]], p: [[86, 172], [114, 172]] },
            { h: [104, 103], s: [87, 56], m: [[36, 36], [78, 10]], p: [[86, 172], [114, 172]] },
            { h: [100, 103], s: [100, 53], m: [[74, 13], [126, 13]], p: [[86, 172], [114, 172]] },
            { h: [96, 103], s: [113, 56], m: [[122, 10], [164, 36]], p: [[86, 172], [114, 172]] }] }
    };

    // El muñeco también descansa: manos en la cintura y respira hondo
    EJ.descanso = { n: "Descansa", c: "Camina suave o siéntate. Toma aire por la nariz y suéltalo lento.", f: "¿Necesitas más tiempo? Toca Pausa.", ms: 2200, frente: true, poses: [
        { h: [100, 104], s: [100, 57], m: [[82, 98], [118, 98]], p: [[86, 172], [114, 172]] },
        { h: [100, 102], s: [100, 50], m: [[82, 96], [118, 96]], p: [[86, 172], [114, 172]] }] };

    // 30 s de ejercicio y 30 s de descanso: cada ejercicio es un minuto. En los últimos 10 s se muestra el que viene.
    const TRABAJO = 30, PAUSA = 30, AVISO = 10;

    const RUTINAS = [
        { id: "arranque", n: "Para arrancar", d: "Suave. Ideal si llevas tiempo sin moverte.", l: ["marcha", "silla", "pared", "lateral", "talones", "estira"] },
        { id: "oficina", n: "Pausa de oficina", d: "Con ropa normal y una silla que no ruede.", l: ["marcha", "silla", "talones", "estira"] },
        { id: "fuerza", n: "Fuerza en casa", d: "Cuando la primera ya te salga cómoda. Necesitas una colchoneta o toalla.", l: ["marcha", "silla", "pared", "puente", "perro", "boxeo", "silla", "pared", "puente", "estira"] },
        { id: "completa", n: "Sesión de 15", d: "Trabaja todo el cuerpo. Pasa a esta cuando la de 10 ya no te cueste.", l: ["marcha", "lateral", "silla", "pared", "talones", "boxeo", "silla", "pared", "puente", "perro", "marcha", "silla", "boxeo", "lateral", "estira"] }
    ];

    // ---------- Personaje ----------

    // Articulación intermedia (codo o rodilla) entre a y b, con dos huesos de largo l
    function articular(a, b, l, lado) {

        const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(l * 2 - .01, Math.max(.01, Math.hypot(dx, dy))), k = Math.hypot(dx, dy) || 1;

        const alto = Math.sqrt(l * l - d * d / 4), ux = dx / k, uy = dy / k;

        return [a[0] + ux * d / 2 + uy * alto * lado, a[1] + uy * d / 2 - ux * alto * lado];

    }

    const mezcla = (a, b, t) => a.map((v, i) => Array.isArray(v) ? mezcla(v, b[i], t) : v + (b[i] - v) * t);

    const FONDOS = {
        silla: '<path d="M58 88V178M58 146H92V178"/>',
        respaldo: '<path d="M136 78V178M136 136H170V178"/>',
        pared: '<path d="M156 20V178"/>',
        mat: '<path d="M14 180H186" stroke-width="5"/>'
    };

    const puntas = (e, q) => q.t || q.p.map((p, i) => e.frente ? [p[0] + (i ? 7 : -7), p[1] + 6] : [p[0] + 12, p[1] + 6]);

    function dibujar(e, t) {

        const n = e.poses.length, pos = (t / e.ms) % n, i = Math.floor(pos), a = e.poses[i], b = e.poses[(i + 1) % n];

        // Llega, se queda un instante y sigue
        const f = Math.min(1, (pos - i) / .82), s = f * f * (3 - 2 * f);

        const q = { h: mezcla(a.h, b.h, s), s: mezcla(a.s, b.s, s), m: mezcla(a.m, b.m, s), p: mezcla(a.p, b.p, s), t: mezcla(puntas(e, a), puntas(e, b), s) };

        const lin = (...pp) => "M" + pp.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L");

        const codo = a.codo || b.codo ? 1 : 0;

        const pierna = (j) => { const c = e.frente ? [q.h[0] + (j ? 7 : -7), q.h[1]] : q.h; return lin(c, articular(c, q.p[j], MUSLO, e.frente ? (j ? 1 : -1) : 1), q.p[j], q.t[j]); };

        const brazo = (j) => { const c = e.frente ? [q.s[0] + (j ? 13 : -13), q.s[1] + 3] : q.s; return lin(c, articular(c, q.m[j], BRAZO, e.frente ? (j ? 1 : -1) : codo ? -1 : -1), q.m[j]); };

        const dx = q.s[0] - q.h[0], dy = q.s[1] - q.h[1], d = Math.hypot(dx, dy) || 1, cab = [q.s[0] + dx / d * 20, q.s[1] + dy / d * 20];

        const torso = e.frente ? lin([q.h[0] - 7, q.h[1]], [q.s[0] - 13, q.s[1] + 3], [q.s[0] + 13, q.s[1] + 3], [q.h[0] + 7, q.h[1]]) + "Z" : lin(q.h, q.s);

        return `<g class="mu-fondo">${FONDOS[e.fondo] || ""}<path d="M14 181H186"/></g>
            <g class="${e.frente ? "mu-cerca" : "mu-lejos"}"><path d="${pierna(1)}"/><path d="${brazo(1)}"/></g>
            <g class="mu-cerca"><path class="${e.frente ? "mu-pecho" : "mu-torso"}" d="${torso}"/><path d="${pierna(0)}"/><path class="mu-brazo" d="${brazo(0)}"/><circle cx="${cab[0].toFixed(1)}" cy="${cab[1].toFixed(1)}" r="11"/></g>`;

    }

    // Un solo reloj para todos los muñecos visibles
    const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;

    function cuadro(t) {

        document.querySelectorAll("svg[data-ej]").forEach((v) => {

            const jugando = v.id === "muPersonaje";

            if (jugando && !juego) return;

            if (jugando && juego.pausa) juego.antes = 0;

            if (!v.getClientRects().length || (v.dataset.listo && ((quieto && !jugando) || (jugando && juego && juego.pausa)))) return;

            const e = EJ[v.dataset.ej];

            if (jugando) {

                // El tiempo del muñeco se detiene con la pausa y cada cambio de pose marca el ritmo
                juego.t += Math.min(100, t - (juego.antes || t)); juego.antes = t;

                const golpe = Math.floor((juego.t / e.ms + .18));

                if (juego.fase === "va" && golpe !== juego.golpe && golpe > 0) sonar(golpe % 2 ? 190 : 240, .07, .1);

                juego.golpe = golpe;

            }

            v.innerHTML = dibujar(e, jugando ? juego.t : quieto ? e.ms : t);

            v.dataset.listo = "1";

        });

        requestAnimationFrame(cuadro);

    }

    const muneco = (ej, id) => `<svg ${id ? `id="${id}"` : ""} class="muneco" data-ej="${ej}" viewBox="0 0 200 190" role="img" aria-label="${EJ[ej].n}"></svg>`;

    // ---------- Lista ----------

    $("rutinas").innerHTML = RUTINAS.map((r, i) => `
        <article class="rutina${i ? "" : " primera"}">
            ${muneco(r.l[[1, 2, 3, 5][i]])}
            <div><h2>${r.n}</h2><p>${r.d}</p><small>${r.l.length} minutos · ${new Set(r.l).size} ejercicios</small></div>
            <button type="button" class="${i ? "elegir" : "principal"}" data-rutina="${r.id}">Empezar</button>
        </article>`).join("");

    $("ejercicios").innerHTML = Object.keys(EJ).filter((k) => k !== "descanso").map((k) => `<figure>${muneco(k)}<figcaption>${EJ[k].n}</figcaption></figure>`).join("");

    // ---------- Reproductor ----------

    let juego = null, reloj = 0, audio = null, bloqueo = null;

    function sonar(tono, dura = .16, fuerza = .18) {

        try {
            const o = audio.createOscillator(), g = audio.createGain();
            o.frequency.value = tono; g.gain.setValueAtTime(fuerza, audio.currentTime); g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + dura);
            o.connect(g); g.connect(audio.destination); o.start(); o.stop(audio.currentTime + dura);
        } catch (e) { /* sin sonido */ }

    }

    // Voz del propio teléfono: gratis y sin internet
    let voz = true;

    try { voz = localStorage.getItem("comidas_voz") !== "no"; } catch (e) { /* sin almacenamiento */ }

    function callar() { if (window.speechSynthesis) speechSynthesis.cancel(); }

    function decir(t) {

        if (!voz || !window.speechSynthesis) return;

        callar();

        const u = new SpeechSynthesisUtterance(t), v = speechSynthesis.getVoices().filter((x) => /^es/i.test(x.lang));

        u.lang = "es-MX"; u.voice = v.find((x) => /^es[-_](PE|MX|US|419)/i.test(x.lang)) || v[0] || null;

        speechSynthesis.speak(u);

    }

    async function despierta() { try { bloqueo = await navigator.wakeLock.request("screen"); } catch (e) { bloqueo = null; } }

    function empezar(id) {

        const r = RUTINAS.find((x) => x.id === id);

        try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch (e) { audio = null; }

        juego = { r, i: 0, fase: "listo", queda: 10, pausa: false, hechos: 0, t: 0, antes: 0, golpe: 0 };

        $("jugador").innerHTML = `
            <div class="mu-barra"><button type="button" class="enlace" data-mu="salir">Salir</button><span id="muPaso"></span><button type="button" class="enlace" data-mu="voz" id="muVoz"></button></div>
            <h2 id="muNombre" tabindex="-1" autofocus></h2>
            ${muneco(r.l[0], "muPersonaje")}
            <div class="mu-tiempo"><strong id="muSeg"></strong><span id="muFase"></span></div>
            <div class="mu-avance"><i id="muAvance"></i></div>
            <p id="muTexto"></p><p class="mu-facil" id="muFacil"></p>
            <div class="mu-botones"><button type="button" class="elegir" data-mu="saltar">Saltar</button><button type="button" class="principal" id="muPausa" data-mu="pausa">Pausa</button></div>`;

        $("jugador").showModal();

        despierta(); mostrar();

        decir(`${r.n}. Empezamos con ${EJ[r.l[0]].n}. Prepárate.`);

        clearInterval(reloj);

        reloj = setInterval(latido, 1000);

    }

    const total = () => juego.fase === "listo" ? 10 : juego.fase === "va" ? TRABAJO : PAUSA;

    function mostrar() {

        const { r, i, fase, queda } = juego, descansa = fase === "pausa" && queda > AVISO, cual = descansa ? "descanso" : r.l[i], e = EJ[cual], v = $("muPersonaje");

        if (v.dataset.ej !== cual) { v.dataset.ej = cual; juego.t = 0; juego.golpe = 0; v.dataset.listo = ""; v.setAttribute("aria-label", e.n); }

        $("jugador").dataset.fase = fase;

        $("muVoz").textContent = voz ? "Quitar voz" : "Poner voz";

        $("muPaso").textContent = `${i + 1} de ${r.l.length}`;

        $("muNombre").textContent = e.n;

        $("muSeg").textContent = queda;

        $("muFase").textContent = fase === "va" ? "segundos" : fase === "listo" ? "Prepárate" : descansa ? "de descanso" : "Ahora viene este";

        $("muAvance").style.width = (1 - queda / total()) * 100 + "%";

        $("muTexto").textContent = e.c;

        $("muFacil").textContent = e.f;

        $("muPausa").textContent = juego.pausa ? "Seguir" : "Pausa";

    }

    function latido() {

        if (!juego || juego.pausa) return;

        juego.queda--;

        if (juego.queda > 0 && juego.queda <= 3) sonar(520);

        if (juego.queda <= 0) { if (juego.fase === "va") juego.hechos++; siguiente(); return; }

        const { r, i, fase, queda } = juego;

        if (fase === "pausa" && queda === AVISO) decir(`Ahora viene ${EJ[r.l[i]].n}. ${EJ[r.l[i]].c.split(".")[0]}.`);

        else if (fase === "va" && queda === 15) decir("Vas por la mitad.");

        else if (fase === "va" && queda === 6) decir("Ya casi.");

        mostrar();

    }

    function siguiente() {

        if (juego.fase !== "va") { juego.fase = "va"; juego.queda = TRABAJO; juego.t = 0; juego.golpe = 0; sonar(880, .35); decir("¡Vamos!"); }

        else if (juego.i + 1 >= juego.r.l.length) { terminar(); return; }

        else { juego.i++; juego.fase = "pausa"; juego.queda = PAUSA; sonar(440, .35); decir("Descansa y respira."); }

        mostrar();

    }

    function soltar() { clearInterval(reloj); if (bloqueo) { bloqueo.release().catch(() => {}); bloqueo = null; } }

    function terminar() {

        const min = juego.hechos;

        soltar(); sonar(660, .2); setTimeout(() => sonar(990, .5), 180);

        juego = null;

        decir(min ? `Rutina lista. Hiciste ${min} ${min === 1 ? "minuto" : "minutos"}. Buen trabajo.` : "Rutina terminada.");

        $("jugador").dataset.fase = "fin";

        $("jugador").innerHTML = `<div class="mu-fin"><span>Rutina lista</span><strong>${min}<small>min</small></strong>
            <p id="muGuardado" role="status">${min ? "Guardando…" : "Esta vez los saltaste todos. La próxima intenta uno."}</p>
            <button type="button" class="principal" data-mu="cerrar">Listo</button></div>`;

        if (min) window.comidasApp.minutos(min).then(() => { const g = $("muGuardado"); if (g) g.textContent = "Quedó anotado en tu progreso."; }, (e) => { const g = $("muGuardado"); if (g) g.textContent = "La hiciste, pero no se pudo anotar. " + e.message; });

    }

    function salir() { soltar(); callar(); juego = null; $("jugador").close(); }

    function pausar(si) { if (!juego) return; juego.pausa = si; if (si) callar(); mostrar(); }

    document.addEventListener("click", (ev) => {

        const b = ev.target.closest("[data-rutina], [data-mu]");

        if (!b) return;

        if (b.dataset.rutina) empezar(b.dataset.rutina);

        else if (b.dataset.mu === "pausa") pausar(!juego.pausa);

        else if (b.dataset.mu === "voz") { voz = !voz; try { localStorage.setItem("comidas_voz", voz ? "si" : "no"); } catch (e) { /* sin almacenamiento */ } if (voz) decir("Voz activada."); else callar(); mostrar(); }

        else if (b.dataset.mu === "saltar") { juego.pausa = false; siguiente(); }

        else salir();

    });

    $("jugador").addEventListener("cancel", (ev) => { ev.preventDefault(); salir(); });

    // Si sales de la app, la rutina te espera
    document.addEventListener("visibilitychange", () => { if (document.hidden) pausar(true); else if (juego) despierta(); });

    requestAnimationFrame(cuadro);

})();
