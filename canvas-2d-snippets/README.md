# Canvas 2D Autocomplete

Extension VS Code khusus **autocomplete (IntelliSense)** untuk API bawaan HTML5 Canvas 2D — tanpa code snippet siap pakai dan tanpa library tambahan.

## Instalasi

Dari folder extension, jalankan:

```sh
npm ci
npm test
npx @vscode/vsce package --skip-license --allow-missing-repository
code --install-extension canvas-2d-snippets-0.6.0.vsix
```

Atau di VS Code, buka Extensions → menu **…** → **Install from VSIX…**, lalu pilih file `.vsix`.

## Fitur Autocomplete

Berjalan di **JavaScript, JSX, TypeScript, TSX, dan tag `<script>` inline di file HTML**:

```js
const canvas = document.getElementById("myCanvas");
const ctx = canvas.getContext("2d");

// canvas.            → width, height, getContext, toBlob, clientWidth, ...
// ctx.               → 73 method & properti CanvasRenderingContext2D lengkap
// ctx.textAlign = "  → saran nilai valid ("left", "center", "right", ...)
```

### Yang Didukung
- **Elemen Canvas (`HTMLCanvasElement` / `OffscreenCanvas`):** `getContext`, `width`, `height`, `clientWidth`, `clientHeight`, `toBlob`, `toDataURL`, `getBoundingClientRect`, `addEventListener`, dll.
- **Context 2D (`CanvasRenderingContext2D`):** 73 method & properti lengkap (path, bentuk, teks, gambar, piksel, gradasi, pola, bayangan, garis putus-putus, transformasi, komposit, filter, state) beserta placeholder argumen.
- **Objek turunan Canvas 2D:**
  - `CanvasGradient` (`addColorStop`)
  - `CanvasPattern` (`setTransform`)
  - `ImageData` (`data`, `width`, `height`, `colorSpace`)
  - `TextMetrics` (`width`, bounding box teks)
  - `Path2D` (`moveTo`, `lineTo`, `arc`, `rect`, `roundRect`, dll.)
- **Nilai properti string valid:** saran otomatis untuk `lineCap`, `lineJoin`, `textAlign`, `textBaseline`, `direction`, `imageSmoothingQuality`, `fontKerning`, `textRendering`, dan `globalCompositeOperation`.
- **Deteksi fleksibel:** mengenali semua pemanggilan `.getContext("2d")` (bebas nama ID/selector), `const`/`let`/`var`, assignment terpisah, `this.ctx` di class, properti objek, alias variabel, `ctx.canvas`, serta anotasi JSDoc/TypeScript.

Pilih method dari daftar autocomplete lalu tekan **Tab** untuk mengisi argumen. Kalau daftar tidak muncul otomatis, tekan **Ctrl+Space**.
