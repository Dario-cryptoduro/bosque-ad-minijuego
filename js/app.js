/**
 * Expedición AD — lógica del juego
 * Exploración visual del bosque. Sin pistas. Sin reglas visibles.
 */

(function () {
  let currentDomain = null;
  let currentOuId = null;
  let selectedObject = null;
  let attempts = 0;
  let gameWon = false;

  const screenIntro = document.getElementById("screen-intro");
  const screenMap = document.getElementById("screen-map");
  const screenDomain = document.getElementById("screen-domain");
  const forestStage = document.getElementById("forest-stage");
  const modalResult = document.getElementById("modal-result");

  function $(id) { return document.getElementById(id); }

  function scopeClass(scope) {
    if (scope === "Global") return "scope-global";
    if (scope === "Universal") return "scope-universal";
    if (scope === "DomainLocal") return "scope-domainlocal";
    return "";
  }

  function scopeLabel(scope) {
    return scope === "DomainLocal" ? "Domain Local" : scope;
  }

  function setAttempts() {
    $("attempts").textContent = attempts;
    $("attempts2").textContent = attempts;
  }

  function showScreen(screen) {
    [screenIntro, screenMap, screenDomain].forEach((s) => (s.hidden = true));
    screen.hidden = false;
  }

  // ---------- Mapa del bosque ----------
  function renderForest() {
    forestStage.innerHTML = "";
    FOREST.domains.forEach((dom) => {
      const card = document.createElement("div");
      card.className = "tree-card" + (dom.isRoot ? " root" : "");
      card.innerHTML = `
        <div class="tree-visual">
          <div class="tree-crown"></div>
          <div class="tree-trunk"></div>
        </div>
        <div class="tree-label">
          <span class="name">${dom.name}</span>
          <span class="tag">${dom.shortDesc}${dom.isRoot ? " · raíz" : ""}</span>
        </div>
      `;
      card.addEventListener("click", () => openDomain(dom));
      forestStage.appendChild(card);
    });
  }

  // ---------- Interior del dominio ----------
  function openDomain(dom) {
    currentDomain = dom;
    currentOuId = dom.ous[0] ? dom.ous[0].id : null;
    selectedObject = null;
    showScreen(screenDomain);
    $("domain-title").textContent = dom.name;

    const info = dom.info;
    $("domain-info").innerHTML = `
      <div class="domain-info-block">
        <p><strong>Rol</strong><br>${info.role}</p>
        <p><strong>Nivel funcional</strong><br>${info.functionalLevel}</p>
        <p><strong>DNS</strong><br>${info.dns}</p>
        <p>${info.note}</p>
      </div>
    `;

    const ouList = $("ou-list");
    ouList.innerHTML = "";
    dom.ous.forEach((ou) => {
      const btn = document.createElement("button");
      btn.className = "ou-btn" + (ou.id === currentOuId ? " active" : "");
      btn.textContent = ou.name;
      btn.addEventListener("click", () => {
        currentOuId = ou.id;
        selectedObject = null;
        document.querySelectorAll(".ou-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderObjects();
        clearDetail();
      });
      ouList.appendChild(btn);
    });

    renderObjects();
    clearDetail();
  }

  function getCurrentOu() {
    if (!currentDomain) return null;
    return currentDomain.ous.find((o) => o.id === currentOuId) || currentDomain.ous[0];
  }

  function renderObjects() {
    const ou = getCurrentOu();
    const grid = $("objects-grid");
    grid.innerHTML = "";
    if (!ou) {
      $("objects-title").textContent = "Objetos";
      $("objects-count").textContent = "0";
      return;
    }

    $("objects-title").textContent = ou.name;
    $("objects-count").textContent = ou.objects.length + " objetos";

    ou.objects.forEach((obj) => {
      const card = document.createElement("div");
      card.className = "object-card";
      card.dataset.id = obj.id;

      let icon = "📄";
      let meta = "";
      if (obj.kind === "group") {
        icon = "👥";
        meta = `<span class="scope-pill ${scopeClass(obj.scope)}">${scopeLabel(obj.scope)}</span>
                <span>${obj.groupType}</span>`;
      } else if (obj.kind === "note") {
        icon = "📝";
        meta = `<span>Nota técnica</span>`;
      }

      card.innerHTML = `
        <div class="oc-icon">${icon}</div>
        <div class="oc-name">${obj.name}</div>
        <div class="oc-meta">${meta}</div>
      `;

      card.addEventListener("click", () => selectObject(obj, card));
      grid.appendChild(card);
    });
  }

  function clearDetail() {
    $("detail-empty").hidden = false;
    $("detail-body").hidden = true;
    $("detail-actions").hidden = true;
    $("detail-body").innerHTML = "";
    document.querySelectorAll(".object-card.selected").forEach((c) => c.classList.remove("selected"));
  }

  function selectObject(obj, cardEl) {
    selectedObject = obj;
    document.querySelectorAll(".object-card.selected").forEach((c) => c.classList.remove("selected"));
    if (cardEl) cardEl.classList.add("selected");

    $("detail-empty").hidden = true;
    $("detail-body").hidden = false;
    $("detail-actions").hidden = gameWon;

    let html = "";
    if (obj.kind === "group") {
      html += `<h3>${obj.name}</h3>`;
      html += `<div class="detail-type">Grupo · ${scopeLabel(obj.scope)} · ${obj.groupType}</div>`;
      html += `<div class="detail-meta-row">
        <span class="meta-chip"><strong>Ámbito</strong> ${scopeLabel(obj.scope)}</span>
        <span class="meta-chip"><strong>Tipo</strong> ${obj.groupType}</span>
      </div>`;
      if (obj.description) {
        html += `<p class="detail-desc">${obj.description}</p>`;
      }
      if (obj.members && obj.members.length) {
        html += `<div class="detail-section-title">Miembros (${obj.members.length})</div>`;
        html += `<ul class="members-list">`;
        obj.members.forEach((m) => {
          html += `<li>
            <span>${m.name}</span>
            <span class="member-side">${m.kind} · ${m.domain}</span>
          </li>`;
        });
        html += `</ul>`;
      }
    } else {
      html += `<h3>${obj.name}</h3>`;
      html += `<div class="detail-type">Nota técnica</div>`;
      html += `<p class="detail-desc">${obj.description || ""}</p>`;
    }

    $("detail-body").innerHTML = html;
  }

  // ---------- Marcar error ----------
  function markError() {
    if (!selectedObject || gameWon) return;

    attempts++;
    setAttempts();

    const body = $("result-body");
    const title = $("result-title");

    if (selectedObject.id === ERROR_ID) {
      gameWon = true;
      $("detail-actions").hidden = true;
      title.textContent = "¡Correcto!";
      body.innerHTML = `
        <div class="result-success">
          <div class="big-icon">🎉</div>
          <h4>Has encontrado el error</h4>
          <p><strong>${selectedObject.name}</strong> es un grupo <em>Global</em> que incluye un miembro de otro dominio.</p>
          <p style="margin-top:12px;">${selectedObject.errorExplain}</p>
          <p style="margin-top:14px;color:var(--text-muted);">Lo lograste en <strong>${attempts}</strong> intento${attempts === 1 ? "" : "s"}.</p>
        </div>
      `;
    } else {
      title.textContent = "No es ese";
      body.innerHTML = `
        <div class="result-fail">
          <div class="big-icon">❌</div>
          <h4>Esa no es la configuración incorrecta</h4>
          <p>Lo que has marcado es válido según las reglas de Active Directory de esta unidad. Sigue investigando.</p>
        </div>
      `;
    }

    openModal(modalResult);
  }

  // ---------- Modal ----------
  function openModal(modal) { modal.classList.add("open"); }
  function closeModal(modal) { modal.classList.remove("open"); }

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(modalResult));
  });
  document.querySelectorAll(".modal-backdrop").forEach((bd) => {
    bd.addEventListener("click", () => closeModal(modalResult));
  });

  // ---------- Navegación ----------
  $("btn-start").addEventListener("click", () => {
    showScreen(screenMap);
    renderForest();
  });

  $("btn-back-intro").addEventListener("click", () => {
    showScreen(screenIntro);
  });

  $("btn-back-map").addEventListener("click", () => {
    currentDomain = null;
    selectedObject = null;
    showScreen(screenMap);
  });

  $("btn-mark").addEventListener("click", markError);

  // Init
  setAttempts();
})();
