// -----------------------------------------------------------------------------
// inventario.js · ventana con las 16 líneas del BOM.
// Se alimenta de theme.json (campo "inventario"), que es la única fuente de datos.
// -----------------------------------------------------------------------------
const dialogo = document.getElementById("inventario");
const abrir = document.getElementById("abrir-inventario");
const cerrar = document.getElementById("cerrar-inventario");
const cuerpo = document.getElementById("inventario-cuerpo");
const total = document.getElementById("inventario-total");

let cargado = false;
let ultimoFoco = null;

async function pintar() {
  if (cargado) return;
  try {
    const res = await fetch("./theme.json", { cache: "no-store" });
    const tema = await res.json();
    const lineas = tema.inventario || [];
    if (!lineas.length) {
      cuerpo.innerHTML = '<tr><td colspan="6">El tema no declara inventario.</td></tr>';
      return;
    }
    cuerpo.innerHTML = lineas
      .map(
        (l) => `<tr>
          <td class="num">${l.n}</td>
          <td class="elemento">${l.elemento}</td>
          <td class="sku">${l.sku}</td>
          <td><span class="tipo">${l.tipo}</span></td>
          <td class="num cant">${l.cant}</td>
          <td class="donde">${l.enDemo}</td>
        </tr>`,
      )
      .join("");
    total.textContent = lineas.reduce((t, l) => t + l.cant, 0);
    cargado = true;
  } catch {
    cuerpo.innerHTML = '<tr><td colspan="6">No se pudo leer el inventario.</td></tr>';
  }
}

function mostrar() {
  ultimoFoco = document.activeElement;
  dialogo.hidden = false;
  solicitarPintado();
  document.body.classList.add("con-inventario");
  cerrar.focus();
}

function ocultar() {
  dialogo.hidden = true;
  document.body.classList.remove("con-inventario");
  ultimoFoco?.focus?.();
}

function solicitarPintado() {
  pintar().catch(() => {});
}

abrir?.addEventListener("click", mostrar);
cerrar?.addEventListener("click", ocultar);
dialogo?.addEventListener("click", (e) => {
  if (e.target === dialogo) ocultar();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !dialogo.hidden) ocultar();
});
