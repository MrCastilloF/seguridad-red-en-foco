// -----------------------------------------------------------------------------
// remediacion.js · modo "Resolver issues".
// Ejecuta, riesgo por riesgo, la acción de mitigación y deja la evidencia:
// estado del riesgo, acción ejecutada, solución y sello sobre el equipo afectado.
// Los datos vienen de theme.json → remediacion[].
// -----------------------------------------------------------------------------
const dialogo = document.getElementById("remediacion");
const abrir = document.getElementById("abrir-remediacion");
const cerrar = document.getElementById("cerrar-remediacion");
const lista = document.getElementById("remediacion-lista");
const contador = document.getElementById("remediacion-contador");
const bitacora = document.getElementById("remediacion-bitacora");
const botonTodo = document.getElementById("remediacion-todo");

const estado = new Map(); // id → "pendiente" | "ejecutando" | "resuelto"
let items = [];
let cargado = false;

const hora = () => new Date().toLocaleTimeString("es-CO", { hour12: false });

function registrar(texto) {
  const li = document.createElement("li");
  li.innerHTML = `<span class="hora">${hora()}</span>${texto}`;
  bitacora.appendChild(li);
  bitacora.scrollTop = bitacora.scrollHeight;
}

function actualizarContador() {
  const resueltos = [...estado.values()].filter((v) => v === "resuelto").length;
  contador.textContent = `${resueltos} / ${items.length} resueltos`;
  contador.dataset.estado = resueltos === items.length ? "completo" : "en-curso";
}

function selloEnEscena(item, activo) {
  if (!item.nodos?.length) return;
  for (const nodo of item.nodos) {
    const etiqueta = document.querySelector(`.etiqueta[data-dispositivo="${nodo}"]`);
    if (!etiqueta) continue;
    etiqueta.classList.toggle("resuelto", activo);
    let sello = etiqueta.querySelector(".sello-riesgo");
    if (activo) {
      if (!sello) {
        sello = document.createElement("span");
        sello.className = "sello-riesgo";
        etiqueta.appendChild(sello);
      }
      sello.textContent = `✓ ${item.id} · ${item.chip}`;
      sello.title = item.solucion;
    } else if (sello) {
      sello.remove();
    }
  }
}

function pintarTarjeta(item) {
  const card = document.createElement("article");
  card.className = "riesgo-item";
  card.dataset.riesgo = item.id;
  card.dataset.estado = estado.get(item.id) || "pendiente";
  card.innerHTML = `
    <header class="riesgo-item-cabeza">
      <span class="riesgo-item-id">${item.id}</span>
      <div>
        <h3>${item.titulo}</h3>
        <p class="riesgo-item-causa">${item.causa}</p>
      </div>
      <button class="boton ejecutar" type="button" data-ejecutar="${item.id}">Ejecutar</button>
    </header>
    <div class="riesgo-item-detalle" hidden>
      <dl>
        <div><dt>Acción ejecutada</dt><dd>${item.accion}</dd></div>
        <div><dt>Solución</dt><dd>${item.solucion}</dd></div>
        <div><dt>Elementos obligatorios</dt><dd><ul>${item.elementos.map((e) => `<li>${e}</li>`).join("")}</ul></dd></div>
        <div><dt>Criterio de aceptación</dt><dd>${item.criterio}</dd></div>
      </dl>
    </div>`;
  card.querySelector("[data-ejecutar]").addEventListener("click", () => ejecutar(item.id));
  lista.appendChild(card);
  return card;
}

function tarjeta(id) {
  return lista.querySelector(`.riesgo-item[data-riesgo="${id}"]`);
}

async function ejecutar(id) {
  const item = items.find((i) => i.id === id);
  if (!item || estado.get(id) === "resuelto" || estado.get(id) === "ejecutando") return;
  const card = tarjeta(id);
  const boton = card.querySelector("[data-ejecutar]");

  estado.set(id, "ejecutando");
  card.dataset.estado = "ejecutando";
  boton.disabled = true;
  boton.textContent = "Ejecutando…";
  registrar(`<b>${id}</b> · ejecutando: ${item.titulo.toLowerCase()}`);

  await new Promise((r) => setTimeout(r, 620));

  estado.set(id, "resuelto");
  card.dataset.estado = "resuelto";
  card.querySelector(".riesgo-item-detalle").hidden = false;
  boton.textContent = "Resuelto ✓";
  boton.classList.add("hecho");
  selloEnEscena(item, true);
  registrar(`<b>${id}</b> · resuelto: ${item.chip}. ${item.solucion}`);
  actualizarContador();
}

async function ejecutarTodo() {
  botonTodo.disabled = true;
  for (const item of items) {
    if (estado.get(item.id) !== "resuelto") {
      await ejecutar(item.id);
      await new Promise((r) => setTimeout(r, 260));
    }
  }
  botonTodo.textContent = "Todo resuelto ✓";
  registrar("Recorrido completo: los cinco riesgos quedan con acción, solución y criterio de aceptación.");
}

async function cargar() {
  if (cargado) return;
  try {
    const res = await fetch("./theme.json", { cache: "no-store" });
    const tema = await res.json();
    items = tema.remediacion || [];
    if (!items.length) {
      lista.innerHTML = '<p class="remediacion-vacio">El tema no declara plan de remediación.</p>';
      return;
    }
    items.forEach((i) => estado.set(i.id, "pendiente"));
    lista.innerHTML = "";
    items.forEach(pintarTarjeta);
    actualizarContador();
    cargado = true;
  } catch {
    lista.innerHTML = '<p class="remediacion-vacio">No se pudo leer el plan de remediación.</p>';
  }
}

function mostrar() {
  dialogo.hidden = false;
  document.body.classList.add("con-remediacion");
  cargar();
  cerrar.focus();
}

function ocultar() {
  dialogo.hidden = true;
  document.body.classList.remove("con-remediacion");
  abrir.focus();
}

abrir?.addEventListener("click", mostrar);
cerrar?.addEventListener("click", ocultar);
botonTodo?.addEventListener("click", ejecutarTodo);
dialogo?.addEventListener("click", (e) => {
  if (e.target === dialogo) ocultar();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !dialogo.hidden) ocultar();
});

// ?remediar=1 abre el panel; ?remediar=1&ejecutar=todo lo resuelve de corrido.
// Útil para capturas y demos guiadas.
const params = new URLSearchParams(location.search);
if (params.get("remediar") === "1") {
  window.addEventListener("load", () =>
    setTimeout(async () => {
      mostrar();
      if (params.get("ejecutar") === "todo") {
        await new Promise((r) => setTimeout(r, 400));
        await ejecutarTodo();
      }
    }, 600),
  );
}
