/* ===== IDIOMA DE LA PÁGINA (1-ene-2027) =====
   Botón ES | EN. La página se escribe en español, como siempre; aquí se cambia
   cada texto por el del archivo de su idioma (/idiomas/en.js). Para agregar otro
   idioma: un archivo nuevo (por ejemplo pt.js) y un renglón en IDIOMAS.
   Lo que no esté en el archivo se queda en español: nunca sale un hueco. */
(function () {
    // ===== Valores ajustables =====
    var IDIOMAS = { es: "ES", en: "EN" };
    var IDIOMA_SI_NO_ESTA = "en";          // para quien no habla ninguno de los de arriba
    var VERSION = "1";                     // subirla cuando cambie un archivo de idioma
    var CLAVE = "bdg_idioma";              // lo que escogió la persona
    var ESPERA_MAXIMA = 2500;              // milisegundos: si el idioma no llega, se ve en español
    // ==============================

    var sinBoton = document.currentScript && document.currentScript.hasAttribute("data-sin-boton");   // la pantalla del juego
    var pedido = (/[?&]lang=([a-z]{2})/.exec(location.search) || [])[1], guardado = null;
    try { guardado = localStorage.getItem(CLAVE); } catch (e) {}
    var suyo = (navigator.language || "es").slice(0, 2).toLowerCase();
    var buscador = /bot|crawl|spider|slurp|facebookexternalhit|preview/i.test(navigator.userAgent);
    var idioma = IDIOMAS[pedido] ? pedido : buscador ? "es" : IDIOMAS[guardado] ? guardado : IDIOMAS[suyo] ? suyo : IDIOMA_SI_NO_ESTA;
    if (IDIOMAS[pedido]) { try { localStorage.setItem(CLAVE, pedido); } catch (e) {} }
    window.bdgIdioma = idioma;
    window.bdgTexto = function (t) { return buscar(t) || t; };   // para los textos que arma un script
    window.bdgCambiarIdioma = function (i) {
        try { localStorage.setItem(CLAVE, i); } catch (e) {}
        var u = new URL(location.href);
        u.searchParams.delete("lang");
        if (u.href === location.href) { location.reload(); } else { location.replace(u.href); }
    };

    var exactos = null, moldes = [], raiz = document.documentElement;
    var ATRIBUTOS = ["placeholder", "aria-label", "alt", "title"];
    var NO_TOCAR = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1, CODE: 1 };

    function buscar(t) {
        if (!exactos || !t) return null;
        var limpio = t.replace(/\s+/g, " ").trim();
        if (!limpio) return null;
        if (Object.prototype.hasOwnProperty.call(exactos, limpio)) return exactos[limpio];
        for (var i = 0; i < moldes.length; i++) {
            var m = moldes[i][0].exec(limpio);
            if (m) return moldes[i][1].replace(/\$(=?)(\d)/g, function (_, tal, n) { return (!tal && buscar(m[n])) || m[n]; });
        }
        return null;
    }
    function nodoTexto(n) {
        var p = n.parentNode;
        if (!p || NO_TOCAR[p.nodeName] || (p.closest && p.closest("[data-sin-traducir]"))) return;
        var nuevo = buscar(n.nodeValue);
        if (nuevo === null) return;
        var v = (/^\s*/.exec(n.nodeValue)[0] ? " " : "") + nuevo + (/\s*$/.exec(n.nodeValue)[0] ? " " : "");
        if (v !== n.nodeValue) n.nodeValue = v;
    }
    function atributos(e) {
        for (var i = 0; i < ATRIBUTOS.length; i++) {
            var v = e.getAttribute(ATRIBUTOS[i]), nuevo = v && buscar(v);
            if (nuevo && nuevo !== v) e.setAttribute(ATRIBUTOS[i], nuevo);
        }
    }
    function todo(r) {
        if (r.nodeType === 3) { nodoTexto(r); return; }
        if (r.nodeType !== 1) return;
        atributos(r);
        var w = document.createTreeWalker(r, 5), n;
        while ((n = w.nextNode())) { if (n.nodeType === 3) nodoTexto(n); else atributos(n); }
    }
    // Listas largas (países): se ordenan otra vez en el idioma nuevo. Quedan fijos el primero y el último (Otro).
    function ordenar() {
        document.querySelectorAll("select[data-ordenar]").forEach(function (s) {
            var o = [].slice.call(s.options, 1, -1), fin = s.options[s.options.length - 1];
            o.sort(function (a, b) { return a.text.localeCompare(b.text, idioma); }).forEach(function (x) { s.insertBefore(x, fin); });
        });
    }
    function cabeza() {
        var t = buscar(document.title); if (t) document.title = t;
        document.querySelectorAll('meta[name="description"],meta[property="og:description"],meta[property="og:title"]').forEach(function (m) {
            var v = buscar(m.content); if (v) m.content = v;
        });
    }

    // ---------- el botón ES | EN ----------
    function boton() {
        if (sinBoton || document.getElementById("bdg-idioma")) return;
        var donde = document.querySelector("[data-idioma], .barra-interior nav, .cabecera-interior, .n-cabecera") || document.body;
        var css = document.createElement("style");
        css.textContent = "#bdg-idioma{display:inline-flex;flex:none;border:1px solid #c5a059;border-radius:16px;overflow:hidden;font:700 12px/1 'Montserrat',sans-serif;background:rgba(8,12,22,.85)}" +
            "#bdg-idioma button{all:unset;box-sizing:border-box;cursor:pointer;min-width:34px;padding:8px 9px;text-align:center;color:#f3e5ab}" +
            "#bdg-idioma button[aria-pressed=true]{background:#d4af37;color:#1a1205}#bdg-idioma button:focus-visible{outline:2px solid #fff;outline-offset:-2px}" +
            "@media(max-width:900px){.cabecera-interior:has(.menu-explorar) #bdg-idioma{grid-column:1/-1;grid-row:3;justify-self:end}}" +
            "#bdg-idioma.suelto{position:fixed;top:10px;right:10px;z-index:940}" +
            "body:has(#contenedor-juego.visible) #bdg-idioma{visibility:hidden}";
        document.head.appendChild(css);
        var c = document.createElement("div");
        c.id = "bdg-idioma"; c.setAttribute("role", "group"); c.setAttribute("aria-label", "Idioma / Language"); c.setAttribute("data-sin-traducir", "");
        Object.keys(IDIOMAS).forEach(function (i) {
            var b = document.createElement("button");
            b.type = "button"; b.textContent = IDIOMAS[i]; b.setAttribute("aria-pressed", String(i === idioma));
            b.onclick = function () { if (i !== idioma) window.bdgCambiarIdioma(i); };
            c.appendChild(b);
        });
        if (donde === document.body) c.className = "suelto";
        donde.appendChild(c);
    }

    function empezar() {
        boton();
        if (exactos) {
            raiz.lang = idioma;
            cabeza(); todo(document.body); ordenar();
            new MutationObserver(function (cambios) {
                cambios.forEach(function (c) {
                    if (c.type === "characterData") nodoTexto(c.target);
                    else if (c.type === "attributes") atributos(c.target);
                    else c.addedNodes.forEach(todo);
                });
            }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATRIBUTOS });
        }
        raiz.style.visibility = "";
    }
    function cuandoEste(f) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", f); else f(); }

    if (idioma === "es") { cuandoEste(empezar); return; }
    // La página se guarda un instante para no mostrarla primero en español.
    raiz.style.visibility = "hidden";
    var listo = false;
    function seguir() { if (!listo) { listo = true; cuandoEste(empezar); } }
    window.bdgPonerIdioma = function (d) { exactos = d.textos; moldes = d.moldes || []; if (listo) { empezar(); } else { seguir(); } };
    var s = document.createElement("script");
    s.src = "/idiomas/" + idioma + ".js?v=" + VERSION; s.onerror = seguir;
    document.head.appendChild(s);
    setTimeout(seguir, ESPERA_MAXIMA);
})();
