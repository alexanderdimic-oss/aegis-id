# Aegis-ID

**Contextual Intelligence Layer** for manufacturer part identification — a Jarvis-like orbital interface that moves beyond static forms toward immersive, predictive part intelligence.

![Aegis-ID Orbital Interface](docs/screenshot-orbital.webp)

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser (desktop 1280px+ recommended).

## What It Does

Aegis-ID deconstructs manufacturer part numbers in real time, visualizes intelligence as floating **Data Shards** around **The Iris**, and surfaces compliance, similarity, and supply-chain signals through a cinematic dark UI.

### The Orbital Interface

- **The Iris** — center glowing ring; drop/type a Part ID, upload a photo, or drop a PDF
- **Data Shards** — translucent cards that explode outward on analysis (manufacturer, package, lifecycle, specs)
- **Color language** — cyan = normal · amber = manufacturer conflict · red = obsolete/EOL

### Pattern Engine — Syntactic Deconstruction

As you type, segments are underlined and decoded live:

| MPN | Segments |
|-----|----------|
| `SN74HC04N` | SN → Texas Instruments · 74HC → High-speed CMOS · 04 → Hex Inverter · N → PDIP |
| `GRM188R71H104KA93D` | GRM → Murata · 188 → 0603 · 104 → 0.1µF · K → ±10% |

Seeded pattern library: TI SN74*, Murata GRM*, STM32*, Analog Devices AD*, Microchip AT*, Vishay CRCW*, Infineon `6ED*` / EiceDRIVER.

### Intelligence pack

Every analyzed MPN is hydrated into a structured dossier (mock, but field-complete):

- Identity, heritage brand, family/series, category
- Mechanical: package, pin count, mount, dimensions, MSL, ESD
- Electrical / parametric spec entries with units
- Lifecycle + PCN history
- Second-source map with fit class (drop-in / functional / pin-compatible)
- Authorized distributor crawl (stock, pack, MOQ, PCN)
- Inventory context (qty, projects, ABC class)
- Supply-risk score
- Datasheet + CAD asset flags
- **Export JSON** from the dossier or command `export`

## Sample Part IDs to Try

| Part ID | What to expect |
|---------|----------------|
| `SN74HC04N` | Live TI logic decoding, cyan shards, ~4 week lead time |
| `GRM188R71H104KA93D` | Murata MLCC breakdown, 3D capacitor visual, CAD download button, AVX alternative in chat |
| `LM358N` | **Amber conflict** — dual manufacturer branding warning |
| `NE555P` | **Red EOL** — NRND lifecycle, constrained supply |
| `STM32F103C8T6` | STM32 MCU with heuristic segment parsing |
| `6ED1055-1CB00-0BA2` | Infineon EiceDRIVER 3-phase gate driver, PG-DSO-36 |

### Command Bar Examples

```
analyze 6ED1055-1CB00-0BA2
export
pcn
datasheet
lookup SN74HC04N
ghost
```

## UI Modules

| Module | Nav Tab | Description |
|--------|---------|-------------|
| **Orbital View** | Orbital | Iris + Data Shards + Distributor Ping |
| **Ghost Overlay** | Ghost OCR | Mock camera/OCR mode with PCB bounding boxes and hover HUD chips |
| **Similarity Matrix** | Similarity | Levenshtein-based "Did you mean…" with neural-web orbiting nodes |
| **Compliance Pulse** | Compliance | RoHS / REACH / Reliability gauges with heartbeat animation |

### Parallel Extraction Stages

Visible pipeline: **Lexical Parse** → **Predicted Spec** → **Cross-Ref Crawl**

Distributor pings (Mouser, DigiKey, Arrow) resolve with staggered mock results and PCN notes.

## Screenshots

To capture screenshots for documentation:

1. Run `npm run dev`
2. Open the app at 1280×800 or larger
3. Use your OS screenshot tool on each view:
   - Orbital view with `SN74HC04N` analyzed
   - Ghost Overlay with a bounding box hovered
   - Similarity Matrix
   - Compliance Pulse with `NE555P` loaded

Save to `docs/` as `screenshot-orbital.png`, `screenshot-ghost.png`, etc.

## Tech Stack

- **React 19** + **TypeScript** + **Vite 6**
- CSS 3D transforms for orbital shards and capacitor visual
- Client-side mock services (no real distributor API credentials)
- Levenshtein distance for similarity matching

## Project Structure

```
src/
├── components/     # Iris, DataShards, GhostOverlay, SimilarityMatrix, etc.
├── data/           # Pattern library, mock parts, inventory history
├── services/       # Pattern engine, part lookup, Levenshtein
└── types/          # Shared TypeScript interfaces
```

## Build

```bash
npm run build    # production build → dist/
npm run preview  # preview production build
```

## License

Demo / prototype — mock data only, not for production supply-chain decisions.
