/* ============================================================================
 * Tekri Sarkar Jyotish (TSJ 9.0) — Offline Android/Web PDF Saver & Generator
 * UMD Module exposing window.TsjPdfSaver (and CommonJS module.exports)
 *
 * Generates real multi-page A4 %PDF-1.4 binary files 100% offline:
 *   - Browser / Android WebView: Renders crisp Devanagari Hindi + English text
 *     via offscreen <canvas> pages -> JPEG -> multi-page %PDF-1.4 binary.
 *   - Headless / Node.js fallback: Pure-JS %PDF-1.4 text stream generator.
 *   - Android Capacitor: Writes .pdf to Directory.Documents / Cache & opens
 *     native Share/Save sheet.
 *   - Mobile Browser / Localhost: Triggers real <a download="*.pdf"> Blob
 *     download + 1-tap "प्रिंट / सेव PDF" & "WhatsApp / Share" modal + toast.
 * ============================================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(root);
  } else {
    root.TsjPdfSaver = factory(root);
  }
})(typeof window !== 'undefined' ? window : globalThis, function (global) {
  'use strict';

  var A4_PT_W = 595.28;
  var A4_PT_H = 841.89;
  // 150 DPI A4 canvas for crisp Devanagari rendering with reasonable memory
  var CANVAS_W = 1240;
  var CANVAS_H = 1754;

  function sanitizeFileName(name) {
    var stem = String(name || '').trim();
    stem = stem.replace(/\.(html?|pdf)$/i, '');
    stem = stem
      .replace(/[<>:"/\\|?*\x00-\x1f]+/g, '_')
      .replace(/\s+/g, '_')
      .replace(/_+/g, '_')
      .replace(/^[._]+|[._]+$/g, '');
    if (!stem) {
      var d = new Date().toISOString().slice(0, 10);
      stem = 'TSJ90_Report_' + d;
    }
    return stem + '.pdf';
  }

  function decodeHtmlEntities(str) {
    return String(str || '')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/&#(\d+);/g, function (_m, code) {
        var n = parseInt(code, 10);
        return Number.isFinite(n) ? String.fromCharCode(n) : '';
      })
      .replace(/&#x([0-9a-f]+);/gi, function (_m, hex) {
        var n = parseInt(hex, 16);
        return Number.isFinite(n) ? String.fromCharCode(n) : '';
      });
  }

  function stripTags(str) {
    return decodeHtmlEntities(String(str || '').replace(/<[^>]+>/g, ' '))
      .replace(/\s+/g, ' ')
      .trim();
  }

  function extractTitleFromHtml(html, fallbackTitle) {
    if (fallbackTitle) return String(fallbackTitle).trim();
    var m = String(html || '').match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    if (m && m[1]) {
      var t = stripTags(m[1]);
      if (t) return t;
    }
    var h1 = String(html || '').match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
    if (h1 && h1[1]) {
      var h = stripTags(h1[1]);
      if (h) return h;
    }
    return 'श्री टेकरी सरकार ज्योतिष रिपोर्ट';
  }

  /**
   * Parses HTML into structured printable blocks:
   * { type: 'h1'|'h2'|'h3'|'row'|'bullet'|'hr'|'p', text: string, cols?: string[] }
   */
  function htmlToBlocks(html) {
    var raw = String(html || '');
    // Remove script, style, head
    var bodyMatch = raw.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    var content = bodyMatch ? bodyMatch[1] : raw;
    content = content
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<!--[\s\S]*?-->/g, ' ');

    var blocks = [];

    // Use DOMParser in browser for accurate semantic extraction
    if (typeof DOMParser === 'function') {
      try {
        var domReady = content.replace(/<br\s*\/?>/gi, ' ');
        var doc = new DOMParser().parseFromString('<div>' + domReady + '</div>', 'text/html');
        var rootEl = doc.body && doc.body.firstElementChild ? doc.body.firstElementChild : doc.body;
        if (rootEl) {
          var walk = function (node) {
            if (!node) return;
            if (node.nodeType === 3) {
              var txt = String(node.nodeValue || '').replace(/\s+/g, ' ').trim();
              if (txt) blocks.push({ type: 'p', text: txt });
              return;
            }
            if (node.nodeType !== 1) return;
            var tag = node.tagName.toLowerCase();
            if (tag === 'script' || tag === 'style' || tag === 'noscript' || tag === 'svg') return;

            if (tag === 'hr') {
              blocks.push({ type: 'hr', text: '' });
              return;
            }
            if (tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'h4') {
              var ht = String(node.textContent || '').replace(/\s+/g, ' ').trim();
              if (ht) blocks.push({ type: tag === 'h4' ? 'h3' : tag, text: ht });
              return;
            }
            if (tag === 'tr') {
              var cells = [];
              var cellEls = node.querySelectorAll('th,td');
              for (var i = 0; i < cellEls.length; i++) {
                var ct = String(cellEls[i].textContent || '').replace(/\s+/g, ' ').trim();
                if (ct) cells.push(ct);
              }
              if (cells.length) {
                var isHeader = node.querySelectorAll('th').length > 0;
                blocks.push({ type: isHeader ? 'th' : 'row', text: cells.join('  |  '), cols: cells });
              }
              return;
            }
            if (tag === 'li') {
              var lt = String(node.textContent || '').replace(/\s+/g, ' ').trim();
              if (lt) blocks.push({ type: 'bullet', text: '• ' + lt });
              return;
            }
            if (tag === 'p' || tag === 'blockquote' || tag === 'pre') {
              var pt = String(node.textContent || '').replace(/\s+/g, ' ').trim();
              if (pt) blocks.push({ type: 'p', text: pt });
              return;
            }
            // If leaf-like div/span/section/td without block children
            var hasBlockChild = node.querySelector('h1,h2,h3,h4,p,div,section,table,tr,ul,ol,li,hr,blockquote');
            if (!hasBlockChild) {
              var dt = String(node.textContent || '').replace(/\s+/g, ' ').trim();
              if (dt) blocks.push({ type: 'p', text: dt });
              return;
            }
            for (var c = 0; c < node.childNodes.length; c++) {
              walk(node.childNodes[c]);
            }
          };
          walk(rootEl);
          if (blocks.length > 0) return blocks;
        }
      } catch (_e) { /* fall through to regex parser */ }
    }

    // Regex fallback (Node.js / headless)
    var normalized = content
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<hr\s*\/?>/gi, '\n---HR---\n')
      .replace(/<\/(h[1-6]|p|div|tr|li|section|article|header|footer|blockquote)>/gi, '\n')
      .replace(/<(td|th)[^>]*>/gi, ' | ');
    var plain = decodeHtmlEntities(normalized.replace(/<[^>]+>/g, ' '));
    var lines = plain.split(/\n+/);
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].replace(/\s+/g, ' ').trim();
      if (!line) continue;
      if (line === '---HR---') {
        blocks.push({ type: 'hr', text: '' });
      } else {
        blocks.push({ type: 'p', text: line });
      }
    }
    return blocks;
  }

  function base64ToUint8Array(b64) {
    if (typeof Buffer !== 'undefined') {
      return new Uint8Array(Buffer.from(b64, 'base64'));
    }
    var bin = atob(b64);
    var len = bin.length;
    var out = new Uint8Array(len);
    for (var i = 0; i < len; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function uint8ArrayToBase64(bytes) {
    if (typeof Buffer !== 'undefined') {
      return Buffer.from(bytes).toString('base64');
    }
    var CHUNK = 0x8000;
    var parts = [];
    for (var i = 0; i < bytes.length; i += CHUNK) {
      parts.push(String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK)));
    }
    return btoa(parts.join(''));
  }

  function concatUint8Arrays(arrays) {
    var total = 0;
    for (var i = 0; i < arrays.length; i++) total += arrays[i].length;
    var out = new Uint8Array(total);
    var offset = 0;
    for (var j = 0; j < arrays.length; j++) {
      out.set(arrays[j], offset);
      offset += arrays[j].length;
    }
    return out;
  }

  function asciiBytes(str) {
    var s = String(str || '');
    var out = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) {
      out[i] = s.charCodeAt(i) & 0xff;
    }
    return out;
  }

  /**
   * Builds a valid multi-page A4 %PDF-1.4 binary from an array of
   * { bytes: Uint8Array (JPEG), width: number, height: number }.
   */
  function buildPdfFromJpegPages(jpegPages) {
    var n = jpegPages.length;
    if (!n) throw new Error('No JPEG pages to encode');

    // Object IDs:
    // 1: Catalog
    // 2: Pages
    // For each page i (0..n-1):
    //   pageObj = 3 + i * 3
    //   contentObj = 4 + i * 3
    //   imgObj = 5 + i * 3
    var pageIds = [];
    for (var i = 0; i < n; i++) pageIds.push((3 + i * 3) + ' 0 R');

    var chunks = [];
    var offsets = [0]; // index 0 unused; object k -> offsets[k]
    var cursor = 0;

    function pushBytes(u8) {
      chunks.push(u8);
      cursor += u8.length;
    }
    function pushAscii(s) {
      pushBytes(asciiBytes(s));
    }
    function startObj(id) {
      offsets[id] = cursor;
      pushAscii(id + ' 0 obj\n');
    }

    pushAscii('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

    // 1: Catalog
    startObj(1);
    pushAscii('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

    // 2: Pages
    startObj(2);
    pushAscii('<< /Type /Pages /Kids [' + pageIds.join(' ') + '] /Count ' + n + ' >>\nendobj\n');

    for (var p = 0; p < n; p++) {
      var pg = jpegPages[p];
      var pageId = 3 + p * 3;
      var contentId = 4 + p * 3;
      var imgId = 5 + p * 3;
      var streamStr = 'q\n' + A4_PT_W.toFixed(2) + ' 0 0 ' + A4_PT_H.toFixed(2) + ' 0 0 cm\n/Im' + p + ' Do\nQ\n';

      // Page
      startObj(pageId);
      pushAscii(
        '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + A4_PT_W.toFixed(2) + ' ' + A4_PT_H.toFixed(2) + '] ' +
        '/Resources << /XObject << /Im' + p + ' ' + imgId + ' 0 R >> >> ' +
        '/Contents ' + contentId + ' 0 R >>\nendobj\n'
      );

      // Content stream
      startObj(contentId);
      pushAscii('<< /Length ' + streamStr.length + ' >>\nstream\n' + streamStr + 'endstream\nendobj\n');

      // JPEG XObject
      startObj(imgId);
      pushAscii(
        '<< /Type /XObject /Subtype /Image /Width ' + pg.width + ' /Height ' + pg.height +
        ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + pg.bytes.length + ' >>\nstream\n'
      );
      pushBytes(pg.bytes);
      pushAscii('\nendstream\nendobj\n');
    }

    var totalObjs = 2 + n * 3;
    var xrefOffset = cursor;
    pushAscii('xref\n0 ' + (totalObjs + 1) + '\n');
    pushAscii('0000000000 65535 f \n');
    for (var k = 1; k <= totalObjs; k++) {
      var offStr = String(offsets[k] || 0);
      while (offStr.length < 10) offStr = '0' + offStr;
      pushAscii(offStr + ' 00000 n \n');
    }
    pushAscii('trailer\n<< /Size ' + (totalObjs + 1) + ' /Root 1 0 R >>\nstartxref\n' + xrefOffset + '\n%%EOF\n');

    return concatUint8Arrays(chunks);
  }

  /**
   * Pure-JS fallback %PDF-1.4 generator for headless / Node environments
   * where HTML5 Canvas is unavailable. Produces a valid multi-page A4 PDF.
   */
  function buildTextPdf(htmlOrText, opts) {
    var title = (opts && opts.title) || extractTitleFromHtml(htmlOrText, '');
    var blocks = htmlToBlocks(htmlOrText);
    var lines = [];

    function toPdfSafeText(s) {
      // Type1 Helvetica supports ASCII/WinAnsi; keep printable ASCII and transliterate/mark others safely
      return String(s || '')
        .replace(/[^\x20-\x7E]/g, function (ch) {
          var code = ch.charCodeAt(0);
          return code === 0x2014 || code === 0x2013 ? '-' : (code === 0x2022 ? '*' : '');
        })
        .replace(/\s+/g, ' ')
        .trim();
    }

    function escapePdfString(s) {
      return s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
    }

    var safeTitle = toPdfSafeText(title) || 'TSJ 9.0 Jyotish Report';
    lines.push(safeTitle);
    lines.push('Tekri Sarkar Jyotish (TSJ 9.0) - Offline Report');
    lines.push('------------------------------------------------------------');

    for (var i = 0; i < blocks.length; i++) {
      var t = toPdfSafeText(blocks[i].text);
      if (!t) continue;
      // Wrap at 82 chars
      while (t.length > 82) {
        var cut = t.lastIndexOf(' ', 82);
        if (cut < 30) cut = 82;
        lines.push(t.slice(0, cut));
        t = t.slice(cut).trim();
      }
      if (t) lines.push(t);
    }

    if (lines.length <= 3) {
      lines.push('Report generated offline by TSJ 9.0 Android.');
    }

    var linesPerPage = 48;
    var pages = [];
    for (var p = 0; p < lines.length; p += linesPerPage) {
      pages.push(lines.slice(p, p + linesPerPage));
    }

    var chunks = [];
    var offsets = [0];
    var cursor = 0;
    function pushAscii(s) {
      var u8 = asciiBytes(s);
      chunks.push(u8);
      cursor += u8.length;
    }
    function startObj(id) {
      offsets[id] = cursor;
      pushAscii(id + ' 0 obj\n');
    }

    pushAscii('%PDF-1.4\n');
    // 1: Catalog, 2: Pages, 3: Font
    startObj(1);
    pushAscii('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

    var kids = [];
    for (var pi = 0; pi < pages.length; pi++) kids.push((4 + pi * 2) + ' 0 R');
    startObj(2);
    pushAscii('<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + pages.length + ' >>\nendobj\n');

    startObj(3);
    pushAscii('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n');

    for (var pgIdx = 0; pgIdx < pages.length; pgIdx++) {
      var pageId = 4 + pgIdx * 2;
      var contentId = 5 + pgIdx * 2;
      var pgLines = pages[pgIdx];
      var streamParts = ['BT\n/F1 10.5 Tf\n48 790 Td\n14 TL\n'];
      for (var li = 0; li < pgLines.length; li++) {
        streamParts.push('(' + escapePdfString(pgLines[li]) + ') Tj T*\n');
      }
      streamParts.push('ET\n');
      var streamStr = streamParts.join('');

      startObj(pageId);
      pushAscii(
        '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] ' +
        '/Resources << /Font << /F1 3 0 R >> >> /Contents ' + contentId + ' 0 R >>\nendobj\n'
      );

      startObj(contentId);
      pushAscii('<< /Length ' + streamStr.length + ' >>\nstream\n' + streamStr + 'endstream\nendobj\n');
    }

    var totalObjs = 3 + pages.length * 2;
    var xrefOffset = cursor;
    pushAscii('xref\n0 ' + (totalObjs + 1) + '\n');
    pushAscii('0000000000 65535 f \n');
    for (var k = 1; k <= totalObjs; k++) {
      var offStr = String(offsets[k] || 0);
      while (offStr.length < 10) offStr = '0' + offStr;
      pushAscii(offStr + ' 00000 n \n');
    }
    pushAscii('trailer\n<< /Size ' + (totalObjs + 1) + ' /Root 1 0 R >>\nstartxref\n' + xrefOffset + '\n%%EOF\n');

    return concatUint8Arrays(chunks);
  }

  /**
   * Renders HTML blocks onto A4 <canvas> pages (with crisp Devanagari support)
   * and converts them to a multi-page %PDF-1.4 Uint8Array.
   */
  function renderHtmlToPdfViaCanvas(html, title) {
    if (typeof document === 'undefined') return null;
    var testCanvas = document.createElement('canvas');
    if (!testCanvas || typeof testCanvas.getContext !== 'function') return null;
    var testCtx = testCanvas.getContext('2d');
    if (!testCtx) return null;

    var blocks = htmlToBlocks(html);
    var marginX = 72;
    var maxW = CANVAS_W - marginX * 2;
    var topY = 160;
    var bottomY = CANVAS_H - 95;
    var pages = [];
    var canvas, ctx, y;

    var fontStack = '"Noto Sans Devanagari", "Kohinoor Devanagari", "Mangal", "Roboto", system-ui, sans-serif';

    function startPage(pageNum) {
      canvas = document.createElement('canvas');
      canvas.width = CANVAS_W;
      canvas.height = CANVAS_H;
      ctx = canvas.getContext('2d');

      // White A4 background
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Header band
      ctx.fillStyle = '#8C4A1C';
      ctx.fillRect(0, 0, CANVAS_W, pageNum === 1 ? 124 : 76);

      ctx.fillStyle = '#FFF8EE';
      ctx.font = 'bold ' + (pageNum === 1 ? '32px ' : '22px ') + fontStack;
      ctx.fillText('श्री टेकरी सरकार ज्योतिष (TSJ 9.0)', marginX, pageNum === 1 ? 54 : 48);

      if (pageNum === 1) {
        ctx.fillStyle = '#F7DFC2';
        ctx.font = '22px ' + fontStack;
        var tStr = String(title || '').trim();
        while (tStr.length > 3 && ctx.measureText(tStr).width > maxW) {
          tStr = tStr.slice(0, -1);
        }
        if (tStr.length < String(title || '').trim().length && tStr.length > 3) {
          tStr = tStr.slice(0, -1) + '…';
        }
        ctx.fillText(tStr, marginX, 96);
        y = topY;
      } else {
        y = 124;
      }

      // Gold accent rule
      ctx.fillStyle = '#D49A3A';
      ctx.fillRect(0, pageNum === 1 ? 124 : 76, CANVAS_W, 4);

      pages.push(canvas);
    }

    function ensureSpace(neededH) {
      if (y + neededH > bottomY) {
        startPage(pages.length + 1);
      }
    }

    function wrapLines(text, maxWidth) {
      var words = String(text || '').split(/\s+/);
      var out = [];
      var cur = '';
      for (var i = 0; i < words.length; i++) {
        var w = words[i];
        if (!w) continue;
        var candidate = cur ? cur + ' ' + w : w;
        if (ctx.measureText(candidate).width <= maxWidth) {
          cur = candidate;
        } else {
          if (cur) out.push(cur);
          // Handle ultra-long unspaced tokens
          if (ctx.measureText(w).width > maxWidth) {
            var clusters = w.match(/[^\u0900-\u0903\u093A-\u094F\u0951-\u0957\u0962-\u0963\u200C\u200D][\u0900-\u0903\u093A-\u094F\u0951-\u0957\u0962-\u0963\u200C\u200D]*/g) || w.split('');
            var part = '';
            for (var c = 0; c < clusters.length; c++) {
              if (ctx.measureText(part + clusters[c]).width > maxWidth && part) {
                out.push(part);
                part = clusters[c];
              } else {
                part += clusters[c];
              }
            }
            cur = part;
          } else {
            cur = w;
          }
        }
      }
      if (cur) out.push(cur);
      return out;
    }

    startPage(1);

    for (var i = 0; i < blocks.length; i++) {
      var b = blocks[i];
      if (b.type === 'hr') {
        ensureSpace(24);
        ctx.fillStyle = '#E2D5C3';
        ctx.fillRect(marginX, y, maxW, 2);
        y += 20;
        continue;
      }

      var fontSize = 23;
      var lineH = 34;
      var color = '#221C16';
      var padTop = 4;
      var padBot = 10;
      var weight = '';

      if (b.type === 'h1') {
        fontSize = 32; lineH = 44; color = '#7A3810'; weight = 'bold '; padTop = 14; padBot = 12;
      } else if (b.type === 'h2') {
        fontSize = 27; lineH = 38; color = '#8C4A1C'; weight = 'bold '; padTop = 12; padBot = 10;
      } else if (b.type === 'h3' || b.type === 'th') {
        fontSize = 24; lineH = 35; color = '#5A2D0C'; weight = 'bold '; padTop = 8; padBot = 8;
      } else if (b.type === 'row') {
        fontSize = 21; lineH = 31; color = '#2A231C'; padTop = 2; padBot = 6;
      } else if (b.type === 'bullet') {
        fontSize = 22; lineH = 33; color = '#221C16'; padTop = 2; padBot = 6;
      }

      ctx.font = weight + fontSize + 'px ' + fontStack;
      var wrapped = wrapLines(b.text, maxW);
      if (!wrapped.length) continue;

      y += padTop;
      if (b.type === 'th') {
        ensureSpace(wrapped.length * lineH + 16);
        ctx.fillStyle = '#F7EFE4';
        ctx.fillRect(marginX - 8, y - fontSize + 2, maxW + 16, wrapped.length * lineH + 8);
      }

      ctx.fillStyle = color;
      for (var li = 0; li < wrapped.length; li++) {
        ensureSpace(lineH);
        ctx.fillStyle = color;
        ctx.font = weight + fontSize + 'px ' + fontStack;
        ctx.fillText(wrapped[li], marginX, y);
        y += lineH;
      }
      if (b.type === 'row') {
        ctx.fillStyle = '#EFE6DA';
        ctx.fillRect(marginX, y - 22, maxW, 1);
      }
      y += padBot;
    }

    // Add page footers & encode JPEG pages
    var totalPages = pages.length;
    var jpegPages = [];
    for (var p = 0; p < totalPages; p++) {
      var pgCanvas = pages[p];
      var pgCtx = pgCanvas.getContext('2d');
      pgCtx.fillStyle = '#E6D8C5';
      pgCtx.fillRect(marginX, CANVAS_H - 68, maxW, 2);
      pgCtx.fillStyle = '#6E5A47';
      pgCtx.font = '18px ' + fontStack;
      pgCtx.fillText('श्री जी ज्योतिष केंद्र · पं. अंकित शर्मा', marginX, CANVAS_H - 36);
      var pageLabel = 'पृष्ठ ' + (p + 1) + ' / ' + totalPages;
      var lw = pgCtx.measureText(pageLabel).width;
      pgCtx.fillText(pageLabel, CANVAS_W - marginX - lw, CANVAS_H - 36);

      var dataUrl = pgCanvas.toDataURL('image/jpeg', 0.88);
      if (!dataUrl || dataUrl.indexOf('data:image/jpeg;base64,') !== 0) {
        return null; // Headless / unsupported JPEG canvas
      }
      var jpgBytes = base64ToUint8Array(dataUrl.split(',')[1]);
      jpegPages.push({ bytes: jpgBytes, width: CANVAS_W, height: CANVAS_H });
    }

    return {
      pdfBytes: buildPdfFromJpegPages(jpegPages),
      pageCount: totalPages
    };
  }

  function showToast(message) {
    try {
      if (typeof document === 'undefined') return;
      var region = document.getElementById('toastRegion');
      if (!region) {
        region = document.createElement('div');
        region.id = 'tsjPdfToastRegion';
        region.style.cssText = 'position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:99999;pointer-events:none;';
        document.body.appendChild(region);
      }
      var toast = document.createElement('div');
      toast.className = 'toast';
      toast.style.cssText = 'background:#2b190c;color:#fff7eb;border:1px solid #d49a3a;padding:10px 16px;border-radius:10px;font-size:14px;box-shadow:0 8px 24px rgba(0,0,0,.35);margin-top:8px;';
      toast.textContent = message;
      region.appendChild(toast);
      setTimeout(function () {
        try { toast.remove(); } catch (_e) {
          try { region.removeChild(toast); } catch (_e2) {}
        }
      }, 4200);
    } catch (_e) {}
  }

  function sanitizePngFileName(name) {
    var stem = String(name || '').trim();
    stem = stem.replace(/\.(png|jpe?g|webp|html?|pdf)$/i, '');
    stem = stem
      .replace(/[<>:"/\\|?*\x00-\x1f]+/g, '_')
      .replace(/\s+/g, '_')
      .replace(/_+/g, '_')
      .replace(/^[._]+|[._]+$/g, '');
    if (!stem) {
      var d = new Date().toISOString().slice(0, 10);
      stem = 'TSJ90_Card_' + d;
    }
    return stem + '.png';
  }

  function isAndroidCapacitorOrWebView() {
    try {
      var cap = global.Capacitor;
      if (cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform()) {
        return true;
      }
      if (cap && cap.Plugins && cap.Plugins.Filesystem) {
        return true;
      }
      var ua = (typeof navigator !== 'undefined' && navigator.userAgent) ? String(navigator.userAgent) : '';
      if (/; wv\)/i.test(ua)) return true;
      if (/Android/i.test(ua) && typeof window !== 'undefined' && window.location && window.location.hostname === 'localhost') {
        return true;
      }
    } catch (_e) {}
    return false;
  }

  function triggerBlobDownload(fileName, bytes, mimeType) {
    // Android WebView ignores <a download="blob:..."> silently; never pretend it succeeded.
    if (isAndroidCapacitorOrWebView()) {
      return false;
    }
    try {
      if (typeof document === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
        return false;
      }
      var blob = new Blob([bytes], { type: mimeType || 'application/pdf' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.rel = 'noopener';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        try { document.body.removeChild(a); } catch (_e) {}
        try { URL.revokeObjectURL(url); } catch (_e) {}
      }, 1500);
      return true;
    } catch (_e) {
      return false;
    }
  }

  function openPrintFallback(html) {
    if (typeof window === 'undefined' || typeof document === 'undefined') return false;
    // Use hidden iframe so Android WebView / popup blockers don't block window.open
    try {
      var iframe = document.createElement('iframe');
      iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;';
      document.body.appendChild(iframe);
      var doc = iframe.contentDocument || (iframe.contentWindow && iframe.contentWindow.document);
      if (doc) {
        doc.open();
        doc.write(html);
        doc.close();
        setTimeout(function () {
          try {
            iframe.contentWindow.focus();
            iframe.contentWindow.print();
          } catch (_e) {
            try { window.print(); } catch (_e2) {}
          }
          setTimeout(function () {
            try { document.body.removeChild(iframe); } catch (_e3) {}
          }, 2000);
        }, 300);
        return true;
      }
    } catch (_e) {}
    try { window.print(); return true; } catch (_e2) { return false; }
  }

  function showActionModal(opts) {
    if (typeof document === 'undefined' || !document.body) return;
    var existing = document.getElementById('tsjPdfSaverModal');
    if (existing) {
      try { existing.remove(); } catch (_e) {}
    }

    var overlay = document.createElement('div');
    overlay.id = 'tsjPdfSaverModal';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:99998;background:rgba(20,12,6,0.62);display:flex;align-items:center;justify-content:center;padding:16px;';

    var card = document.createElement('div');
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    card.setAttribute('aria-label', 'PDF डाउनलोड एवं शेयर विकल्प');
    card.style.cssText = 'background:#fffaf2;color:#2b190c;border:1px solid #d49a3a;border-radius:14px;max-width:420px;width:100%;padding:18px;box-shadow:0 16px 40px rgba(0,0,0,0.35);font-family:system-ui,sans-serif;';

    function closeModal() {
      try { document.removeEventListener('keydown', onKeyDown); } catch (_e) {}
      try { overlay.remove(); } catch (_e) {}
    }

    function onKeyDown(ev) {
      if (ev && ev.key === 'Escape') {
        closeModal();
      }
    }

    var h = document.createElement('div');
    h.style.cssText = 'font-weight:700;font-size:17px;color:#8C4A1C;margin-bottom:6px;';
    h.textContent = opts.savedPublicPath ? '✅ PDF सेव हो गई' : '📄 PDF सेव / शेयर विकल्प';

    var sub = document.createElement('div');
    sub.style.cssText = 'font-size:13.5px;color:#5a4332;margin-bottom:14px;word-break:break-word;line-height:1.45;';
    var subMsg = 'फ़ाइल: ' + opts.fileName + ' (' + Math.max(1, Math.round(opts.pdfBytes.length / 1024)) + ' KB)';
    if (opts.savedPublicPath) {
      subMsg += '\nस्थान: ' + opts.savedPublicPath;
    } else if (isAndroidCapacitorOrWebView()) {
      subMsg += '\nमोबाइल में सीधे Downloads में सेव करने के लिए नीचे "प्रिंट / Save as PDF" दबाएँ या "शेयर करें" से WhatsApp/Files चुनें।';
    }
    sub.style.whiteSpace = 'pre-line';
    sub.textContent = subMsg;

    var btnRow = document.createElement('div');
    btnRow.style.cssText = 'display:flex;flex-direction:column;gap:10px;';

    function makeBtn(label, bg, fg, onClick) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.style.cssText = 'width:100%;padding:11px 14px;border-radius:10px;border:1px solid #d49a3a;font-size:14px;font-weight:600;cursor:pointer;background:' + bg + ';color:' + fg + ';';
      b.addEventListener('click', onClick);
      return b;
    }

    if (!isAndroidCapacitorOrWebView()) {
      btnRow.appendChild(makeBtn('📥 PDF डाउनलोड', '#8C4A1C', '#FFFFFF', function () {
        var ok = triggerBlobDownload(opts.fileName, opts.pdfBytes);
        if (ok) {
          showToast('✅ PDF डाउनलोड शुरू: ' + opts.fileName);
        } else {
          openPrintFallback(opts.html);
          showToast('🖨️ प्रिंट / Save as PDF खोला गया');
        }
      }));
    }

    btnRow.appendChild(makeBtn('🖨️ प्रिंट / Save as PDF (Downloads में सेव)', '#8C4A1C', '#FFFFFF', function () {
      openPrintFallback(opts.html);
      showToast('🖨️ ऊपर से "Save as PDF" चुनकर Downloads में सेव करें');
    }));

    var capShare = global.Capacitor && global.Capacitor.Plugins && global.Capacitor.Plugins.Share;
    var canWebShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
    if ((capShare && opts.shareUri) || canWebShare) {
      btnRow.appendChild(makeBtn('📲 WhatsApp / Files में शेयर करें', '#1F7A4C', '#FFFFFF', async function () {
        try {
          if (capShare && typeof capShare.share === 'function' && opts.shareUri) {
            await capShare.share({
              title: opts.title || opts.fileName,
              text: 'श्री टेकरी सरकार ज्योतिष रिपोर्ट: ' + opts.fileName,
              files: [opts.shareUri],
              dialogTitle: 'WhatsApp / Files में PDF शेयर या सेव करें'
            });
            return;
          }
          if (canWebShare && typeof File === 'function') {
            var pdfFile = new File([opts.pdfBytes], opts.fileName, { type: 'application/pdf' });
            if (!navigator.canShare || navigator.canShare({ files: [pdfFile] })) {
              await navigator.share({
                title: opts.title || opts.fileName,
                text: 'श्री टेकरी सरकार ज्योतिष रिपोर्ट: ' + opts.fileName,
                files: [pdfFile]
              });
              return;
            }
          }
          if (canWebShare) {
            await navigator.share({ title: opts.title || opts.fileName, text: 'श्री टेकरी सरकार ज्योतिष रिपोर्ट: ' + opts.fileName });
            return;
          }
        } catch (_e) {
          showToast('⚠️ शेयर नहीं खुल सका — "प्रिंट / Save as PDF" उपयोग करें');
        }
      }));
    }

    btnRow.appendChild(makeBtn('✕ बंद करें', 'transparent', '#6E5A47', closeModal));

    card.appendChild(h);
    card.appendChild(sub);
    card.appendChild(btnRow);
    overlay.appendChild(card);
    overlay.addEventListener('click', function (ev) {
      if (ev.target === overlay) closeModal();
    });
    document.addEventListener('keydown', onKeyDown);
    document.body.appendChild(overlay);
  }

  async function saveViaCapacitor(opts) {
    var cap = global.Capacitor;
    var plugins = cap && cap.Plugins;
    if (!plugins || !plugins.Filesystem || typeof plugins.Filesystem.writeFile !== 'function') {
      return { available: false };
    }

    var fs = plugins.Filesystem;
    var share = plugins.Share;
    var dirDocs = (fs.Directory && fs.Directory.Documents) || 'DOCUMENTS';
    var dirExtStorage = (fs.Directory && fs.Directory.ExternalStorage) || 'EXTERNAL_STORAGE';
    var dirExt = (fs.Directory && fs.Directory.External) || 'EXTERNAL';
    var dirCache = (fs.Directory && fs.Directory.Cache) || 'CACHE';

    // Request Android storage permission if supported (for Android 9/10 public Documents/Download)
    if (typeof fs.requestPermissions === 'function') {
      try {
        await fs.requestPermissions();
      } catch (_permErr) {}
    }

    var publicTargets = opts.publicTargets || [
      { directory: dirDocs, path: 'TSJ90_PDF/' + opts.fileName, label: 'Documents/TSJ90_PDF/' + opts.fileName },
      { directory: dirExtStorage, path: 'Download/TSJ90_PDF/' + opts.fileName, label: 'Download/TSJ90_PDF/' + opts.fileName },
      { directory: dirExt, path: 'TSJ90_PDF/' + opts.fileName, label: 'Android/data/in.tekrisarkar.jyotish/files/TSJ90_PDF/' + opts.fileName }
    ];

    var publicRes = null;
    var savedPublicPath = '';
    var errors = [];

    for (var i = 0; i < publicTargets.length; i++) {
      var t = publicTargets[i];
      try {
        var wr = await fs.writeFile({
          path: t.path,
          data: opts.base64Data,
          directory: t.directory,
          recursive: true
        });
        if (wr && (wr.uri || wr.path || true)) {
          publicRes = wr;
          savedPublicPath = t.label;
          break;
        }
      } catch (err) {
        errors.push(t.directory + ': ' + (err && err.message ? err.message : String(err)));
      }
    }

    var cacheRes = null;
    try {
      cacheRes = await fs.writeFile({
        path: opts.fileName,
        data: opts.base64Data,
        directory: dirCache,
        recursive: true
      });
    } catch (cErr) {
      errors.push('CACHE: ' + (cErr && cErr.message ? cErr.message : String(cErr)));
    }

    var shareUri = (cacheRes && cacheRes.uri) || (publicRes && publicRes.uri) || '';
    if (!shareUri && cacheRes && typeof fs.getUri === 'function') {
      try {
        var uriRes = await fs.getUri({ directory: dirCache, path: opts.fileName });
        if (uriRes && uriRes.uri) shareUri = uriRes.uri;
      } catch (_uErr) {}
    }

    var anyWritten = Boolean(publicRes || cacheRes);
    var shareOpened = false;
    var shareCanceled = false;
    var shareError = '';

    if (anyWritten && share && typeof share.share === 'function' && shareUri) {
      try {
        await share.share({
          title: opts.title,
          text: opts.shareText || ('श्री टेकरी सरकार ज्योतिष: ' + opts.fileName),
          files: [shareUri],
          dialogTitle: opts.dialogTitle || 'WhatsApp / Files में PDF शेयर या सेव करें'
        });
        shareOpened = true;
      } catch (sErr) {
        var msg = (sErr && sErr.message) ? String(sErr.message) : String(sErr || '');
        if (/cancel/i.test(msg)) {
          shareCanceled = true;
        } else {
          shareError = msg;
        }
      }
    }

    return {
      available: true,
      anyWritten: anyWritten,
      publicRes: publicRes,
      cacheRes: cacheRes,
      savedPublicPath: savedPublicPath,
      shareUri: shareUri,
      shareOpened: shareOpened,
      shareCanceled: shareCanceled,
      shareError: shareError,
      errors: errors
    };
  }

  /**
   * Main entry point: renders HTML to real multi-page %PDF-1.4 binary and
   * saves/shares via Capacitor Filesystem+Share or Browser Blob download + modal.
   */
  async function saveHtmlAsPdf(payload) {
    var p = payload || {};
    var html = String(p.html || '');
    if (!html.trim()) {
      return { ok: false, error: 'Empty report HTML' };
    }

    var fileName = sanitizeFileName(p.defaultFileName || p.fileName || p.filename);
    var title = extractTitleFromHtml(html, p.title);

    var pdfBytes = null;
    var pageCount = 1;
    var renderMode = 'text-pdf';

    try {
      var canvasRes = renderHtmlToPdfViaCanvas(html, title);
      if (canvasRes && canvasRes.pdfBytes && canvasRes.pdfBytes.length > 0) {
        pdfBytes = canvasRes.pdfBytes;
        pageCount = canvasRes.pageCount || 1;
        renderMode = 'canvas-jpeg-pdf';
      }
    } catch (_e) {
      pdfBytes = null;
    }

    if (!pdfBytes) {
      pdfBytes = buildTextPdf(html, { title: title });
      renderMode = 'pure-js-text-pdf';
    }

    // 1. Capacitor Native Android Filesystem + Share
    var b64 = uint8ArrayToBase64(pdfBytes);
    var capRes = await saveViaCapacitor({
      fileName: fileName,
      title: title,
      base64Data: b64,
      shareText: 'श्री टेकरी सरकार ज्योतिष रिपोर्ट: ' + fileName,
      dialogTitle: 'WhatsApp / Files में PDF शेयर या सेव करें'
    });

    if (capRes.available) {
      if (capRes.savedPublicPath) {
        showToast('✅ सेव हो गई: ' + capRes.savedPublicPath);
        return {
          ok: true,
          filePath: capRes.savedPublicPath,
          fileName: fileName,
          savedPublicPath: capRes.savedPublicPath,
          shareOpened: capRes.shareOpened,
          method: 'capacitor-filesystem-share',
          renderMode: renderMode,
          pageCount: pageCount,
          sizeBytes: pdfBytes.length,
          pdfBytes: pdfBytes
        };
      }

      if (capRes.anyWritten && capRes.shareOpened) {
        showToast('📲 शेयर विकल्प खोला गया — WhatsApp या Files/Downloads चुनें');
        return {
          ok: true,
          filePath: capRes.shareUri || fileName,
          fileName: fileName,
          shareOpened: true,
          method: 'capacitor-share',
          renderMode: renderMode,
          pageCount: pageCount,
          sizeBytes: pdfBytes.length,
          pdfBytes: pdfBytes
        };
      }

      // Written only to private Cache and share sheet was canceled or failed
      if (typeof document !== 'undefined' && p.showModal !== false) {
        showActionModal({
          fileName: fileName,
          title: title,
          html: html,
          pdfBytes: pdfBytes,
          shareUri: capRes.shareUri || ''
        });
      }
      if (capRes.anyWritten) {
        showToast('⚠️ पब्लिक फ़ोल्डर में सेव नहीं हो सकी — पॉपअप से "प्रिंट / Save as PDF" या "शेयर करें" चुनें', true);
      } else {
        showToast('⚠️ PDF फ़ाइल सिस्टम में सेव विफल — "प्रिंट / Save as PDF" से Downloads में सेव करें', true);
      }
      return {
        ok: false,
        error: capRes.shareError || capRes.errors.join('; ') || 'Public storage write failed',
        fileName: fileName,
        shareUri: capRes.shareUri || '',
        method: 'capacitor-fallback-modal',
        renderMode: renderMode,
        pageCount: pageCount,
        sizeBytes: pdfBytes.length,
        pdfBytes: pdfBytes
      };
    }

    // 2. Desktop/Mobile Browser Blob Download (only true on real browsers, false in Android WebView)
    var downloaded = triggerBlobDownload(fileName, pdfBytes);
    if (typeof document !== 'undefined' && p.showModal !== false) {
      showActionModal({
        fileName: fileName,
        title: title,
        html: html,
        pdfBytes: pdfBytes
      });
    }
    if (downloaded) {
      showToast('✅ PDF डाउनलोड हो गई: ' + fileName);
      return {
        ok: true,
        filePath: fileName,
        fileName: fileName,
        downloaded: true,
        method: 'blob-download',
        renderMode: renderMode,
        pageCount: pageCount,
        sizeBytes: pdfBytes.length,
        pdfBytes: pdfBytes
      };
    }

    if (isAndroidCapacitorOrWebView()) {
      showToast('⚠️ मोबाइल वेबव्यू में सीधे सेव नहीं हो सकी — "प्रिंट / Save as PDF" दबाकर Downloads में सेव करें', true);
      return {
        ok: false,
        error: 'Android WebView requires native Capacitor Filesystem/Share or Print-to-PDF',
        fileName: fileName,
        downloaded: false,
        method: 'android-webview-modal',
        renderMode: renderMode,
        pageCount: pageCount,
        sizeBytes: pdfBytes.length,
        pdfBytes: pdfBytes
      };
    }

    return {
      ok: true,
      filePath: fileName,
      fileName: fileName,
      downloaded: false,
      method: 'headless-buffer',
      renderMode: renderMode,
      pageCount: pageCount,
      sizeBytes: pdfBytes.length,
      pdfBytes: pdfBytes
    };
  }

  /**
   * Saves a PNG data URL (21-Day Upay, WhatsApp Faladesh, 9:16 Status Cards)
   * reliably via Android Capacitor Documents/Pictures/Cache + Share or browser Blob download.
   */
  async function savePngDataUrl(payload) {
    var p = payload || {};
    var dataUrl = String(p.dataUrl || '').trim();
    var commaIdx = dataUrl.indexOf(',');
    if (!dataUrl || dataUrl.indexOf('data:') !== 0 || commaIdx === -1) {
      return { ok: false, error: 'Invalid PNG data URL' };
    }

    var b64 = dataUrl.slice(commaIdx + 1).replace(/\s+/g, '');
    if (!b64) {
      return { ok: false, error: 'Empty PNG data' };
    }

    var pngBytes;
    try {
      pngBytes = base64ToUint8Array(b64);
    } catch (_e) {
      return { ok: false, error: 'Failed to decode PNG base64 data' };
    }
    if (!pngBytes || !pngBytes.length) {
      return { ok: false, error: 'Empty PNG buffer' };
    }

    var fileName = sanitizePngFileName(p.fileName || p.defaultFileName || p.filename);
    var title = String(p.title || fileName).trim();

    // 1. Capacitor Native Android Filesystem + Share
    var cap = global.Capacitor;
    var fs = cap && cap.Plugins && cap.Plugins.Filesystem;
    var dirDocs = (fs && fs.Directory && fs.Directory.Documents) || 'DOCUMENTS';
    var dirExtStorage = (fs && fs.Directory && fs.Directory.ExternalStorage) || 'EXTERNAL_STORAGE';
    var dirExt = (fs && fs.Directory && fs.Directory.External) || 'EXTERNAL';

    var capRes = await saveViaCapacitor({
      fileName: fileName,
      title: title,
      base64Data: b64,
      shareText: 'श्री टेकरी सरकार ज्योतिष कार्ड: ' + fileName,
      dialogTitle: 'PNG कार्ड WhatsApp / Gallery में सेव या शेयर करें',
      publicTargets: [
        { directory: dirExtStorage, path: 'Pictures/TSJ90_Cards/' + fileName, label: 'Pictures/TSJ90_Cards/' + fileName },
        { directory: dirDocs, path: 'TSJ90_Cards/' + fileName, label: 'Documents/TSJ90_Cards/' + fileName },
        { directory: dirExt, path: 'TSJ90_Cards/' + fileName, label: 'Android/data/in.tekrisarkar.jyotish/files/TSJ90_Cards/' + fileName }
      ]
    });

    if (capRes.available) {
      if (capRes.savedPublicPath) {
        showToast('✅ PNG कार्ड सेव हो गया: ' + capRes.savedPublicPath);
        return {
          ok: true,
          filePath: capRes.savedPublicPath,
          fileName: fileName,
          method: 'capacitor-filesystem-share',
          sizeBytes: pngBytes.length
        };
      }
      if (capRes.anyWritten && capRes.shareOpened) {
        showToast('📲 शेयर विकल्प खोला गया — WhatsApp या Gallery चुनें');
        return {
          ok: true,
          filePath: capRes.shareUri || fileName,
          fileName: fileName,
          method: 'capacitor-share',
          sizeBytes: pngBytes.length
        };
      }
      showToast('⚠️ PNG कार्ड सेव नहीं हो सका: ' + (capRes.shareError || 'Storage permission denied'), true);
      return {
        ok: false,
        error: capRes.shareError || capRes.errors.join('; ') || 'PNG save failed',
        fileName: fileName,
        sizeBytes: pngBytes.length
      };
    }

    // 2. Browser Blob Download (returns false on Android WebView)
    var downloaded = triggerBlobDownload(fileName, pngBytes, 'image/png');
    if (downloaded) {
      showToast('✅ PNG कार्ड डाउनलोड हो गया: ' + fileName);
      return {
        ok: true,
        filePath: fileName,
        fileName: fileName,
        downloaded: true,
        method: 'blob-download',
        sizeBytes: pngBytes.length
      };
    }

    if (isAndroidCapacitorOrWebView()) {
      showToast('⚠️ PNG कार्ड सेव नहीं हो सका — Capacitor Share/Filesystem उपलब्ध नहीं है', true);
      return {
        ok: false,
        error: 'PNG save failed in Android WebView without Capacitor Filesystem',
        fileName: fileName,
        downloaded: false,
        sizeBytes: pngBytes.length
      };
    }

    return {
      ok: true,
      filePath: fileName,
      fileName: fileName,
      downloaded: false,
      method: 'headless-buffer',
      sizeBytes: pngBytes.length
    };
  }

  return {
    saveHtmlAsPdf: saveHtmlAsPdf,
    savePngDataUrl: savePngDataUrl,
    buildPdfFromJpegPages: buildPdfFromJpegPages,
    buildTextPdf: buildTextPdf,
    htmlToBlocks: htmlToBlocks,
    sanitizeFileName: sanitizeFileName,
    sanitizePngFileName: sanitizePngFileName,
    showToast: showToast
  };
});
