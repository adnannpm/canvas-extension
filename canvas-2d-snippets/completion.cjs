const ts = require('typescript');

const elementMembers = [
  ['getContext', ['"2d"'], 'Ambil context gambar Canvas 2D.'],
  ['width', null, 'Lebar bitmap Canvas dalam piksel.'],
  ['height', null, 'Tinggi bitmap Canvas dalam piksel.'],
  ['toBlob', ['callback'], 'Konversi gambar menjadi Blob lewat callback.'],
  ['toDataURL', [], 'Kembalikan gambar sebagai data URL.'],
  ['getBoundingClientRect', [], 'Ambil ukuran dan posisi elemen relatif ke viewport.'],
  ['addEventListener', ['"pointerdown"', 'handler'], 'Pasang handler event, misalnya klik atau gerakan pointer.'],
];

const contextMembers = [
  ['fillRect', ['x', 'y', 'width', 'height'], 'Isi persegi panjang dengan fillStyle.'],
  ['strokeRect', ['x', 'y', 'width', 'height'], 'Gambar garis tepi persegi panjang.'],
  ['clearRect', ['x', 'y', 'width', 'height'], 'Bersihkan wilayah menjadi transparan.'],
  ['beginPath', [], 'Mulai path baru.'],
  ['closePath', [], 'Hubungkan titik terakhir kembali ke titik awal.'],
  ['moveTo', ['x', 'y'], 'Pindahkan titik awal tanpa menggambar garis.'],
  ['lineTo', ['x', 'y'], 'Tambahkan garis ke titik tujuan.'],
  ['arc', ['x', 'y', 'radius', '0', 'Math.PI * 2'], 'Tambahkan busur; sudut awal dan akhir dalam radian.'],
  ['ellipse', ['x', 'y', 'radiusX', 'radiusY', '0', '0', 'Math.PI * 2'], 'Tambahkan elips; rotasi dan sudut dalam radian.'],
  ['rect', ['x', 'y', 'width', 'height'], 'Tambahkan persegi panjang ke path.'],
  ['roundRect', ['x', 'y', 'width', 'height', 'radius'], 'Tambahkan kotak dengan sudut bulat.'],
  ['quadraticCurveTo', ['cpx', 'cpy', 'x', 'y'], 'Tambahkan kurva dengan satu titik kontrol.'],
  ['bezierCurveTo', ['cp1x', 'cp1y', 'cp2x', 'cp2y', 'x', 'y'], 'Tambahkan kurva dengan dua titik kontrol.'],
  ['fill', [], 'Isi bagian dalam path dengan fillStyle.'],
  ['stroke', [], 'Gambar garis tepi path dengan strokeStyle.'],
  ['clip', [], 'Batasi area gambar ke path aktif. Gunakan save dan restore.'],
  ['fillText', ['text', 'x', 'y'], 'Gambar teks isi pada koordinat (x, y).'],
  ['strokeText', ['text', 'x', 'y'], 'Gambar garis tepi teks.'],
  ['measureText', ['text'], 'Ukur teks dengan font aktif; hasilnya berisi width.'],
  ['drawImage', ['image', 'dx', 'dy'], 'Gambar sumber yang sudah dimuat. Overload lain mendukung skala dan cropping.'],
  ['getImageData', ['x', 'y', 'width', 'height'], 'Baca data piksel dari area bitmap.'],
  ['putImageData', ['imageData', 'dx', 'dy'], 'Tulis data piksel ke bitmap.'],
  ['createLinearGradient', ['x0', 'y0', 'x1', 'y1'], 'Buat gradasi linear; tambahkan warna memakai addColorStop.'],
  ['save', [], 'Simpan pengaturan gambar dan transform aktif.'],
  ['restore', [], 'Pulihkan pengaturan terakhir yang disimpan.'],
  ['translate', ['x', 'y'], 'Geser titik asal koordinat.'],
  ['scale', ['x', 'y'], 'Skalakan koordinat horizontal dan vertikal.'],
  ['rotate', ['angle'], 'Putar koordinat sebesar sudut dalam radian.'],
  ['setTransform', ['a', 'b', 'c', 'd', 'e', 'f'], 'Ganti matriks transform aktif.'],
  ['getTransform', [], 'Ambil matriks transform aktif.'],
  ['resetTransform', [], 'Kembalikan transform ke matriks identitas.'],
  ['isPointInPath', ['x', 'y'], 'Cek apakah titik berada dalam path.'],
  ['fillStyle', null, 'Warna, gradasi, atau pola untuk mengisi bentuk.'],
  ['strokeStyle', null, 'Warna, gradasi, atau pola untuk garis tepi.'],
  ['lineWidth', null, 'Lebar garis tepi.'],
  ['font', null, 'Font aktif dengan sintaks CSS, misalnya "24px sans-serif".'],
  ['textAlign', null, 'Perataan horizontal teks, misalnya center.'],
  ['textBaseline', null, 'Perataan vertikal teks, misalnya middle.'],
  ['globalAlpha', null, 'Opasitas gambar dari 0 sampai 1.'],
  ['canvas', null, 'Elemen Canvas yang menggunakan context ini.'],
];

function catalog(members) {
  return members.map(([name, args, documentation]) => ({
    name,
    method: args !== null,
    detail: args ? `${name}(${args.join(', ')})` : name,
    insert: args ? `${name}(${args.map((arg, i) => `\${${i + 1}:${arg}}`).join(', ')})$0` : name,
    documentation,
  }));
}

const elements = catalog(elementMembers);
const contexts = catalog(contextMembers);

function receiverKind(node, checker, seen = new Set()) {
  if (ts.isParenthesizedExpression(node)) return receiverKind(node.expression, checker, seen);
  if (ts.isIdentifier(node)) {
    const declaration = checker.getSymbolAtLocation(node)?.valueDeclaration;
    if (!declaration || !ts.isVariableDeclaration(declaration) || !declaration.initializer ||
        !(declaration.parent.flags & ts.NodeFlags.Const) || seen.has(declaration)) return;
    seen.add(declaration);
    return receiverKind(declaration.initializer, checker, seen);
  }

  if (!ts.isCallExpression(node) || !ts.isPropertyAccessExpression(node.expression)) return;
  const { expression: receiver, name } = node.expression;
  const arg = node.arguments[0];
  if (!arg || !ts.isStringLiteralLike(arg)) return;
  if (name.text === 'getContext' && arg.text === '2d' && receiverKind(receiver, checker, seen) === 'element') {
    return 'context';
  }
  if (ts.isIdentifier(receiver) && receiver.text === 'document' && !checker.getSymbolAtLocation(receiver) &&
      arg.text === 'canvas' && ['getElementById', 'createElement', 'querySelector'].includes(name.text)) {
    return 'element';
  }
}

function completionsAt(text, offset, language) {
  if (!/\.[ \t]*(?:[\w$]*)$/.test(text.slice(0, offset))) return [];

  // Add an identifier segment so TypeScript can parse even a bare trailing dot.
  const marker = '__canvasCompletion__';
  const filename = language === 'javascriptreact' ? 'input.jsx' : 'input.js';
  const source = ts.createSourceFile(filename, text.slice(0, offset) + marker + text.slice(offset), ts.ScriptTarget.Latest, true);
  function findAccess(node) {
    if (node.pos > offset || node.end < offset + marker.length) return;
    if (ts.isPropertyAccessExpression(node) && node.name.getStart(source) <= offset &&
        node.name.end >= offset + marker.length && node.name.text.includes(marker)) return node;
    return ts.forEachChild(node, findAccess);
  }
  const access = findAccess(source);
  if (!access) return [];

  // Bind only the current document. No filesystem reads or project config needed.
  const options = { allowJs: true, noLib: true, noResolve: true, jsx: ts.JsxEmit.Preserve };
  const host = {
    getSourceFile: (name) => name === filename ? source : undefined,
    fileExists: (name) => name === filename,
    readFile: () => undefined,
    getDefaultLibFileName: () => '',
    getCurrentDirectory: () => '',
    getCanonicalFileName: (name) => name,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => '\n',
  };
  const checker = ts.createProgram([filename], options, host).getTypeChecker();
  const kind = receiverKind(access.expression, checker);
  return kind === 'element' ? elements : kind === 'context' ? contexts : [];
}

module.exports = { completionsAt };
