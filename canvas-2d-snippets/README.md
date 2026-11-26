# Canvas 2D Snippets

28 snippet dan autocomplete VS Code untuk HTML5 Canvas 2D bawaan browser. Tidak perlu library CanvasJS atau perubahan pada kode web untuk menggunakan autocomplete.

## Instalasi

Dari folder extension, jalankan:

```sh
npm ci
npm test
npx @vscode/vsce package --skip-license --allow-missing-repository
code --install-extension canvas-2d-snippets-0.4.0.vsix
```

Atau di VS Code, buka Extensions → menu **…** → **Install from VSIX…**, lalu pilih file `.vsix`.

## Cara pakai

Ketik prefix di file HTML, JS, atau JSX sesuai tabel, lalu pilih snippet dari autocomplete. Tekan **Tab** untuk pindah ke bagian yang bisa diedit. Kalau saran tidak muncul, coba **Ctrl+Space** atau jalankan **Insert Snippet** dari Command Palette.

- **Satu file:** di `index.html` kosong, masukkan `canvas-page`, lalu buka di browser.
- **Dua file:** masukkan `canvas-element` di dalam `<body>`. Buat `main.js` di folder yang sama dan masukkan `canvas-init`, lalu `canvas-circle`. Atribut `defer` menunggu HTML selesai diproses.
- **Proyek ini:** `main.js` sudah memiliki `canvas` dan `context`. Jangan masukkan `canvas-init` lagi; ganti `ctx` di snippet menjadi `context` atau buat alias `const ctx = context;` sekali.

| File | Prefix | Kegunaan |
| --- | --- | --- |
| HTML | `canvas-page` | Halaman lengkap dengan contoh lingkaran |
| HTML | `canvas-element` | Elemen canvas dan pemanggilan file JS |
| JS/JSX | `canvas-init` | Ambil elemen dan context 2D |
| JS/JSX | `canvas-rect` | `fillRect(x, y, width, height)` |
| JS/JSX | `canvas-circle` | `arc(x, y, radius, startAngle, endAngle)`, sudut dalam radian |
| JS/JSX | `canvas-line` | `moveTo`, `lineTo`, dan `stroke` |
| JS/JSX | `canvas-path` | Contoh path tertutup yang bisa diedit |
| JS/JSX | `canvas-triangle` | Segitiga sama kaki |
| JS/JSX | `canvas-round-rect` | Kotak dengan sudut bulat |
| JS/JSX | `canvas-ellipse` | Oval |
| JS/JSX | `canvas-diamond` | Belah ketupat |
| JS/JSX | `canvas-polygon` | Poligon beraturan; atur jumlah sisi |
| JS/JSX | `canvas-star` | Bintang; atur jumlah ujung |
| JS/JSX | `canvas-heart` | Bentuk hati |
| JS/JSX | `canvas-arrow` | Panah ke kanan |
| JS/JSX | `canvas-class-circle` | Class lingkaran yang bisa digambar, dipindah, dan dicek kliknya |
| JS/JSX | `canvas-class-rect` | Class persegi panjang dengan method yang sama |
| JS/JSX | `canvas-class-scene` | Contoh render banyak objek dan seleksi lewat pointer |
| JS/JSX | `canvas-text` | `fillText(text, x, y)` dengan pengaturan font |
| JS/JSX | `canvas-image` | Muat gambar, lalu `drawImage(image, x, y)` |
| JS/JSX | `canvas-clear` | Hapus bitmap meskipun context ditransformasi |
| JS/JSX | `canvas-gradient` | Gradasi linear dengan `addColorStop` |
| JS/JSX | `canvas-animate` | Contoh animasi berbasis waktu |
| JS/JSX | `canvas-pointer` | Konversi posisi pointer ke koordinat gambar |
| JS/JSX | `canvas-pick-circle` | Pilih lingkaran paling atas dari array |
| JS/JSX | `canvas-transform` | Geser, zoom, putar, lalu pulihkan context |
| JS/JSX | `canvas-hidpi` | Sesuaikan resolusi gambar dengan ukuran CSS dan DPR |
| JS/JSX | `canvas-export` | Unduh PNG dari handler tombol |

## Autocomplete setelah titik

Di JavaScript dan JSX, ketik titik setelah variabel Canvas atau context:

```js
const canvas = document.getElementById("canvas");
const context = canvas.getContext("2d");
// canvas.   → width, height, getContext, toBlob, ...
// context. → fillRect, arc, fillStyle, drawImage, ...
```

Nama variabel bebas dan alias `const ctx = context` juga didukung. Pilih method untuk menyisipkan pemanggilan, lalu tekan **Tab** untuk mengisi argumen. Saran properti hanya menyisipkan nama. Kalau daftar tidak muncul, tekan **Ctrl+Space** tanpa menaruh titik di komentar.

Extension mengenali deklarasi `const` dalam file yang sama, dari `document.getElementById("canvas")`, `document.createElement("canvas")`, atau `document.querySelector("canvas")`, serta hasil `getContext("2d")` pada Canvas yang dikenali. Untuk pola lain (misalnya ID selain `"canvas"`, variabel impor, atau context yang masuk sebagai parameter), IntelliSense bawaan VS Code tetap berlaku. JavaScript di dalam tag `<script>` pada file HTML tidak didukung oleh provider ini.

## Menggambar bentuk

Setelah `canvas-init`, pilih misalnya `canvas-polygon` di file JS. Nilai bawaan menggambar segi enam; tekan **Tab** sampai jumlah sisi, lalu ganti `6` menjadi `5` untuk segi lima. Sisipkan snippet berikutnya untuk menambah bentuk lain di canvas yang sama. `canvas-round-rect` membutuhkan browser yang mendukung Canvas 2D `roundRect()`.

## Menggambar bentuk dengan class

Untuk demo di halaman baru, masukkan `canvas-element` di HTML, lalu masukkan snippet berikut secara berurutan di `main.js`: `canvas-init` → `canvas-class-circle` → `canvas-class-rect` → `canvas-class-scene`. Buka halaman di browser. Klik bentuk untuk mengubah warnanya; kalau bertumpuk, bentuk yang digambar terakhir dipilih. Klik area kosong untuk membatalkan pilihan.

```js
// Tambahkan setelah canvas-class-scene:
const box = new Rectangle(200, 50, 100, 60, "#7c3aed");
shapes.push(box);
box.moveBy(30, 10);
renderShapes();
```

`new Circle(x, y, radius, color)` memakai titik pusat, sedangkan `new Rectangle(x, y, width, height, color)` memakai pojok kiri atas. `draw(ctx, selected)` menggambar objek, `moveBy(dx, dy)` mengubah posisi, dan `contains(x, y)` mengecek apakah titik berada di dalamnya. Bentuk lain bisa masuk ke array `shapes` jika punya method `draw` dan `contains` yang sama.

Contoh scene memakai koordinat bitmap dan mengasumsikan canvas tanpa border, padding, atau transform context. Jangan tempel seluruh demo ke proyek yang sudah punya `class Circle` dan render loop; pindahkan method yang dibutuhkan atau gunakan nama class lain agar tidak bentrok.

## Catatan saat menggabungkan snippet

- **Pilih lingkaran:** siapkan array, misalnya `const circles = [{ x: 100, y: 100, radius: 30 }];`. Gambar array dari awal ke akhir. Di blok `if (selected)`, tambahkan aksi seperti `console.log(selected)`. Untuk proyek ini, ubah `circle.x` dan `circle.y` menjadi `circle.xpos` dan `circle.ypos`.
- **Pointer dan zoom:** gunakan canvas tanpa border/padding. Hit-test membaca transform aktif; jika gambar memakai `save()`/`restore()`, simpan matriks yang dipakai ketika menggambar dan gunakan matriks itu menggantikan `ctx.getTransform()` di handler.
- **HiDPI:** tetapkan ukuran tampilan lewat CSS, misalnya `canvas { display: block; width: min(100%, 640px); height: 360px; }`. Resize menghapus bitmap dan mereset state gambar, jadi jalankan render di bagian yang ditandai. Contoh animasi mandiri memakai koordinat bitmap dan perlu disesuaikan bila digabung dengan HiDPI.
- **Ekspor:** gambar lintas origin tanpa izin CORS dapat membuat canvas tidak bisa diekspor. Pakai gambar dari origin yang sama untuk contoh pertama.
