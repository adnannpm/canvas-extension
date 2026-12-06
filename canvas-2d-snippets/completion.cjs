const ts = require('typescript');

const elementMembers = [
  ['getContext', ['"2d"'], 'Ambil context gambar Canvas 2D.'],
  ['width', null, 'Lebar bitmap Canvas dalam piksel.'],
  ['height', null, 'Tinggi bitmap Canvas dalam piksel.'],
  ['clientWidth', null, 'Lebar tampilan elemen dalam piksel CSS (termasuk padding).'],
  ['clientHeight', null, 'Tinggi tampilan elemen dalam piksel CSS (termasuk padding).'],
  ['offsetWidth', null, 'Lebar layout elemen termasuk border dan padding.'],
  ['offsetHeight', null, 'Tinggi layout elemen termasuk border dan padding.'],
  ['toBlob', ['callback'], 'Konversi gambar menjadi Blob lewat callback.'],
  ['toDataURL', [], 'Kembalikan gambar sebagai data URL (default image/png).'],
  ['getBoundingClientRect', [], 'Ambil ukuran dan posisi elemen relatif ke viewport.'],
  ['addEventListener', ['"pointerdown"', 'handler'], 'Pasang handler event, misalnya klik atau gerakan pointer.'],
  ['removeEventListener', ['"pointerdown"', 'handler'], 'Lepas handler event yang sebelumnya dipasang.'],
  ['transferControlToOffscreen', [], 'Pindahkan kontrol rendering canvas ke OffscreenCanvas.'],
  ['captureStream', ['frameRate'], 'Tangkap isi canvas sebagai MediaStream real-time.'],
  ['style', null, 'Properti CSS inline pada elemen canvas.'],
  ['classList', null, 'Daftar class CSS pada elemen canvas.'],
  ['id', null, 'Nilai atribut id elemen canvas.'],
  ['dataset', null, 'Akses atribut data-* pada elemen canvas.'],
];

const contextMembers = [
  // Persegi panjang
  ['fillRect', ['x', 'y', 'width', 'height'], 'Isi persegi panjang dengan fillStyle.'],
  ['strokeRect', ['x', 'y', 'width', 'height'], 'Gambar garis tepi persegi panjang dengan strokeStyle.'],
  ['clearRect', ['x', 'y', 'width', 'height'], 'Bersihkan wilayah persegi panjang menjadi transparan.'],

  // Path dasar & bentuk
  ['beginPath', [], 'Mulai path baru dan kosongkan daftar sub-path sebelumnya.'],
  ['closePath', [], 'Hubungkan titik terakhir kembali ke titik awal sub-path.'],
  ['moveTo', ['x', 'y'], 'Pindahkan titik awal sub-path baru tanpa menggambar garis.'],
  ['lineTo', ['x', 'y'], 'Tambahkan garis lurus ke koordinat (x, y).'],
  ['arc', ['x', 'y', 'radius', '0', 'Math.PI * 2'], 'Tambahkan busur/lingkaran; sudut awal dan akhir dalam radian.'],
  ['arcTo', ['x1', 'y1', 'x2', 'y2', 'radius'], 'Tambahkan busur yang bersinggungan dengan dua titik kontrol dan radius.'],
  ['ellipse', ['x', 'y', 'radiusX', 'radiusY', '0', '0', 'Math.PI * 2'], 'Tambahkan elips; rotasi dan sudut dalam radian.'],
  ['rect', ['x', 'y', 'width', 'height'], 'Tambahkan persegi panjang ke path aktif.'],
  ['roundRect', ['x', 'y', 'width', 'height', 'radius'], 'Tambahkan kotak dengan sudut membulat ke path aktif.'],
  ['quadraticCurveTo', ['cpx', 'cpy', 'x', 'y'], 'Tambahkan kurva Bezier kuadratik dengan satu titik kontrol.'],
  ['bezierCurveTo', ['cp1x', 'cp1y', 'cp2x', 'cp2y', 'x', 'y'], 'Tambahkan kurva Bezier kubik dengan dua titik kontrol.'],

  // Menggambar & hit-test path
  ['fill', [], 'Isi bagian dalam path aktif dengan fillStyle.'],
  ['stroke', [], 'Gambar garis tepi path aktif dengan strokeStyle.'],
  ['clip', [], 'Batasi area gambar ke path aktif. Gunakan save() dan restore().'],
  ['isPointInPath', ['x', 'y'], 'Cek apakah titik (x, y) berada di dalam path aktif.'],
  ['isPointInStroke', ['x', 'y'], 'Cek apakah titik (x, y) berada di atas garis tepi path aktif.'],
  ['drawFocusIfNeeded', ['element'], 'Gambar cincin fokus di sekitar path jika elemen sedang fokus.'],

  // Teks
  ['fillText', ['text', 'x', 'y'], 'Gambar teks isi pada koordinat (x, y).'],
  ['strokeText', ['text', 'x', 'y'], 'Gambar garis tepi teks pada koordinat (x, y).'],
  ['measureText', ['text'], 'Ukur teks dengan font aktif; mengembalikan TextMetrics (width, dll.).'],

  // Gambar & piksel
  ['drawImage', ['image', 'dx', 'dy'], 'Gambar image/canvas/video. Overload: (img, dx, dy, dw, dh) atau 9 argumen untuk crop.'],
  ['createImageData', ['width', 'height'], 'Buat objek ImageData kosong (piksel transparan).'],
  ['getImageData', ['sx', 'sy', 'sw', 'sh'], 'Baca data piksel RGBA dari area bitmap.'],
  ['putImageData', ['imageData', 'dx', 'dy'], 'Tulis data piksel ImageData kembali ke bitmap.'],

  // Gradasi & pola
  ['createLinearGradient', ['x0', 'y0', 'x1', 'y1'], 'Buat gradasi linear; tambahkan warna memakai addColorStop(offset, color).'],
  ['createRadialGradient', ['x0', 'y0', 'r0', 'x1', 'y1', 'r1'], 'Buat gradasi radial dari lingkaran awal ke lingkaran akhir.'],
  ['createConicGradient', ['startAngle', 'x', 'y'], 'Buat gradasi kerucut/melingkar berpusat di (x, y).'],
  ['createPattern', ['image', '"repeat"'], 'Buat pola berulang dari gambar ("repeat", "repeat-x", "repeat-y", "no-repeat").'],

  // Gaya garis putus-putus
  ['setLineDash', ['[5, 5]'], 'Atur pola garis putus-putus dengan array panjang segmen.'],
  ['getLineDash', [], 'Ambil array pola garis putus-putus aktif.'],

  // State & transformasi
  ['save', [], 'Simpan state gambar, style, clip, dan transform aktif ke stack.'],
  ['restore', [], 'Pulihkan state terakhir yang disimpan dengan save().'],
  ['reset', [], 'Reset context ke state awal dan bersihkan bitmap.'],
  ['translate', ['x', 'y'], 'Geser titik asal koordinat (0, 0) sebesar (x, y).'],
  ['scale', ['x', 'y'], 'Skalakan koordinat horizontal dan vertikal.'],
  ['rotate', ['angle'], 'Putar koordinat sebesar sudut dalam radian.'],
  ['transform', ['a', 'b', 'c', 'd', 'e', 'f'], 'Kalikan matriks transform aktif dengan matriks baru.'],
  ['setTransform', ['a', 'b', 'c', 'd', 'e', 'f'], 'Reset lalu ganti matriks transform aktif.'],
  ['getTransform', [], 'Ambil matriks transform aktif sebagai DOMMatrix.'],
  ['resetTransform', [], 'Kembalikan transform ke matriks identitas.'],
  ['isContextLost', [], 'Cek apakah context rendering 2D sedang hilang (context lost).'],
  ['getContextAttributes', [], 'Ambil atribut context aktif (alpha, desynchronized, colorSpace, dll.).'],

  // Properti warna & fill/stroke
  ['fillStyle', null, 'Warna CSS, CanvasGradient, atau CanvasPattern untuk isi bentuk.'],
  ['strokeStyle', null, 'Warna CSS, CanvasGradient, atau CanvasPattern untuk garis tepi.'],

  // Properti garis
  ['lineWidth', null, 'Ketebalan garis tepi dalam piksel (default 1.0).'],
  ['lineCap', null, 'Bentuk ujung garis: "butt" | "round" | "square".'],
  ['lineJoin', null, 'Bentuk sambungan sudut garis: "miter" | "round" | "bevel".'],
  ['miterLimit', null, 'Batas rasio miter untuk sambungan garis (default 10).'],
  ['lineDashOffset', null, 'Offset awal pola garis putus-putus (default 0.0).'],

  // Properti bayangan
  ['shadowBlur', null, 'Tingkat blur bayangan (default 0).'],
  ['shadowColor', null, 'Warna bayangan dalam format CSS (default transparan).'],
  ['shadowOffsetX', null, 'Jarak horizontal bayangan dari bentuk (default 0).'],
  ['shadowOffsetY', null, 'Jarak vertikal bayangan dari bentuk (default 0).'],

  // Properti teks
  ['font', null, 'Font aktif dengan sintaks CSS, misalnya "bold 24px sans-serif".'],
  ['textAlign', null, 'Perataan horizontal teks: "start" | "end" | "left" | "right" | "center".'],
  ['textBaseline', null, 'Perataan vertikal teks: "top" | "hanging" | "middle" | "alphabetic" | "ideographic" | "bottom".'],
  ['direction', null, 'Arah penulisan teks: "ltr" | "rtl" | "inherit".'],
  ['letterSpacing', null, 'Jarak antar huruf, misalnya "2px".'],
  ['wordSpacing', null, 'Jarak antar kata, misalnya "4px".'],
  ['fontKerning', null, 'Pengaturan kerning font: "auto" | "normal" | "none".'],
  ['fontStretch', null, 'Lebar font: "normal" | "condensed" | "expanded" | dll.'],
  ['fontVariantCaps', null, 'Varian kapitalisasi font: "normal" | "small-caps" | dll.'],
  ['textRendering', null, 'Hint rendering teks: "auto" | "optimizeSpeed" | "optimizeLegibility" | "geometricPrecision".'],

  // Properti komposit, filter & smoothing
  ['globalAlpha', null, 'Opasitas global gambar dari 0.0 (transparan) sampai 1.0 (penuh).'],
  ['globalCompositeOperation', null, 'Mode blending/komposit: "source-over", "multiply", "screen", "destination-out", dll.'],
  ['filter', null, 'Filter CSS untuk gambar, misalnya "blur(4px)" atau "brightness(1.2)" atau "none".'],
  ['imageSmoothingEnabled', null, 'Aktifkan/matikan smoothing saat gambar diskalakan (false untuk pixel art).'],
  ['imageSmoothingQuality', null, 'Kualitas smoothing gambar: "low" | "medium" | "high".'],

  // Referensi canvas
  ['canvas', null, 'Referensi balik ke elemen HTMLCanvasElement milik context ini.'],
];

const gradientMembers = [
  ['addColorStop', ['0', '"#2563eb"'], 'Tambahkan titik warna pada posisi offset (0.0 sampai 1.0).'],
];

const patternMembers = [
  ['setTransform', ['matrix'], 'Atur matriks transformasi (DOMMatrix) pada pola.'],
];

const imageDataMembers = [
  ['data', null, 'Uint8ClampedArray berisi piksel RGBA berurutan (4 byte per piksel).'],
  ['width', null, 'Lebar ImageData dalam piksel.'],
  ['height', null, 'Tinggi ImageData dalam piksel.'],
  ['colorSpace', null, 'Ruang warna ImageData ("srgb" atau "display-p3").'],
];

const textMetricsMembers = [
  ['width', null, 'Lebar teks yang diukur dalam piksel CSS.'],
  ['actualBoundingBoxLeft', null, 'Jarak dari titik perataan ke sisi kiri bounding box teks.'],
  ['actualBoundingBoxRight', null, 'Jarak dari titik perataan ke sisi kanan bounding box teks.'],
  ['actualBoundingBoxAscent', null, 'Jarak dari baseline ke bagian atas bounding box teks.'],
  ['actualBoundingBoxDescent', null, 'Jarak dari baseline ke bagian bawah bounding box teks.'],
  ['fontBoundingBoxAscent', null, 'Jarak dari baseline ke batas atas font.'],
  ['fontBoundingBoxDescent', null, 'Jarak dari baseline ke batas bawah font.'],
  ['emHeightAscent', null, 'Jarak dari baseline ke batas atas kotak em.'],
  ['emHeightDescent', null, 'Jarak dari baseline ke batas bawah kotak em.'],
  ['alphabeticBaseline', null, 'Jarak dari baseline aktif ke alphabetic baseline.'],
  ['hangingBaseline', null, 'Jarak dari baseline aktif ke hanging baseline.'],
  ['ideographicBaseline', null, 'Jarak dari baseline aktif ke ideographic baseline.'],
];

const path2dMembers = [
  ['addPath', ['path'], 'Gabungkan Path2D lain ke dalam path ini.'],
  ['closePath', [], 'Hubungkan titik terakhir kembali ke titik awal sub-path.'],
  ['moveTo', ['x', 'y'], 'Pindahkan titik awal sub-path baru ke (x, y).'],
  ['lineTo', ['x', 'y'], 'Tambahkan garis lurus ke (x, y).'],
  ['bezierCurveTo', ['cp1x', 'cp1y', 'cp2x', 'cp2y', 'x', 'y'], 'Tambahkan kurva Bezier kubik.'],
  ['quadraticCurveTo', ['cpx', 'cpy', 'x', 'y'], 'Tambahkan kurva Bezier kuadratik.'],
  ['arc', ['x', 'y', 'radius', '0', 'Math.PI * 2'], 'Tambahkan busur/lingkaran ke Path2D.'],
  ['arcTo', ['x1', 'y1', 'x2', 'y2', 'radius'], 'Tambahkan busur bersinggungan ke Path2D.'],
  ['ellipse', ['x', 'y', 'radiusX', 'radiusY', '0', '0', 'Math.PI * 2'], 'Tambahkan elips ke Path2D.'],
  ['rect', ['x', 'y', 'width', 'height'], 'Tambahkan persegi panjang ke Path2D.'],
  ['roundRect', ['x', 'y', 'width', 'height', 'radius'], 'Tambahkan kotak bersudut bulat ke Path2D.'],
];

const propertyValueCatalog = {
  lineCap: ['butt', 'round', 'square'],
  lineJoin: ['miter', 'round', 'bevel'],
  textAlign: ['start', 'end', 'left', 'right', 'center'],
  textBaseline: ['top', 'hanging', 'middle', 'alphabetic', 'ideographic', 'bottom'],
  direction: ['ltr', 'rtl', 'inherit'],
  imageSmoothingQuality: ['low', 'medium', 'high'],
  fontKerning: ['auto', 'normal', 'none'],
  textRendering: ['auto', 'optimizeSpeed', 'optimizeLegibility', 'geometricPrecision'],
  globalCompositeOperation: [
    'source-over', 'source-in', 'source-out', 'source-atop',
    'destination-over', 'destination-in', 'destination-out', 'destination-atop',
    'lighter', 'copy', 'xor', 'multiply', 'screen', 'overlay',
    'darken', 'lighten', 'color-dodge', 'color-burn',
    'hard-light', 'soft-light', 'difference', 'exclusion',
    'hue', 'saturation', 'color', 'luminosity',
  ],
};

function catalog(members) {
  return members.map(([name, args, documentation]) => ({
    name,
    method: args !== null,
    detail: args ? `${name}(${args.join(', ')})` : name,
    insert: args ? `${name}(${args.map((arg, i) => `\${${i + 1}:${arg}}`).join(', ')})$0` : name,
    documentation,
  }));
}

const catalogs = {
  element: catalog(elementMembers),
  context: catalog(contextMembers),
  gradient: catalog(gradientMembers),
  pattern: catalog(patternMembers),
  imageData: catalog(imageDataMembers),
  textMetrics: catalog(textMetricsMembers),
  path2d: catalog(path2dMembers),
};

const TYPE_NAME_TO_KIND = {
  CanvasRenderingContext2D: 'context',
  OffscreenCanvasRenderingContext2D: 'context',
  HTMLCanvasElement: 'element',
  OffscreenCanvas: 'element',
  CanvasGradient: 'gradient',
  CanvasPattern: 'pattern',
  ImageData: 'imageData',
  TextMetrics: 'textMetrics',
  Path2D: 'path2d',
};

function kindFromTypeNode(typeNode) {
  if (!typeNode) return;
  if (ts.isTypeReferenceNode(typeNode) && ts.isIdentifier(typeNode.typeName)) {
    return TYPE_NAME_TO_KIND[typeNode.typeName.text];
  }
  if (ts.isUnionTypeNode(typeNode)) {
    for (const part of typeNode.types) {
      const k = kindFromTypeNode(part);
      if (k) return k;
    }
  }
  if (ts.isParenthesizedTypeNode(typeNode)) {
    return kindFromTypeNode(typeNode.type);
  }
}

function kindFromDeclarationAnnotations(declaration) {
  if (!declaration) return;
  if (declaration.type) {
    const k = kindFromTypeNode(declaration.type);
    if (k) return k;
  }
  const jsDocType = ts.getJSDocType(declaration);
  if (jsDocType) {
    const k = kindFromTypeNode(jsDocType);
    if (k) return k;
  }
  if (ts.isParameter(declaration)) {
    for (const tag of ts.getJSDocParameterTags(declaration)) {
      if (tag.typeExpression) {
        const k = kindFromTypeNode(tag.typeExpression.type);
        if (k) return k;
      }
    }
  }
  if (ts.isVariableDeclaration(declaration) && declaration.parent && ts.isVariableDeclarationList(declaration.parent)) {
    const stmt = declaration.parent.parent;
    if (stmt) {
      const stmtJsDoc = ts.getJSDocType(stmt);
      if (stmtJsDoc) {
        const k = kindFromTypeNode(stmtJsDoc);
        if (k) return k;
      }
    }
  }
}

function isNullishLiteral(node) {
  if (!node) return true;
  if (node.kind === ts.SyntaxKind.NullKeyword) return true;
  if (ts.isIdentifier(node) && node.text === 'undefined') return true;
  return false;
}

function findEnclosingClass(node) {
  let curr = node;
  while (curr) {
    if (ts.isClassLike(curr)) return curr;
    curr = curr.parent;
  }
}

function findAssignedExpressionForSymbol(source, targetSym, checker, offset) {
  let beforeMatch = null;
  let beforePos = -1;
  let anyMatch = null;

  function visit(node) {
    if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
      ts.isIdentifier(node.left) &&
      checker.getSymbolAtLocation(node.left) === targetSym
    ) {
      if (node.end <= offset && node.pos >= beforePos) {
        beforePos = node.pos;
        beforeMatch = node.right;
      } else if (!anyMatch) {
        anyMatch = node.right;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(source);
  return beforeMatch || anyMatch;
}

function findThisPropertyKind(classNode, propName, checker, source, offset, seen) {
  for (const member of classNode.members) {
    if (ts.isPropertyDeclaration(member) && member.name && ts.isIdentifier(member.name) && member.name.text === propName) {
      const ann = kindFromDeclarationAnnotations(member);
      if (ann) return ann;
      if (member.initializer && !isNullishLiteral(member.initializer)) {
        const k = receiverKind(member.initializer, checker, source, offset, seen);
        if (k) return k;
      }
    }
  }

  let beforeMatch = null;
  let beforePos = -1;
  let anyMatch = null;

  function visit(node) {
    if (node !== classNode && ts.isClassLike(node)) return;
    if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
      ts.isPropertyAccessExpression(node.left) &&
      node.left.expression.kind === ts.SyntaxKind.ThisKeyword &&
      node.left.name.text === propName
    ) {
      if (node.end <= offset && node.pos >= beforePos) {
        beforePos = node.pos;
        beforeMatch = node.right;
      } else if (!anyMatch) {
        anyMatch = node.right;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(classNode);
  const expr = beforeMatch || anyMatch;
  if (expr) return receiverKind(expr, checker, source, offset, seen);
}

function isCanvasSelector(text) {
  return /^canvas(?:$|[#.\[:\s>+~])/i.test(text.trim());
}

function isGlobalDocument(receiver, checker) {
  return ts.isIdentifier(receiver) && receiver.text === 'document' && !checker.getSymbolAtLocation(receiver);
}

function receiverKind(node, checker, source, offset, seen = new Set()) {
  if (!node) return;
  if (ts.isParenthesizedExpression(node) || ts.isNonNullExpression(node)) {
    return receiverKind(node.expression, checker, source, offset, seen);
  }
  if (ts.isAsExpression(node) || ts.isTypeAssertionExpression(node)) {
    return kindFromTypeNode(node.type) || receiverKind(node.expression, checker, source, offset, seen);
  }

  if (ts.isNewExpression(node) && ts.isIdentifier(node.expression)) {
    const ctor = node.expression.text;
    if (ctor === 'OffscreenCanvas') return 'element';
    if (ctor === 'Path2D') return 'path2d';
    if (ctor === 'ImageData') return 'imageData';
  }

  if (ts.isIdentifier(node)) {
    const sym = checker.getSymbolAtLocation(node);
    const declaration = sym?.valueDeclaration;
    if (!declaration || seen.has(declaration)) return;
    seen.add(declaration);

    const ann = kindFromDeclarationAnnotations(declaration);
    if (ann) return ann;

    if (ts.isVariableDeclaration(declaration)) {
      const isConst = Boolean(declaration.parent && (declaration.parent.flags & ts.NodeFlags.Const));
      if (!isConst) {
        const assigned = findAssignedExpressionForSymbol(source, sym, checker, offset);
        if (assigned) {
          return receiverKind(assigned, checker, source, offset, seen);
        }
      }
      if (declaration.initializer) {
        return receiverKind(declaration.initializer, checker, source, offset, seen);
      }
    }
    return;
  }

  if (ts.isPropertyAccessExpression(node)) {
    if (node.expression.kind === ts.SyntaxKind.ThisKeyword) {
      const cls = findEnclosingClass(node);
      if (cls) return findThisPropertyKind(cls, node.name.text, checker, source, offset, seen);
      return;
    }

    const baseKind = receiverKind(node.expression, checker, source, offset, seen);
    if (baseKind === 'context' && node.name.text === 'canvas') {
      return 'element';
    }

    if (ts.isIdentifier(node.expression)) {
      const sym = checker.getSymbolAtLocation(node.expression);
      const decl = sym?.valueDeclaration;
      if (decl && ts.isVariableDeclaration(decl) && decl.initializer && ts.isObjectLiteralExpression(decl.initializer)) {
        for (const prop of decl.initializer.properties) {
          if (ts.isPropertyAssignment(prop) && ts.isIdentifier(prop.name) && prop.name.text === node.name.text) {
            return receiverKind(prop.initializer, checker, source, offset, seen);
          }
          if (ts.isShorthandPropertyAssignment(prop) && prop.name.text === node.name.text) {
            return receiverKind(prop.name, checker, source, offset, seen);
          }
        }
      }
    }
    return;
  }

  if (ts.isElementAccessExpression(node) && ts.isCallExpression(node.expression) && ts.isPropertyAccessExpression(node.expression.expression)) {
    const { expression: receiver, name } = node.expression.expression;
    const arg = node.expression.arguments[0];
    if (isGlobalDocument(receiver, checker) && arg && ts.isStringLiteralLike(arg)) {
      if (name.text === 'getElementsByTagName' && arg.text.toLowerCase() === 'canvas') return 'element';
      if (name.text === 'querySelectorAll' && isCanvasSelector(arg.text)) return 'element';
    }
    return;
  }

  if (!ts.isCallExpression(node) || !ts.isPropertyAccessExpression(node.expression)) return;
  const { expression: receiver, name } = node.expression;
  const arg = node.arguments[0];

  if (name.text === 'getContext' && arg && ts.isStringLiteralLike(arg) && arg.text === '2d') {
    return 'context';
  }

  if (isGlobalDocument(receiver, checker) && arg && ts.isStringLiteralLike(arg)) {
    if (name.text === 'createElement' && arg.text.toLowerCase() === 'canvas') return 'element';
    if (name.text === 'getElementById' && arg.text === 'canvas') return 'element';
    if (name.text === 'querySelector' && isCanvasSelector(arg.text)) return 'element';
  }

  const recvKind = receiverKind(receiver, checker, source, offset, seen);
  if (recvKind === 'context') {
    if (['createLinearGradient', 'createRadialGradient', 'createConicGradient'].includes(name.text)) return 'gradient';
    if (name.text === 'createPattern') return 'pattern';
    if (['getImageData', 'createImageData'].includes(name.text)) return 'imageData';
    if (name.text === 'measureText') return 'textMetrics';
  }
}

function extractInlineScript(html, offset) {
  const regex = /<script\b([^>]*)>([\s\S]*?)(?:<\/script>|$)/gi;
  let match;
  while ((match = regex.exec(html)) !== null) {
    const attrs = match[1] || '';
    const body = match[2] || '';
    const openEnd = match.index + match[0].indexOf('>') + 1;
    const bodyEnd = openEnd + body.length;
    if (offset < openEnd || offset > bodyEnd) continue;
    if (/\bsrc\s*=/i.test(attrs)) return null;
    const typeMatch = /\btype\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(attrs);
    if (typeMatch) {
      const mime = (typeMatch[1] || typeMatch[2] || typeMatch[3] || '').toLowerCase();
      if (!['', 'text/javascript', 'application/javascript', 'module'].includes(mime)) return null;
    }
    return { script: body, offset: offset - openEnd };
  }
  return null;
}

function parseProgram(text, language) {
  const extMap = {
    javascriptreact: 'input.jsx',
    typescript: 'input.ts',
    typescriptreact: 'input.tsx',
  };
  const filename = extMap[language] || 'input.js';
  const source = ts.createSourceFile(filename, text, ts.ScriptTarget.Latest, true);
  const options = { allowJs: true, noLib: true, noResolve: true, jsx: ts.JsxEmit.Preserve };
  const host = {
    getSourceFile: (name) => (name === filename ? source : undefined),
    fileExists: (name) => name === filename,
    readFile: () => undefined,
    getDefaultLibFileName: () => '',
    getCurrentDirectory: () => '',
    getCanonicalFileName: (name) => name,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => '\n',
  };
  const checker = ts.createProgram([filename], options, host).getTypeChecker();
  return { source, checker };
}

function completionsAt(text, offset, language = 'javascript') {
  if (language === 'html') {
    const extracted = extractInlineScript(text, offset);
    if (!extracted) return [];
    return completionsAt(extracted.script, extracted.offset, 'javascript');
  }

  if (!/\.[ \t]*(?:[\w$]*)$/.test(text.slice(0, offset))) return [];

  // Add an identifier segment so TypeScript can parse even a bare trailing dot.
  const marker = '__canvasCompletion__';
  const patched = text.slice(0, offset) + marker + text.slice(offset);
  const { source, checker } = parseProgram(patched, language);

  function findAccess(node) {
    if (node.pos > offset || node.end < offset + marker.length) return;
    if (
      ts.isPropertyAccessExpression(node) &&
      node.name.getStart(source) <= offset &&
      node.name.end >= offset + marker.length &&
      node.name.text.includes(marker)
    ) {
      return node;
    }
    return ts.forEachChild(node, findAccess);
  }

  const access = findAccess(source);
  if (!access) return [];

  const kind = receiverKind(access.expression, checker, source, offset);
  return kind ? catalogs[kind] || [] : [];
}

function valueCompletionsAt(text, offset, language = 'javascript') {
  if (language === 'html') {
    const extracted = extractInlineScript(text, offset);
    if (!extracted) return [];
    return valueCompletionsAt(extracted.script, extracted.offset, 'javascript');
  }

  const before = text.slice(0, offset);
  const strMatch = /=\s*(['"])([\w-]*)$/.exec(before);
  if (!strMatch) return [];

  const { source, checker } = parseProgram(text, language);

  function findAssignment(node) {
    if (node.pos > offset || node.end < offset) return;
    if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
      ts.isPropertyAccessExpression(node.left) &&
      node.right.pos <= offset &&
      node.right.end >= offset &&
      ts.isStringLiteralLike(node.right)
    ) {
      return node;
    }
    return ts.forEachChild(node, findAssignment);
  }

  const assign = findAssignment(source);
  if (!assign) return [];

  const propName = assign.left.name.text;
  const values = propertyValueCatalog[propName];
  if (!values) return [];

  const kind = receiverKind(assign.left.expression, checker, source, offset);
  if (kind !== 'context') return [];

  return values.map((val) => ({
    name: val,
    detail: `ctx.${propName} = "${val}"`,
    documentation: `Nilai valid untuk ${propName}.`,
  }));
}

module.exports = { completionsAt, valueCompletionsAt };
