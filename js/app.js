/**
 * Expedición AD — navegación, timer, pistas, FX
 */
(function () {
  "use strict";

  var TOTAL_SECONDS = 18 * 60;
  var HINT_PENALTY = 90;
  var MAX_HINTS = 4;

  var HINTS = [
    "No todo lo que parece raro lo es. Revisa con calma los ámbitos de los grupos y de dónde vienen sus miembros.",
    "Las notas técnicas del bosque están alineadas con lo visto en clase. El fallo no está en una definición genérica.",
    "Fíjate en grupos Global: qué pueden contener y de qué dominio pueden ser sus miembros.",
    "El error está en un grupo de seguridad del dominio raíz, no en un Domain Local ni en un Universal."
  ];

  var currentDomain = null;
  var currentOuId = null;
  var selectedObject = null;
  var attempts = 0;
  var hintsUsed = 0;
  var gameWon = false;
  var gameOver = false;
  var timeLeft = TOTAL_SECONDS;
  var timerId = null;
  var timerStarted = false;

  function $(id) {
    return document.getElementById(id);
  }

  function scopeClass(s) {
    if (s === "Global") return "scope-global";
    if (s === "Universal") return "scope-universal";
    if (s === "DomainLocal") return "scope-domainlocal";
    return "";
  }

  function scopeLabel(s) {
    return s === "DomainLocal" ? "Domain Local" : s || "";
  }

  function formatTime(sec) {
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }

  function updateTimerUI() {
    var t = formatTime(Math.max(0, timeLeft));
    if ($("timer")) $("timer").textContent = t;
    if ($("timer2")) $("timer2").textContent = t;
    var pill = $("timer-pill");
    if (pill) {
      pill.classList.toggle("timer-low", timeLeft <= 120);
      pill.classList.toggle("timer-critical", timeLeft <= 30);
    }
  }

  function setAttempts() {
    if ($("attempts")) $("attempts").textContent = String(attempts);
    if ($("attempts2")) $("attempts2").textContent = String(attempts);
  }

  function showScreen(id) {
    var screens = document.querySelectorAll(".screen");
    for (var i = 0; i < screens.length; i++) {
      var s = screens[i];
      if (s.id === id) {
        s.classList.add("is-active");
        s.style.display = "flex";
      } else {
        s.classList.remove("is-active");
        s.style.display = "none";
      }
    }
  }

  function openModal(id) {
    var m = $(id);
    if (m) m.classList.add("open");
  }

  function closeModal(id) {
    var m = $(id);
    if (m) m.classList.remove("open");
    if (id === "modal-result" && $("modal-content")) {
      $("modal-content").classList.remove("win", "lose");
    }
  }

  function startTimer() {
    if (timerStarted || gameWon || gameOver) return;
    timerStarted = true;
    timeLeft = TOTAL_SECONDS;
    updateTimerUI();
    if (timerId) clearInterval(timerId);
    timerId = setInterval(function () {
      if (gameWon || gameOver) {
        clearInterval(timerId);
        return;
      }
      timeLeft--;
      updateTimerUI();
      if (timeLeft <= 0) {
        timeLeft = 0;
        updateTimerUI();
        clearInterval(timerId);
        onTimeUp();
      }
    }, 1000);
  }

  function stopTimer() {
    if (timerId) clearInterval(timerId);
    timerId = null;
  }

  function onTimeUp() {
    gameOver = true;
    stopTimer();
    playExplosion();
    openModal("modal-timeout");
  }

  function spawnForestParticles() {
    var layer = $("forest-particles");
    if (!layer) return;
    layer.innerHTML = "";
    for (var i = 0; i < 16; i++) {
      var p = document.createElement("span");
      p.className = "forest-particle";
      p.style.left = Math.random() * 100 + "%";
      p.style.animationDelay = Math.random() * 5 + "s";
      p.style.animationDuration = 4 + Math.random() * 4 + "s";
      layer.appendChild(p);
    }
  }

  function playWinFX() {
    var layer = $("fx-layer");
    var content = $("modal-content");
    if (content) {
      content.classList.remove("lose");
      content.classList.add("win");
    }
    if (!layer) return;
    layer.innerHTML = "";
    var colors = ["#22c55e", "#3b82f6", "#fbbf24", "#a78bfa", "#34d399", "#f472b6", "#fff"];
    for (var i = 0; i < 50; i++) {
      var c = document.createElement("span");
      c.className = "confetti";
      c.style.left = Math.random() * 100 + "%";
      c.style.background = colors[i % colors.length];
      c.style.animationDuration = 2 + Math.random() * 2 + "s";
      c.style.animationDelay = Math.random() * 0.35 + "s";
      c.style.width = 6 + Math.random() * 8 + "px";
      c.style.height = 8 + Math.random() * 10 + "px";
      layer.appendChild(c);
    }
    setTimeout(function () {
      if (layer) layer.innerHTML = "";
    }, 4200);
  }

  function playLoseFX() {
    var layer = $("fx-layer");
    var content = $("modal-content");
    if (content) {
      content.classList.remove("win");
      content.classList.add("lose");
    }
    if (layer) {
      layer.classList.remove("flash-lose");
      void layer.offsetWidth;
      layer.classList.add("flash-lose");
      setTimeout(function () {
        layer.classList.remove("flash-lose");
      }, 600);
    }
  }

  function playExplosion() {
    var layer = $("fx-layer");
    if (!layer) return;
    layer.innerHTML = "";
    var boom = document.createElement("div");
    boom.className = "explosion-core";
    layer.appendChild(boom);
    for (var i = 0; i < 28; i++) {
      var shard = document.createElement("span");
      shard.className = "explosion-shard";
      var angle = (i / 28) * Math.PI * 2;
      var dist = 80 + Math.random() * 160;
      shard.style.setProperty("--dx", Math.cos(angle) * dist + "px");
      shard.style.setProperty("--dy", Math.sin(angle) * dist + "px");
      shard.style.background = i % 3 === 0 ? "#ef4444" : i % 3 === 1 ? "#f59e0b" : "#fca5a5";
      layer.appendChild(shard);
    }
    setTimeout(function () {
      layer.innerHTML = "";
    }, 1600);
  }

  function renderForest() {
    var stage = $("forest-stage");
    if (!stage) return;
    stage.innerHTML = "";
    spawnForestParticles();
    if (typeof FOREST === "undefined" || !FOREST.domains) {
      stage.innerHTML =
        "<p style='color:#f88;padding:20px;text-align:center;'>Error cargando data.js</p>";
      return;
    }
    FOREST.domains.forEach(function (dom) {
      var card = document.createElement("div");
      card.className = "tree-card" + (dom.isRoot ? " root" : "");
      card.setAttribute("role", "button");
      card.tabIndex = 0;
      card.innerHTML =
        '<div class="tree-visual"><div class="tree-crown"></div><div class="tree-trunk"></div></div>' +
        '<div class="tree-label"><span class="name">' +
        dom.name +
        '</span><span class="tag">' +
        (dom.shortDesc || "") +
        (dom.isRoot ? " · raíz" : "") +
        "</span></div>";
      card.onclick = function () {
        openDomain(dom);
      };
      stage.appendChild(card);
    });
  }

  function openDomain(dom) {
    if (gameOver) return;
    currentDomain = dom;
    currentOuId = dom.ous && dom.ous[0] ? dom.ous[0].id : null;
    selectedObject = null;
    showScreen("screen-domain");
    if ($("domain-title")) $("domain-title").textContent = dom.name;
    var infoEl = $("domain-info");
    if (infoEl && dom.info) {
      var info = dom.info;
      infoEl.innerHTML =
        '<div class="domain-info-block"><p><strong>Rol</strong><br>' +
        (info.role || "") +
        "</p><p><strong>Nivel funcional</strong><br>" +
        (info.functionalLevel || "") +
        "</p><p><strong>DNS</strong><br>" +
        (info.dns || "") +
        "</p><p>" +
        (info.note || "") +
        "</p></div>";
    }
    var ouList = $("ou-list");
    if (ouList) {
      ouList.innerHTML = "";
      (dom.ous || []).forEach(function (ou) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ou-btn" + (ou.id === currentOuId ? " active" : "");
        btn.textContent = ou.name;
        btn.onclick = function () {
          currentOuId = ou.id;
          selectedObject = null;
          var btns = ouList.querySelectorAll(".ou-btn");
          for (var i = 0; i < btns.length; i++) btns[i].classList.remove("active");
          btn.classList.add("active");
          renderObjects();
          clearDetail();
        };
        ouList.appendChild(btn);
      });
    }
    renderObjects();
    clearDetail();
  }

  function getCurrentOu() {
    if (!currentDomain || !currentDomain.ous) return null;
    for (var i = 0; i < currentDomain.ous.length; i++) {
      if (currentDomain.ous[i].id === currentOuId) return currentDomain.ous[i];
    }
    return currentDomain.ous[0] || null;
  }

  function renderObjects() {
    var ou = getCurrentOu();
    var grid = $("objects-grid");
    if (!grid) return;
    grid.innerHTML = "";
    if ($("objects-title")) $("objects-title").textContent = ou ? ou.name : "Objetos";
    if ($("objects-count"))
      $("objects-count").textContent = ou && ou.objects ? ou.objects.length + " objetos" : "0";
    if (!ou) return;
    (ou.objects || []).forEach(function (obj, idx) {
      var card = document.createElement("div");
      card.className = "object-card";
      card.style.animationDelay = idx * 0.04 + "s";
      var icon = obj.kind === "group" ? "👥" : obj.kind === "note" ? "📝" : "📄";
      var meta = "";
      if (obj.kind === "group") {
        meta =
          '<span class="scope-pill ' +
          scopeClass(obj.scope) +
          '">' +
          scopeLabel(obj.scope) +
          "</span> <span>" +
          (obj.groupType || "") +
          "</span>";
      } else if (obj.kind === "note") meta = "<span>Nota técnica</span>";
      card.innerHTML =
        '<div class="oc-icon">' +
        icon +
        '</div><div class="oc-name">' +
        obj.name +
        '</div><div class="oc-meta">' +
        meta +
        "</div>";
      card.onclick = function () {
        selectObject(obj, card);
      };
      grid.appendChild(card);
    });
  }

  function clearDetail() {
    if ($("detail-empty")) $("detail-empty").hidden = false;
    if ($("detail-body")) {
      $("detail-body").hidden = true;
      $("detail-body").innerHTML = "";
    }
    if ($("detail-actions")) $("detail-actions").hidden = true;
    var sel = document.querySelectorAll(".object-card.selected");
    for (var i = 0; i < sel.length; i++) sel[i].classList.remove("selected");
  }

  function selectObject(obj, cardEl) {
    if (gameOver) return;
    selectedObject = obj;
    var sel = document.querySelectorAll(".object-card.selected");
    for (var i = 0; i < sel.length; i++) sel[i].classList.remove("selected");
    if (cardEl) cardEl.classList.add("selected");
    if ($("detail-empty")) $("detail-empty").hidden = true;
    if ($("detail-body")) $("detail-body").hidden = false;
    if ($("detail-actions")) $("detail-actions").hidden = gameWon || gameOver;
    var html = "";
    if (obj.kind === "group") {
      html += "<h3>" + obj.name + "</h3>";
      html +=
        '<div class="detail-type">Grupo · ' +
        scopeLabel(obj.scope) +
        " · " +
        (obj.groupType || "") +
        "</div>";
      html +=
        '<div class="detail-meta-row"><span class="meta-chip"><strong>Ámbito</strong> ' +
        scopeLabel(obj.scope) +
        '</span><span class="meta-chip"><strong>Tipo</strong> ' +
        (obj.groupType || "") +
        "</span></div>";
      if (obj.description) html += '<p class="detail-desc">' + obj.description + "</p>";
      if (obj.members && obj.members.length) {
        html +=
          '<div class="detail-section-title">Miembros (' +
          obj.members.length +
          ")</div><ul class="members-list">";
        obj.members.forEach(function (m) {
          html +=
            "<li><span>" +
            m.name +
            '</span><span class="member-side">' +
            (m.kind || "") +
            " · " +
            (m.domain || "") +
            "</span></li>";
        });
        html += "</ul>";
      }
    } else {
      html += "<h3>" + obj.name + "</h3><div class="detail-type">Nota técnica</div>";
      html += '<p class="detail-desc">' + (obj.description || "") + "</p>";
    }
    if ($("detail-body")) $("detail-body").innerHTML = html;
  }

  function giveHint() {
    if (gameWon || gameOver) return;
    if (hintsUsed >= MAX_HINTS) {
      $("result-title").textContent = "Sin más pistas";
      $("result-body").innerHTML =
        "<p style='text-align:center;color:#8fa3b8;'>Ya has usado todas las pistas.</p>";
      openModal("modal-result");
      return;
    }
    var text = HINTS[hintsUsed];
    hintsUsed++;
    timeLeft = Math.max(0, timeLeft - HINT_PENALTY);
    updateTimerUI();
    if (timeLeft <= 0) {
      onTimeUp();
      return;
    }
    $("result-title").textContent = "Pista " + hintsUsed + "/" + MAX_HINTS;
    $("result-body").innerHTML =
      '<div class="hint-box"><p>' +
      text +
      '</p><p class="hint-penalty">⏱ −1:30 de tiempo</p></div>';
    openModal("modal-result");
  }

  function markError() {
    if (!selectedObject || gameWon || gameOver) return;
    attempts++;
    setAttempts();
    var errorId = typeof ERROR_ID !== "undefined" ? ERROR_ID : "g-gg-soporte-central";
    if (selectedObject.id === errorId) {
      gameWon = true;
      stopTimer();
      if ($("detail-actions")) $("detail-actions").hidden = true;
      $("result-title").textContent = "¡Correcto!";
      $("result-body").innerHTML =
        '<div class="result-success"><div class="big-icon">🎉</div><h4>Has encontrado el error</h4>' +
        "<p><strong>" +
        selectedObject.name +
        "</strong> es un grupo <em>Global</em> con un miembro de otro dominio.</p>" +
        '<p style="margin-top:12px;">' +
        (selectedObject.errorExplain ||
          "Un grupo Global solo puede contener usuarios y grupos del mismo dominio.") +
        "</p></div>";
      openModal("modal-result");
      playWinFX();
    } else {
      $("result-title").textContent = "No es ese";
      $("result-body").innerHTML =
        '<div class="result-fail"><div class="big-icon">⚠️</div><h4>Esa no es la configuración incorrecta</h4>' +
        "<p>Sigue investigando. El tiempo sigue corriendo.</p></div>";
      openModal("modal-result");
      playLoseFX();
    }
  }

  function resetGame() {
    stopTimer();
    gameWon = false;
    gameOver = false;
    timerStarted = false;
    attempts = 0;
    hintsUsed = 0;
    timeLeft = TOTAL_SECONDS;
    selectedObject = null;
    currentDomain = null;
    setAttempts();
    updateTimerUI();
    closeModal("modal-timeout");
    closeModal("modal-result");
    showScreen("screen-intro");
  }

  function onMissionStart() {
    showScreen("screen-map");
    renderForest();
    startTimer();
  }

  window.ExpedicionAD = {
    onMissionStart: onMissionStart,
    openBriefing: function () {
      openModal("modal-brief");
    }
  };

  function init() {
    showScreen("screen-intro");
    updateTimerUI();
    setAttempts();

    var btnStart = $("btn-start");
    if (btnStart) {
      btnStart.addEventListener("click", function (e) {
        e.preventDefault();
        openModal("modal-brief");
      });
    }

    var btnBriefGo = $("btn-brief-go");
    if (btnBriefGo) {
      btnBriefGo.addEventListener("click", function (e) {
        e.preventDefault();
        closeModal("modal-brief");
        onMissionStart();
      });
    }

    if ($("btn-back-intro")) {
      $("btn-back-intro").onclick = function () {
        if (!gameWon && !gameOver && timerStarted) {
          if (!confirm("¿Salir? Se perderá el progreso.")) return;
        }
        resetGame();
      };
    }
    if ($("btn-back-map")) {
      $("btn-back-map").onclick = function () {
        currentDomain = null;
        selectedObject = null;
        showScreen("screen-map");
      };
    }
    if ($("btn-mark")) {
      $("btn-mark").onclick = function (e) {
        e.preventDefault();
        markError();
      };
    }
    if ($("btn-hint")) $("btn-hint").onclick = giveHint;
    if ($("btn-hint2")) $("btn-hint2").onclick = giveHint;
    if ($("btn-retry")) $("btn-retry").onclick = resetGame;

    document.querySelectorAll("[data-close-result]").forEach(function (el) {
      el.onclick = function () {
        closeModal("modal-result");
      };
    });

    console.log("[Expedición AD] listo");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
