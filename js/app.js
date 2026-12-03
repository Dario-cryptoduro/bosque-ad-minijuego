/**
 * Expedición AD — lógica + animaciones
 */
(function () {
  "use strict";

  var currentDomain = null;
  var currentOuId = null;
  var selectedObject = null;
  var attempts = 0;
  var gameWon = false;

  function $(id) {
    return document.getElementById(id);
  }

  function scopeClass(scope) {
    if (scope === "Global") return "scope-global";
    if (scope === "Universal") return "scope-universal";
    if (scope === "DomainLocal") return "scope-domainlocal";
    return "";
  }

  function scopeLabel(scope) {
    return scope === "DomainLocal" ? "Domain Local" : scope || "";
  }

  function setAttempts() {
    var a1 = $("attempts");
    var a2 = $("attempts2");
    if (a1) {
      a1.textContent = String(attempts);
      a1.parentElement.classList.remove("bump");
      void a1.parentElement.offsetWidth;
      a1.parentElement.classList.add("bump");
    }
    if (a2) a2.textContent = String(attempts);
  }

  function showScreen(id) {
    ["screen-intro", "screen-map", "screen-domain"].forEach(function (sid) {
      var el = $(sid);
      if (!el) return;
      if (sid === id) {
        el.removeAttribute("hidden");
        el.style.display = "";
        el.classList.add("is-active");
      } else {
        el.setAttribute("hidden", "");
        el.style.display = "none";
        el.classList.remove("is-active");
      }
    });
  }

  /* ---------- FX ---------- */
  function spawnForestParticles() {
    var layer = $("forest-particles");
    if (!layer) return;
    layer.innerHTML = "";
    for (var i = 0; i < 18; i++) {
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
    var colors = ["#22c55e", "#3b82f6", "#fbbf24", "#a78bfa", "#34d399", "#f472b6", "#ffffff"];
    for (var i = 0; i < 55; i++) {
      var c = document.createElement("span");
      c.className = "confetti";
      c.style.left = Math.random() * 100 + "%";
      c.style.background = colors[i % colors.length];
      c.style.animationDuration = 2 + Math.random() * 2.2 + "s";
      c.style.animationDelay = Math.random() * 0.4 + "s";
      c.style.width = 6 + Math.random() * 8 + "px";
      c.style.height = 8 + Math.random() * 10 + "px";
      c.style.transform = "rotate(" + Math.random() * 360 + "deg)";
      layer.appendChild(c);
    }
    setTimeout(function () {
      if (layer) layer.innerHTML = "";
    }, 4500);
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

  /* ---------- Forest ---------- */
  function renderForest() {
    var stage = $("forest-stage");
    if (!stage) return;
    stage.innerHTML = "";
    spawnForestParticles();

    if (typeof FOREST === "undefined" || !FOREST.domains) {
      stage.innerHTML =
        "<p style='color:#f88;padding:20px;'>Error: no se cargaron los datos del bosque (data.js).</p>";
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

      card.addEventListener("click", function () {
        openDomain(dom);
      });
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openDomain(dom);
        }
      });
      stage.appendChild(card);
    });
  }

  /* ---------- Domain ---------- */
  function openDomain(dom) {
    currentDomain = dom;
    currentOuId = dom.ous && dom.ous[0] ? dom.ous[0].id : null;
    selectedObject = null;
    showScreen("screen-domain");

    var title = $("domain-title");
    if (title) title.textContent = dom.name;

    var infoEl = $("domain-info");
    if (infoEl && dom.info) {
      var info = dom.info;
      infoEl.innerHTML =
        '<div class="domain-info-block">' +
        "<p><strong>Rol</strong><br>" +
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
        btn.addEventListener("click", function () {
          currentOuId = ou.id;
          selectedObject = null;
          ouList.querySelectorAll(".ou-btn").forEach(function (b) {
            b.classList.remove("active");
          });
          btn.classList.add("active");
          renderObjects();
          clearDetail();
        });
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
    var titleEl = $("objects-title");
    var countEl = $("objects-count");
    if (!grid) return;
    grid.innerHTML = "";
    if (!ou) {
      if (titleEl) titleEl.textContent = "Objetos";
      if (countEl) countEl.textContent = "0";
      return;
    }
    if (titleEl) titleEl.textContent = ou.name;
    if (countEl) countEl.textContent = (ou.objects ? ou.objects.length : 0) + " objetos";

    (ou.objects || []).forEach(function (obj, idx) {
      var card = document.createElement("div");
      card.className = "object-card";
      card.style.animationDelay = idx * 0.04 + "s";
      card.dataset.id = obj.id;

      var icon = "📄";
      var meta = "";
      if (obj.kind === "group") {
        icon = "👥";
        meta =
          '<span class="scope-pill ' +
          scopeClass(obj.scope) +
          '">' +
          scopeLabel(obj.scope) +
          "</span> <span>" +
          (obj.groupType || "") +
          "</span>";
      } else if (obj.kind === "note") {
        icon = "📝";
        meta = "<span>Nota técnica</span>";
      }

      card.innerHTML =
        '<div class="oc-icon">' +
        icon +
        '</div><div class="oc-name">' +
        obj.name +
        '</div><div class="oc-meta">' +
        meta +
        "</div>";

      card.addEventListener("click", function () {
        selectObject(obj, card);
      });
      grid.appendChild(card);
    });
  }

  function clearDetail() {
    var empty = $("detail-empty");
    var body = $("detail-body");
    var actions = $("detail-actions");
    if (empty) empty.hidden = false;
    if (body) {
      body.hidden = true;
      body.innerHTML = "";
    }
    if (actions) actions.hidden = true;
    document.querySelectorAll(".object-card.selected").forEach(function (c) {
      c.classList.remove("selected");
    });
  }

  function selectObject(obj, cardEl) {
    selectedObject = obj;
    document.querySelectorAll(".object-card.selected").forEach(function (c) {
      c.classList.remove("selected");
    });
    if (cardEl) cardEl.classList.add("selected");

    var empty = $("detail-empty");
    var body = $("detail-body");
    var actions = $("detail-actions");
    if (empty) empty.hidden = true;
    if (body) body.hidden = false;
    if (actions) actions.hidden = gameWon;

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
      html += "<h3>" + obj.name + "</h3>";
      html += '<div class="detail-type">Nota técnica</div>';
      html += '<p class="detail-desc">' + (obj.description || "") + "</p>";
    }
    if (body) body.innerHTML = html;
  }

  /* ---------- Mark ---------- */
  function markError() {
    if (!selectedObject || gameWon) return;

    attempts++;
    setAttempts();

    var body = $("result-body");
    var title = $("result-title");
    var errorId = typeof ERROR_ID !== "undefined" ? ERROR_ID : "g-gg-soporte-central";

    if (selectedObject.id === errorId) {
      gameWon = true;
      var actions = $("detail-actions");
      if (actions) actions.hidden = true;
      if (title) title.textContent = "¡Correcto!";
      if (body) {
        body.innerHTML =
          '<div class="result-success">' +
          '<div class="big-icon">🎉</div>' +
          "<h4>Has encontrado el error</h4>" +
          "<p><strong>" +
          selectedObject.name +
          "</strong> es un grupo <em>Global</em> que incluye un miembro de otro dominio.</p>" +
          '<p style="margin-top:12px;">' +
          (selectedObject.errorExplain ||
            "Un grupo Global solo puede contener usuarios y grupos del mismo dominio.") +
          "</p>" +
          '<p style="margin-top:14px;color:var(--text-muted);">Lo lograste en <strong>' +
          attempts +
          "</strong> intento" +
          (attempts === 1 ? "" : "s") +
          ".</p></div>";
      }
      openModal();
      playWinFX();
    } else {
      if (title) title.textContent = "No es ese";
      if (body) {
        body.innerHTML =
          '<div class="result-fail">' +
          '<div class="big-icon">⚠️</div>' +
          "<h4>Esa no es la configuración incorrecta</h4>" +
          "<p>Lo que has marcado es válido según las reglas de Active Directory. Sigue investigando el bosque.</p></div>";
      }
      openModal();
      playLoseFX();
    }
  }

  function openModal() {
    var modal = $("modal-result");
    if (modal) modal.classList.add("open");
  }

  function closeModal() {
    var modal = $("modal-result");
    var content = $("modal-content");
    if (modal) modal.classList.remove("open");
    if (content) content.classList.remove("win", "lose");
  }

  function init() {
    setAttempts();
    showScreen("screen-intro");

    var btnStart = $("btn-start");
    if (btnStart) {
      btnStart.addEventListener("click", function (e) {
        e.preventDefault();
        showScreen("screen-map");
        renderForest();
      });
    }

    var btnBackIntro = $("btn-back-intro");
    if (btnBackIntro) {
      btnBackIntro.addEventListener("click", function () {
        showScreen("screen-intro");
      });
    }

    var btnBackMap = $("btn-back-map");
    if (btnBackMap) {
      btnBackMap.addEventListener("click", function () {
        currentDomain = null;
        selectedObject = null;
        showScreen("screen-map");
      });
    }

    var btnMark = $("btn-mark");
    if (btnMark) {
      btnMark.addEventListener("click", function (e) {
        e.preventDefault();
        markError();
      });
    }

    document.querySelectorAll("[data-close]").forEach(function (btn) {
      btn.addEventListener("click", closeModal);
    });
    document.querySelectorAll(".modal-backdrop").forEach(function (bd) {
      bd.addEventListener("click", closeModal);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
