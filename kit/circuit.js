// Rasa Kit · circuit.js — wires a .rk-pcb board: node positions, Manhattan traces,
// solder pads and travelling signals. MIT.
//
//   pcbBoard(el, { links: [[0,1],[1,2]], chain: true })
//
// Nodes are ordinary buttons inside the board with --x / --y (percent):
//   <button class="pcb-node" style="--x:18%;--y:24%">…</button>
// circuit.js draws the trace layer behind them. Re-run on DOM change.
// No ResizeObserver needed: the SVG uses a 0..100 viewBox, so it follows any size.

const NS = "http://www.w3.org/2000/svg";

const svgEl = (name, attrs = {}) => {
  const el = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
};

const readPos = (el) => {
  const cs = getComputedStyle(el);
  const x = parseFloat(el.dataset.x ?? cs.getPropertyValue("--x")) || 0;
  const y = parseFloat(el.dataset.y ?? cs.getPropertyValue("--y")) || 0;
  return { x, y };
};

/** rounded Manhattan route between two points, in viewBox units */
function route(a, b, r = 4) {
  if (Math.abs(a.x - b.x) < 0.5) return `M${a.x} ${a.y} L${b.x} ${b.y}`;
  if (Math.abs(a.y - b.y) < 0.5) return `M${a.x} ${a.y} L${b.x} ${b.y}`;
  const mx = (a.x + b.x) / 2;
  const dir = Math.sign(b.x - a.x);
  const s = Math.min(r, Math.abs(b.x - a.x) / 2, Math.abs(b.y - a.y) / 2);
  return [
    `M${a.x} ${a.y}`,
    `H${mx - dir * s}`,
    `Q${mx} ${a.y} ${mx} ${a.y + Math.sign(b.y - a.y) * s}`,
    `V${b.y - Math.sign(b.y - a.y) * s}`,
    `Q${mx} ${b.y} ${mx + dir * s} ${b.y}`,
    `H${b.x}`,
  ].join(" ");
}

export function pcbBoard(host, o = {}) {
  if (!host) return null;
  host.dataset.pcb = "on";
  const nodes = [...host.querySelectorAll(".pcb-node")];
  if (!nodes.length) return null;

  let svg = host.querySelector(".pcb-svg");
  if (!svg) {
    svg = svgEl("svg", { class: "pcb-svg", viewBox: "0 0 100 100", preserveAspectRatio: "none", "aria-hidden": "true" });
    host.prepend(svg);
  }
  svg.replaceChildren();

  const pos = nodes.map(readPos);
  const links = o.links || nodes.slice(1).map((_, i) => [i, i + 1]);
  const hot = new Set(o.hot || []);

  links.forEach(([i, j], k) => {
    if (!pos[i] || !pos[j]) return;
    const d = route(pos[i], pos[j], 3);
    const wire = svgEl("path", { d, class: `pcb-wire${hot.has(k) ? " hot" : ""}` });
    svg.append(wire);

    const sig = svgEl("path", {
      d,
      class: `pcb-signal${k % 3 ? ` s${(k % 3) + 1}` : ""}`,
      style: `animation-delay:${(k * -0.7).toFixed(2)}s`,
    });
    svg.append(sig);

    for (const [p, n] of [[pos[i], nodes[i]], [pos[j], nodes[j]]]) {
      if (n.querySelector(".pcb-pad")) continue;
      const pad = document.createElement("i");
      pad.className = "pcb-pad";
      pad.style.insetInlineStart = `${p.x}%`;
      pad.style.insetBlockStart = `${p.y}%`;
      n.append(pad);
    }
  });

  // a spark sitting on the brightest junction
  if (pos.length > 1) {
    const mid = pos[Math.floor(pos.length / 2)];
    svg.append(svgEl("circle", { cx: mid.x, cy: mid.y, r: 0.7, class: "pcb-spark" }));
  }

  return {
    svg,
    nodes,
    redraw() {
      return pcbBoard(host, o);
    },
  };
}

/** auto-boot: any [data-pcb] board is wired on load, and on DOM mutations inside it */
export function bootBoards(scope = document) {
  const boards = [...scope.querySelectorAll("[data-pcb]")];
  for (const b of boards) {
    pcbBoard(b, {});
    if (typeof MutationObserver !== "undefined" && !b._pcbMo) {
      let t = 0;
      b._pcbMo = new MutationObserver(() => {
        clearTimeout(t);
        t = setTimeout(() => pcbBoard(b, {}), 120);
      });
      b._pcbMo.observe(b, { childList: true, subtree: false });
    }
  }
  return boards.length;
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => bootBoards());
  else bootBoards();
}
