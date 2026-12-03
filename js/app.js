/**
 * Lógica principal del minijuego Bosque AD
 */

(function () {
  // Estado del juego
  let selectedNode = null;
  let attempts = 0;
  let hintsUsed = 0;
  const MAX_HINTS = 3;
  let gameWon = false;

  // Elementos del DOM
  const treeEl = document.getElementById("tree");
  const detailTitle = document.getElementById("detail-title");
  const detailContent = document.getElementById("detail-content");
  const actionBar = document.getElementById("action-bar");
  const btnAccuse = document.getElementById("btn-accuse");
  const btnHint = document.getElementById("btn-hint");
  const btnRules = document.getElementById("btn-rules");
  const attemptsEl = document.getElementById("attempts");
  const hintsEl = document.getElementById("hints-used");
  const domainCountEl = document.getElementById("domain-count");
  const selectedPathEl = document.getElementById("selected-path");
  const modalRules = document.getElementById("modal-rules");
  const modalResult = document.getElementById("modal-result");

  // ---------- Utilidades ----------
  function scopeClass(scope) {
    if (scope === "Global") return "scope-global";
    if (scope === "Universal") return "scope-universal";
    if (scope === "DomainLocal") return "scope-domainlocal";
    return "";
  }

  function scopeLabel(scope) {
    if (scope === "DomainLocal") return "Domain Local";
    return scope;
  }

  function countDomains() {
    let count = 0;
    FOREST.trees.forEach((t) => (count += t.domains.length));
    return count;
  }

  // ---------- Render del árbol ----------
  function createTreeItem(node, depth = 0) {
    const wrapper = document.createElement("div");
    wrapper.className = "tree-node";
    wrapper.dataset.id = node.id;

    const item = document.createElement("div");
    item.className = "tree-item";
    item.style.paddingLeft = `${8 + depth * 4}px`;

    const hasChildren =
      (node.domains && node.domains.length) ||
      (node.ous && node.ous.length) ||
      (node.groups && node.groups.length) ||
      (node.trees && node.trees.length);

    const toggle = document.createElement("span");
    toggle.className = "tree-toggle" + (hasChildren ? "" : " empty");
    toggle.textContent = hasChildren ? "▸" : "";
    item.appendChild(toggle);

    const icon = document.createElement("span");
    icon.className = "tree-icon";
    if (node.type === "forest") icon.textContent = "🌲";
    else if (node.type === "domain") icon.textContent = "🖥️";
    else if (node.type === "ou") icon.textContent = "📁";
    else if (node.type === "group") icon.textContent = "👥";
    else icon.textContent = "•";
    item.appendChild(icon);

    const label = document.createElement("span");
    label.className = "tree-label";
    label.textContent = node.name;
    item.appendChild(label);

    if (node.type === "group" && node.scope) {
      const badge = document.createElement("span");
      badge.className = "scope-badge " + scopeClass(node.scope);
      badge.textContent = node.scope === "DomainLocal" ? "DL" : node.scope[0];
      item.appendChild(badge);
    }

    item.addEventListener("click", (e) => {
      e.stopPropagation();
      selectNode(node, item);
    });

    // Toggle children
    if (hasChildren) {
      const childrenContainer = document.createElement("div");
      childrenContainer.className = "tree-children collapsed";

      toggle.addEventListener("click", (e) => {
        e.stopPropagation();
        const isCollapsed = childrenContainer.classList.contains("collapsed");
        childrenContainer.classList.toggle("collapsed");
        toggle.textContent = isCollapsed ? "▾" : "▸";
      });

      // Populate children
      if (node.trees) {
        node.trees.forEach((tree) => {
          // Tree is just a label group
          const treeLabel = document.createElement("div");
          treeLabel.className = "tree-item";
          treeLabel.style.paddingLeft = `${8 + (depth + 1) * 4}px`;
          treeLabel.style.color = "var(--text-muted)";
          treeLabel.style.fontSize = "0.8rem";
          treeLabel.innerHTML = `<span class="tree-toggle empty"></span><span class="tree-icon">🌳</span><span class="tree-label">${tree.name}</span>`;
          childrenContainer.appendChild(treeLabel);

          tree.domains.forEach((dom) => {
            childrenContainer.appendChild(createTreeItem(dom, depth + 2));
          });
        });
      }
      if (node.domains) {
        node.domains.forEach((dom) => {
          childrenContainer.appendChild(createTreeItem(dom, depth + 1));
        });
      }
      if (node.ous) {
        node.ous.forEach((ou) => {
          childrenContainer.appendChild(createTreeItem(ou, depth + 1));
        });
      }
      if (node.groups) {
        node.groups.forEach((g) => {
          childrenContainer.appendChild(createTreeItem(g, depth + 1));
        });
      }

      wrapper.appendChild(item);
      wrapper.appendChild(childrenContainer);

      // Expand root by default
      if (node.type === "forest" || depth === 0) {
        childrenContainer.classList.remove("collapsed");
        toggle.textContent = "▾";
      }
    } else {
      wrapper.appendChild(item);
    }

    return wrapper;
  }

  function renderTree() {
    treeEl.innerHTML = "";
    const forestNode = {
      id: "forest",
      name: FOREST.name + " (Bosque)",
      type: "forest",
      trees: FOREST.trees,
      description: FOREST.description
    };
    treeEl.appendChild(createTreeItem(forestNode));
    domainCountEl.textContent = countDomains() + " dominios";
  }

  // ---------- Selección y detalle ----------
  function selectNode(node, itemEl) {
    // Quitar active anterior
    document.querySelectorAll(".tree-item.active").forEach((el) => {
      el.classList.remove("active");
    });
    if (itemEl) itemEl.classList.add("active");

    selectedNode = node;
    renderDetail(node);
  }

  function renderDetail(node) {
    detailTitle.textContent = node.name;

    let html = `<div class="detail-card">`;

    if (node.type === "forest") {
      html += `<h3>🌲 Bosque: ${node.name}</h3>`;
      html += `<p class="description">${node.description || ""}</p>`;
      html += `<div class="section-title">Árboles</div><ul class="members-list">`;
      FOREST.trees.forEach((t) => {
        html += `<li>${t.name} <span class="member-type">${t.domains.length} dominio(s)</span></li>`;
      });
      html += `</ul>`;
    } else if (node.type === "domain") {
      html += `<h3>🖥️ Dominio: ${node.name}</h3>`;
      if (node.isRoot) html += `<div class="meta-item" style="display:inline-block;margin-bottom:8px;"><strong>Tipo</strong> Dominio raíz</div>`;
      html += `<p class="description">${node.description || ""}</p>`;
      if (node.ous && node.ous.length) {
        html += `<div class="section-title">Unidades Organizativas</div><ul class="members-list">`;
        node.ous.forEach((ou) => {
          html += `<li>${ou.name} <span class="member-type">${ou.groups ? ou.groups.length : 0} grupos</span></li>`;
        });
        html += `</ul>`;
      }
    } else if (node.type === "ou") {
      html += `<h3>📁 Unidad Organizativa: ${node.name}</h3>`;
      if (node.groups && node.groups.length) {
        html += `<div class="section-title">Grupos</div><ul class="members-list">`;
        node.groups.forEach((g) => {
          html += `<li>${g.name} <span class="member-type">${scopeLabel(g.scope)} · ${g.groupType}</span></li>`;
        });
        html += `</ul>`;
      } else {
        html += `<p class="description">Esta UO no contiene grupos.</p>`;
      }
    } else if (node.type === "group") {
      html += `<h3>👥 Grupo: ${node.name}</h3>`;
      html += `<div class="detail-meta">`;
      html += `<span class="meta-item"><strong>Ámbito</strong> <span class="scope-badge ${scopeClass(node.scope)}">${scopeLabel(node.scope)}</span></span>`;
      html += `<span class="meta-item"><strong>Tipo</strong> ${node.groupType}</span>`;
      html += `</div>`;
      if (node.description) {
        html += `<p class="description">${node.description}</p>`;
      }
      if (node.members && node.members.length) {
        html += `<div class="section-title">Miembros (${node.members.length})</div><ul class="members-list">`;
        node.members.forEach((m) => {
          html += `<li>
            <span>${m.name}</span>
            <span class="member-type">${m.type} · ${m.domain}</span>
          </li>`;
        });
        html += `</ul>`;
      } else {
        html += `<p class="description">Este grupo no tiene miembros.</p>`;
      }
    }

    html += `</div>`;
    detailContent.innerHTML = html;

    // Mostrar barra de acción solo para grupos
    if (node.type === "group" && !gameWon) {
      actionBar.style.display = "flex";
    } else {
      actionBar.style.display = "none";
    }

    // Path en footer
    selectedPathEl.textContent = node.type === "group"
      ? `Seleccionado: ${node.name} (${scopeLabel(node.scope)})`
      : node.name;
  }

  // ---------- Acusar ----------
  function accuse() {
    if (!selectedNode || selectedNode.type !== "group" || gameWon) return;

    attempts++;
    attemptsEl.textContent = attempts;

    if (selectedNode.id === WRONG_GROUP_ID) {
      // ¡Acierto!
      gameWon = true;
      actionBar.style.display = "none";

      const body = document.getElementById("result-body");
      document.getElementById("result-title").textContent = "¡Correcto!";
      body.innerHTML = `
        <div class="result-success">
          <div class="big-icon">🎉</div>
          <h4>¡Has encontrado el grupo incorrecto!</h4>
          <p><strong>${selectedNode.name}</strong> es un grupo <em>Global</em> que contiene un miembro de otro dominio.</p>
          <p style="margin-top:10px;color:var(--text-muted);font-size:0.9rem;">
            ${selectedNode.wrongReason}
          </p>
          <p style="margin-top:14px;">Lo has conseguido en <strong>${attempts}</strong> intento${attempts === 1 ? "" : "s"}${hintsUsed > 0 ? ` y ${hintsUsed} pista${hintsUsed === 1 ? "" : "s"}` : ""}.</p>
        </div>
      `;
      openModal(modalResult);
    } else {
      // Fallo
      const body = document.getElementById("result-body");
      document.getElementById("result-title").textContent = "Incorrecto";
      let extra = "";
      if (attempts >= 3 && hintsUsed < MAX_HINTS) {
        extra = `<div class="hint-box">💡 Llevas ${attempts} intentos. Puedes pedir una pista si quieres.</div>`;
      }
      body.innerHTML = `
        <div class="result-fail">
          <div class="big-icon">❌</div>
          <h4>Ese no es el grupo incorrecto</h4>
          <p><strong>${selectedNode.name}</strong> está bien configurado según las reglas de ámbito.</p>
          ${extra}
        </div>
      `;
      openModal(modalResult);
    }
  }

  // ---------- Pistas ----------
  const HINTS = [
    "El grupo incorrecto está en el dominio raíz (empresa.local).",
    "Está dentro de la Unidad Organizativa <strong>IT</strong>.",
    "Es un grupo <strong>Global</strong> que tiene un miembro que no debería poder tener."
  ];

  function giveHint() {
    if (gameWon) return;
    if (hintsUsed >= MAX_HINTS) {
      alert("Ya has usado todas las pistas disponibles.");
      return;
    }

    const hint = HINTS[hintsUsed];
    hintsUsed++;
    hintsEl.textContent = `${hintsUsed}/${MAX_HINTS}`;

    const body = document.getElementById("result-body");
    document.getElementById("result-title").textContent = `Pista ${hintsUsed}`;
    body.innerHTML = `
      <div class="hint-box" style="margin:0;">
        <strong>💡 Pista ${hintsUsed}:</strong><br><br>
        ${hint}
      </div>
    `;
    openModal(modalResult);
  }

  // ---------- Modales ----------
  function openModal(modal) {
    modal.classList.add("open");
  }

  function closeModal(modal) {
    modal.classList.remove("open");
  }

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => {
      closeModal(modalRules);
      closeModal(modalResult);
    });
  });

  document.querySelectorAll(".modal-backdrop").forEach((bd) => {
    bd.addEventListener("click", () => {
      closeModal(modalRules);
      closeModal(modalResult);
    });
  });

  // ---------- Eventos ----------
  btnAccuse.addEventListener("click", accuse);
  btnHint.addEventListener("click", giveHint);
  btnRules.addEventListener("click", () => openModal(modalRules));

  // ---------- Init ----------
  renderTree();
})();
