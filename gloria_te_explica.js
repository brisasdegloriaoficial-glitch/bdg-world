/* ===== Gloria te explica (14-dic-2026) =====
   Botón dorado flotante "¿Cómo se juega?" (abajo a la derecha). Al tocarlo, Gloria
   sale con una nube que explica los controles paso a paso. Se pone en cualquier
   página con: <script src="/gloria_te_explica.js" defer></script>
*/
(function () {
    // ===== Valores ajustables =====
    var TEXTO_BOTON = "¿Cómo se juega?";
    var FOTO_GLORIA = "/Gloria_BrisasDeGloria.jpg";
    var COLOR_DORADO = "#d4a94a";
    var COLOR_FONDO_NUBE = "#2a0910";
    var DISTANCIA_ABAJO = "18px";
    var DISTANCIA_DERECHA = "18px";
    var PASOS = [
        { titulo: "¡Hola! Soy Gloria", texto: "Te enseño a correr en un minuto. Tú llevas las riendas: tu habilidad decide la carrera." },
        { titulo: "Elige tu mando", texto: "En Android juegas con la cruz virtual, con los dedos. En Windows escoges en la antesala: teclado, o la cruz virtual con el mouse." },
        { titulo: "Teclado de Windows", lista: [
            "<b>Arrear</b> – Flecha arriba",
            "<b>Frenar</b> – Flecha abajo",
            "<b>Cambiar de carril</b> – Flecha izquierda y flecha derecha",
            "<b>Fusta / látigo</b> – Tecla Ctrl o clic derecho",
            "<b>Cambiar de cámara</b> – Tecla Alt",
            "<b>Zoom</b> – Rueda del mouse (scroll)"
        ] },
        { titulo: "Cruz virtual de Windows", lista: [
            "<b>Arrear</b> – Clic en la flecha arriba",
            "<b>Frenar</b> – Clic en la flecha abajo",
            "<b>Cambiar de carril</b> – Clic en las flechas de los lados",
            "<b>Fusta / látigo</b> – Clic en el círculo del centro",
            "<b>Cambiar de cámara</b> – Clic en el botón de cámara",
            "<b>Zoom</b> – Rueda del mouse (scroll)"
        ] },
        { titulo: "Cruz virtual de Android", lista: [
            "<b>Arrear</b> – Toca la flecha arriba",
            "<b>Frenar</b> – Toca la flecha abajo",
            "<b>Cambiar de carril</b> – Toca las flechas de los lados",
            "<b>Fusta / látigo</b> – Toca el círculo del centro",
            "<b>Cambiar de cámara</b> – Toca el botón de cámara",
            "<b>Zoom</b> – Junta y separa los dedos"
        ] },
        { titulo: "La estamina manda", texto: "Si arreas y usas la fusta / látigo sin medida, tu caballo se vacía. Dosifica sus fuerzas y guárdalas para el final.", enlace: true }
    ];
    // ==============================

    if (document.getElementById("gloria-boton")) { return; }
    var css = document.createElement("style");
    css.textContent =
        "#gloria-boton{position:fixed;right:" + DISTANCIA_DERECHA + ";bottom:" + DISTANCIA_ABAJO + ";z-index:950;display:flex;align-items:center;gap:10px;padding:6px 18px 6px 6px;border-radius:40px;border:2px solid #fff1b8;background:linear-gradient(180deg,#f6d98a," + COLOR_DORADO + " 55%,#a97c2a);color:#2a1505;font:700 15px 'Montserrat',sans-serif;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.55)}" +
        "#gloria-boton img{width:42px;height:42px;border-radius:50%;object-fit:cover;object-position:center 18%;border:2px solid #2a1505}" +
        "#gloria-nube{position:fixed;right:" + DISTANCIA_DERECHA + ";bottom:84px;z-index:951;width:min(360px,calc(100vw - 36px));display:none;font-family:'Montserrat',sans-serif}" +
        "#gloria-nube.abierta{display:block;animation:gloria-sube .25s ease-out}" +
        "@keyframes gloria-sube{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}" +
        "#gloria-nube .gn-caja{background:" + COLOR_FONDO_NUBE + ";border:2px solid " + COLOR_DORADO + ";border-radius:20px;padding:16px 18px 14px;color:#f5ecd9;box-shadow:0 14px 40px rgba(0,0,0,.7);position:relative}" +
        "#gloria-nube .gn-caja::after{content:'';position:absolute;right:46px;bottom:-12px;width:20px;height:20px;background:" + COLOR_FONDO_NUBE + ";border-right:2px solid " + COLOR_DORADO + ";border-bottom:2px solid " + COLOR_DORADO + ";transform:rotate(45deg)}" +
        "#gloria-nube .gn-cabeza{display:flex;align-items:center;gap:10px;margin-bottom:8px}" +
        "#gloria-nube .gn-cabeza img{width:46px;height:46px;border-radius:50%;object-fit:cover;object-position:center 18%;border:2px solid " + COLOR_DORADO + "}" +
        "#gloria-nube h4{margin:0;font-family:'Cinzel',serif;color:" + COLOR_DORADO + ";font-size:18px}" +
        "#gloria-nube p,#gloria-nube li{font-size:14px;line-height:1.45;margin:0}" +
        "#gloria-nube ul{margin:0;padding-left:18px}#gloria-nube li{margin-bottom:4px}" +
        "#gloria-nube .gn-pie{display:flex;align-items:center;gap:8px;margin-top:12px}" +
        "#gloria-nube .gn-puntos{flex:1;display:flex;gap:5px}#gloria-nube .gn-puntos i{width:8px;height:8px;border-radius:50%;background:#6b4a2a}#gloria-nube .gn-puntos i.on{background:" + COLOR_DORADO + "}" +
        "#gloria-nube button{border:0;border-radius:20px;padding:7px 14px;font:700 13px 'Montserrat',sans-serif;cursor:pointer}" +
        "#gloria-nube .gn-sig{background:" + COLOR_DORADO + ";color:#2a1505}#gloria-nube .gn-cerrar{background:transparent;color:#c9b8a0;border:1px solid #6b4a2a}" +
        "#gloria-nube a{color:" + COLOR_DORADO + ";font-weight:700}" +
        "@media(max-width:600px){#gloria-boton span{display:none}#gloria-boton{padding:5px}}" +
        "body:has(#contenedor-juego.visible) #gloria-boton,body:has(#contenedor-juego.visible) #gloria-nube{display:none!important}";
    document.head.appendChild(css);

    var boton = document.createElement("button");
    boton.id = "gloria-boton"; boton.type = "button";
    boton.innerHTML = '<img src="' + FOTO_GLORIA + '" alt="Gloria"><span>' + TEXTO_BOTON + "</span>";
    var nube = document.createElement("div");
    nube.id = "gloria-nube"; nube.setAttribute("role", "dialog"); nube.setAttribute("aria-label", "Gloria te explica cómo se juega");
    document.body.appendChild(nube); document.body.appendChild(boton);

    var paso = 0;
    function pintar() {
        var p = PASOS[paso], cuerpo = "";
        if (p.texto) { cuerpo += "<p>" + p.texto + "</p>"; }
        if (p.lista) { cuerpo += "<ul><li>" + p.lista.join("</li><li>") + "</li></ul>"; }
        if (p.enlace) { cuerpo += '<p style="margin-top:8px">¿Quieres más? Entra a la <a href="/escuela_de_jinete.html">Escuela de Jinete</a>.</p>'; }
        var puntos = "";
        for (var i = 0; i < PASOS.length; i++) { puntos += '<i class="' + (i === paso ? "on" : "") + '"></i>'; }
        var ultimo = paso === PASOS.length - 1;
        nube.innerHTML = '<div class="gn-caja"><div class="gn-cabeza"><img src="' + FOTO_GLORIA + '" alt=""><h4>' + p.titulo + "</h4></div>" + cuerpo +
            '<div class="gn-pie"><span class="gn-puntos">' + puntos + '</span><button type="button" class="gn-cerrar">Cerrar</button><button type="button" class="gn-sig">' + (ultimo ? "¡A correr!" : "Siguiente") + "</button></div></div>";
        nube.querySelector(".gn-cerrar").onclick = cerrar;
        nube.querySelector(".gn-sig").onclick = function () {
            if (ultimo) {
                cerrar();
                if (typeof window.mostrarJuego === "function") { window.mostrarJuego(); } else { location.href = "/?jugar=1"; }
            } else { paso++; pintar(); }
        };
    }
    function cerrar() { nube.classList.remove("abierta"); }
    boton.onclick = function () {
        if (nube.classList.contains("abierta")) { cerrar(); return; }
        paso = 0; pintar(); nube.classList.add("abierta");
    };
})();
