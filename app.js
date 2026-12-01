/* kredit-maliki: Template oleh Maliki Saputra (@malikisaputra) — https://malikisaputra.biz.id. Lisensi Nonkomersial Maliki Studio: wajib kredit, dilarang dijual (lihat LICENSE). */
/* Website RT/RW — aplikasi statis (tanpa server). Data di localStorage perangkat ini.
   Susunan: 1) utilitas  2) data & simpan  3) tema  4) router & kerangka  5) halaman publik
            6) halaman pengurus (ringkas, warga, iuran, kas, info, surat, pengaturan)  7) modal/toast  8) CSV/JSON  9) mulai */
(function () {
  'use strict';

  /* ========== 1. Utilitas ========== */
  var DEMO = /[?&]demo\b/.test(location.search);
  var KUNCI = DEMO ? 'website-rt-demo' : 'website-rt-data';
  var KUNCI_TAMPILAN = 'website-rt-tampilan';
  var VERSI = 1;
  var RM = matchMedia('(prefers-reduced-motion: reduce)');
  var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var fmtRp = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
  function rp(n) { return fmtRp.format(n || 0).replace(/\s/g, ''); }
  function rpPendek(n) { var a = Math.abs(n); return (n < 0 ? '-' : '') + (a >= 1e6 ? (a / 1e6).toFixed(1).replace('.0', '').replace('.', ',') + 'jt' : a >= 1e3 ? Math.round(a / 1e3) + 'rb' : a); }
  function idBaru(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function hariIni() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function bulanKey(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
  function geserBulan(k, n) { var p = k.split('-'); return bulanKey(new Date(+p[0], +p[1] - 1 + n, 1)); }
  function namaBulan(k, pendek) { var p = k.split('-'); var b = BULAN[+p[1] - 1]; return (pendek ? b.slice(0, 3) : b) + ' ' + p[0]; }
  function tglPanjang(s) { if (!s) return '-'; var d = new Date(s + 'T00:00'); return d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear(); }
  function tglHari(s) { var d = new Date(s + 'T00:00'); return HARI[d.getDay()] + ', ' + tglPanjang(s); }
  var G = window.GAMBAR || {};
  /* <img> dengan fallback: bila gagal dimuat, gambar dihapus sehingga isi cadangan (ikon/inisial) tampil. */
  function gbr(src, alt, kelas) { return src ? '<img class="' + (kelas || '') + '" src="' + e(src) + '" alt="' + e(alt || '') + '" loading="lazy" onerror="this.remove()">' : ''; }
  (function () { var mg = document.querySelector('.merek-gambar'); if (!mg) return; if (G.logo) { mg.src = G.logo; mg.hidden = false; } else mg.remove(); })();
  function inisial(n) { return String(n || '?').replace(/^(hj?\.|bpk\.|ibu)\s*/i, '').split(/\s+/).slice(0, 2).map(function (x) { return x[0]; }).join('').toUpperCase(); }
  function waNomor(n) { n = String(n || '').replace(/\D/g, ''); if (n[0] === '0') n = '62' + n.slice(1); return n; }
  function waLink(nomor, teks) { return 'https://wa.me/' + waNomor(nomor) + '?text=' + encodeURIComponent(teks); }
  function hormat(a) { return (a && a.jk === 'P' ? 'Ibu ' : 'Bapak ') + a.nama; }
  function umur(t) { if (!t) return ''; var d = new Date(t), k = new Date(); var u = k.getFullYear() - d.getFullYear(); if (k < new Date(k.getFullYear(), d.getMonth(), d.getDate())) u--; return u; }

  var IKON = {
    rumah: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    ringkas: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    warga: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
    iuran: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M7 15h3"/>',
    kas: '<path d="M4 19V9M10 19V5M16 19v-7M21 19H3"/>',
    info: '<path d="M4 10v4a1 1 0 0 0 1 1h3l6 4V5L8 9H5a1 1 0 0 0-1 1z"/><path d="M18 9a4 4 0 0 1 0 6"/>',
    surat: '<path d="M6 2.5h8l4 4V21.5H6z"/><path d="M14 2.5v4h4M9 12h6M9 16h6"/>',
    atur: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    tambah: '<path d="M12 5v14M5 12h14"/>', cari: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    wa: '<path d="M3.5 20.5 5 16a8.5 8.5 0 1 1 3 3z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2z"/>',
    kiri: '<path d="m15 18-6-6 6-6"/>', kanan: '<path d="m9 18 6-6-6-6"/>', tutup: '<path d="M18 6 6 18M6 6l12 12"/>',
    cek: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', unduh: '<path d="M12 3v12m-5-5 5 5 5-5M4 20h16"/>', unggah: '<path d="M12 21V9m-5 5 5-5 5 5M4 4h16"/>',
    kalender: '<rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>', jam: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    lokasi: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    cetak: '<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2"/><rect x="6" y="14" width="12" height="7"/>', bagikan: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/>',
    keluar: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>', kunci: '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/>',
    sunting: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>', pin: '<path d="M9 3h6l-1 6 4 4H6l4-4z"/><path d="M12 13v8"/>', jiwa: '<circle cx="12" cy="7" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    dompet: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H19v4"/><rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="16.5" cy="13.5" r="1.3"/>'
  };
  function ik(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (IKON[n] || '') + '</svg>'; }

  /* ========== 2. Data & penyimpanan ========== */
  var D;
  function muat() {
    var mentah = null;
    try { mentah = JSON.parse(localStorage.getItem(KUNCI) || 'null'); } catch (x) { mentah = null; }
    if (DEMO || !mentah || !mentah.pengaturan) mentah = window.buatDataContoh();
    return migrasi(mentah);
  }
  // Migrasi: tambahkan bidang baru di sini supaya data lama pengguna tidak rusak.
  function migrasi(d) {
    d.versi = d.versi || 1;
    d.pengurus = d.pengurus || []; d.kk = d.kk || []; d.iuran = d.iuran || {}; d.kas = d.kas || []; d.info = d.info || []; d.surat = d.surat || [];
    d.nomorSurat = d.nomorSurat || { tahun: new Date().getFullYear(), urut: 0 };
    d.pengaturan = Object.assign({ rt: '01', rw: '02', kelurahan: 'Gang Maju', kecamatan: 'Sukamaju', kota: 'Kota Bandung', provinsi: 'Jawa Barat', alamat: 'Jl. Gang Maju Raya, Kel. Gang Maju, Kec. Sukamaju, Kota Bandung 40123', iuran: 25000, iuranMulai: bulanKey(), caraBayar: '', pin: '1234' }, d.pengaturan);
    if (d.pengaturan.kelurahan === 'Contoh' && d.pengaturan.rt === '05' && d.rw === '02') {
      d.pengaturan.rt = '01'; d.pengaturan.kelurahan = 'Gang Maju';
      d.pengaturan.alamat = 'Jl. Gang Maju Raya, Kel. Gang Maju, Kec. Sukamaju, Kota Bandung 40123';
      d.pengaturan.caraBayar = 'Tunai ke Bendahara atau transfer ke BRI 0000-01-000000-00-0 a.n. Kas RT 01 / RW 02';
    }
    if (window.buatDataContoh && d.info.length <= 6 && !d.info.some(function (x) { return x.id === 'in7'; })) {
      var ex = window.buatDataContoh().info || [];
      ex.forEach(function (x) { if (!d.info.some(function (y) { return y.id === x.id; })) d.info.push(x); });
    }
    d.kk.forEach(function (k) { k.anggota = k.anggota || []; k.status = k.status || 'tetap'; });
    d.versi = VERSI;
    return d;
  }
  function simpan() {
    try { localStorage.setItem(KUNCI, JSON.stringify(D)); }
    catch (x) { toast('Gagal menyimpan: memori browser penuh', 'bahaya'); }
  }
  function cariKK(id) { return D.kk.filter(function (k) { return k.id === id; })[0]; }
  function jiwaTotal() { return D.kk.reduce(function (s, k) { return s + k.anggota.length; }, 0); }
  function sudahBayar(b, id) { return !!(D.iuran[b] && D.iuran[b][id]); }
  function bulanTagihan() { var a = [], b = D.pengaturan.iuranMulai || bulanKey(), kini = bulanKey(); var aman = 0; while (b <= kini && aman++ < 120) { a.push(b); b = geserBulan(b, 1); } return a; }
  function tunggakan(kk) {
    var awal = kk.dibuat ? kk.dibuat.slice(0, 7) : '';
    return bulanTagihan().filter(function (b) { return b >= awal && !sudahBayar(b, kk.id); });
  }
  function setLunas(b, id, lunas) {
    D.iuran[b] = D.iuran[b] || {};
    var ref = 'iuran:' + b + ':' + id, k = cariKK(id);
    D.kas = D.kas.filter(function (x) { return x.ref !== ref; });
    if (lunas) {
      D.iuran[b][id] = hariIni();
      D.kas.push({ id: idBaru('ks'), tgl: hariIni(), jenis: 'masuk', kategori: 'Iuran', ket: 'Iuran ' + b + ' — ' + k.kepala, jumlah: Number(D.pengaturan.iuran) || 0, ref: ref });
    } else delete D.iuran[b][id];
    simpan();
  }
  function saldo(sampai) { return D.kas.reduce(function (s, x) { return (!sampai || x.tgl <= sampai) ? s + (x.jenis === 'masuk' ? 1 : -1) * x.jumlah : s; }, 0); }
  function kasBulan(b) { var m = 0, k = 0; D.kas.forEach(function (x) { if (x.tgl.slice(0, 7) === b) { if (x.jenis === 'masuk') m += x.jumlah; else k += x.jumlah; } }); return { masuk: m, keluar: k }; }
  function namaRT() { var p = D.pengaturan; return 'RT ' + p.rt + ' / RW ' + p.rw; }

  /* ========== 3. Tema (mode terang/gelap) ========== */
  var FONT = ['Plus Jakarta Sans', 'Inter', 'Poppins', 'DM Sans', 'Space Grotesk', 'Nunito'];
  var tampilan = {};
  try {
    var savedT = JSON.parse(localStorage.getItem(KUNCI_TAMPILAN) || '{}') || {};
    if (savedT.mode) tampilan = { mode: savedT.mode };
    if (savedT.utama || savedT.aksen || savedT.font || savedT.radius || savedT.bagian || savedT.nama) {
      localStorage.setItem(KUNCI_TAMPILAN, JSON.stringify(tampilan));
    }
  } catch (x) { tampilan = {}; }
  function modeAktif(m) { if (m === 'auto' || !m) return matchMedia('(prefers-color-scheme: dark)').matches ? 'gelap' : 'terang'; return m; }
  function muatFont(f) {
    var nama = String(f || '').split(',')[0].replace(/["']/g, '').trim();
    if (FONT.indexOf(nama) < 0) return;
    var href = 'https://fonts.googleapis.com/css2?family=' + nama.replace(/ /g, '+') + ':wght@400;500;600;700;800&display=swap';
    var l = $('#fontTema'); if (l && l.getAttribute('href') !== href) l.setAttribute('href', href);
  }
  function terapkan(t) {
    t = t || {}; var r = document.documentElement.style;
    if (t.utama) r.setProperty('--tema-utama', t.utama);
    if (t.aksen) r.setProperty('--tema-aksen', t.aksen);
    if (t.radius != null && t.radius !== '') r.setProperty('--tema-radius', /px$/.test(String(t.radius)) ? t.radius : t.radius + 'px');
    if (t.font) { var nm = String(t.font).split(',')[0].replace(/["']/g, '').trim(); r.setProperty('--tema-font', '"' + nm + '", system-ui, sans-serif'); muatFont(nm); }
    if (t.mode) document.documentElement.setAttribute('data-mode', modeAktif(t.mode));
    if (t.nama) { window.TEMA.nama = t.nama; $$('[data-tema-nama]').forEach(function (el) { el.textContent = t.nama; }); }
    if (t.bagian) {
      var peta = { latar: ['--latar', '--tema-latar'], panel: ['--permukaan', '--tema-panel'], nav: ['--nav', '--tema-nav'], teks: ['--teks', '--tema-teks'] };
      Object.keys(peta).forEach(function (k) { var v = t.bagian[k]; if (v) { r.setProperty(peta[k][0], v); r.setProperty(peta[k][1], v); } else if (v === null) { r.removeProperty(peta[k][0]); r.removeProperty(peta[k][1]); } });
    }
    hitungTeksKontras();
    var meta = $('meta[name="theme-color"]'); if (meta) meta.content = getComputedStyle(document.documentElement).getPropertyValue('--tema-utama').trim();
  }
  // Luminansi: pilih teks hitam/putih yang paling kontras di atas nav & tombol utama.
  function luminansi(c) { var x = hex(c); var v = [1, 3, 5].map(function (i) { var n = parseInt(x.substr(i, 2), 16) / 255; return n <= .03928 ? n / 12.92 : Math.pow((n + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }
  function teksUntuk(c) { var L = luminansi(c); return (1.05 / (L + .05)) >= ((L + .05) / .05) ? '#ffffff' : '#111111'; }
  function hitungTeksKontras() {
    var r = document.documentElement.style, cs = getComputedStyle(document.documentElement);
    r.setProperty('--tema-utama-teks', teksUntuk(cs.getPropertyValue('--tema-utama').trim()));
    var nav = cs.getPropertyValue('--nav').trim();
    if (nav) r.setProperty('--tema-nav-teks', teksUntuk(nav));
  }
  // Tandai bagian untuk customizer (sorot & tap-untuk-pilih).
  function tandaiBagian(root) {
    root = root || document;
    $$('.kartu,.tabel-wadah,.anggota-baris,.langkah,.sapa-kartu', root).forEach(function (el) { el.setAttribute('data-bagian', 'panel'); });
    $$('.btn:not(.btn-garis):not(.btn-hapus):not(.btn-wa),.chip[aria-pressed="true"],.merek-logo,.pahlawan', root).forEach(function (el) { el.setAttribute('data-bagian', 'utama'); });
    $$('.lencana,.grafik,.tgl-blok,.batang,.cincin,.hitung-mundur', root).forEach(function (el) { el.setAttribute('data-bagian', 'aksen'); });
    $$('h1,h2,h3,p', root).forEach(function (el) { if (!el.closest('.pahlawan')) el.setAttribute('data-bagian', 'teks'); });
  }
  var NAMA_BAGIAN = { nav: 'Navigasi', latar: 'Latar', panel: 'Panel', utama: 'Warna utama', aksen: 'Aksen', teks: 'Teks' };
  var bagianSorot = null;
  function sorot(b) {
    bagianSorot = b || null;
    $$('[data-sorot]').forEach(function (el) { el.removeAttribute('data-sorot'); });
    $$('.label-sorot').forEach(function (el) { el.parentNode.removeChild(el); });
    if (!b) return;
    $$('[data-bagian="' + b + '"]').forEach(function (el, i) {
      el.setAttribute('data-sorot', '');
      if (i > 5) return;
      var k = el.getBoundingClientRect(); if (!k.width) return;
      var l = document.createElement('div'); l.className = 'label-sorot'; l.textContent = NAMA_BAGIAN[b] || b;
      l.style.left = (k.left + scrollX + 4) + 'px'; l.style.top = (k.top + scrollY + 4) + 'px'; document.body.appendChild(l);
    });
  }
  var modePilih = false, hoverEl = null;
  function bagianDari(el) { return el && el.closest ? el.closest('[data-bagian]') : null; }
  ['click', 'pointerdown', 'mousedown', 'submit', 'touchstart', 'keydown'].forEach(function (t) {
    document.addEventListener(t, function (ev) {
      if (!modePilih) return;
      ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
      if (t === 'click') { var x = bagianDari(ev.target); if (x && window.parent !== window) window.parent.postMessage({ tipe: 'bagian-dipilih', bagian: x.getAttribute('data-bagian') }, '*'); }
    }, { capture: true, passive: false });
  });
  document.addEventListener('mouseover', function (ev) {
    if (!modePilih) return; var x = bagianDari(ev.target);
    if (hoverEl && hoverEl !== x) hoverEl.removeAttribute('data-pilih-hover');
    hoverEl = x; if (x) x.setAttribute('data-pilih-hover', '');
  }, true);
  window.addEventListener('message', function (ev) {
    var d = ev.data; if (!d) return;
    if (d.tipe === 'tema') terapkan(d);
    if (d.tipe === 'sorot') sorot(d.bagian);
    if (d.tipe === 'mode-pilih') { modePilih = !!d.aktif; document.documentElement.classList.toggle('mode-pilih', modePilih); if (!modePilih && hoverEl) { hoverEl.removeAttribute('data-pilih-hover'); hoverEl = null; } }
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { if ((tampilan.mode || TEMA.mode) === 'auto') terapkan({ mode: 'auto' }); });
  function namaUsaha() { return tampilan.nama || window.TEMA.nama; }

  /* ========== 4. Router & kerangka ========== */
  var MENU = [
    { id: 'ringkas', label: 'Dashboard', pendek: 'Dashboard', ikon: 'ringkas' },
    { id: 'warga', label: 'Data Warga', pendek: 'Warga', ikon: 'warga' },
    { id: 'iuran', label: 'Iuran Warga', pendek: 'Iuran', ikon: 'iuran' },
    { id: 'kas', label: 'Keuangan Kas', pendek: 'Kas', ikon: 'kas' },
    { id: 'info', label: 'Informasi', pendek: 'Info', ikon: 'info' },
    { id: 'surat', label: 'Surat Pengantar', pendek: 'Surat', ikon: 'surat' },
    { id: 'pengaturan', label: 'Pengaturan', pendek: 'Atur', ikon: 'atur' }
  ];
  var terbuka = DEMO || sessionStorage.getItem('website-rt-buka') === '1';
  var HAL = {};
  var halSebelum = '';

  function rute() {
    var h = location.hash.replace(/^#\/?/, '');
    var bag = h.split('/');
    if (bag[0] !== 'panel') return { hal: 'publik' };
    var id = bag[1] || 'ringkas';
    if (!MENU.some(function (m) { return m.id === id; })) id = 'ringkas';
    return { hal: id, arg: bag[2] };
  }
  function pergi(h) { if (location.hash === h) render(); else location.hash = h; }

  function render() {
    var r = rute();
    if (r.hal !== 'publik' && !terbuka) { location.replace('#/'); bukaPin(r.hal); return; }
    var panel = r.hal !== 'publik';
    document.body.classList.toggle('panel', panel);
    $('#merekSub').textContent = panel ? 'Panel pengurus' : 'Layanan warga';
    var bp = $('#btnPanel');
    bp.innerHTML = panel ? ik('keluar') + '<span>Keluar</span>' : ik('kunci') + '<span>Pengurus</span>';
    bp.setAttribute('aria-label', panel ? 'Keluar dari panel pengurus' : 'Masuk panel pengurus');
    $('#btnAtur').hidden = !panel; $('#btnAtur').innerHTML = ik('atur');
    if (panel) gambarNav(r.hal);
    var isi = $('#isi');
    isi.innerHTML = '<div class="halaman">' + (panel ? HAL[r.hal](r.arg) : halPublik()) + '</div>';
    stagger(isi);
    tandaiBagian();
    if (bagianSorot) sorot(bagianSorot);
    if (HAL[r.hal + 'Pasca']) HAL[r.hal + 'Pasca'](r.arg);
    pasangDropdown(isi);
    hitungNaik(isi);
    if (halSebelum && halSebelum !== r.hal) { window.scrollTo(0, 0); isi.focus({ preventScroll: true }); }
    halSebelum = r.hal;
    document.title = (panel ? MENU.filter(function (m) { return m.id === r.hal; })[0].label + ' · ' : '') + namaUsaha();
  }
  function gambarNav(aktif) {
    $('#navSamping').innerHTML = MENU.map(function (m) {
      return '<a class="nav-item' + (m.id === 'pengaturan' ? ' nav-pisah pengaturan-nav' : '') + '" href="#/panel/' + m.id + '"' + (m.id === aktif ? ' aria-current="page"' : '') + '>' + ik(m.ikon) + '<span>' + m.label + '</span></a>';
    }).join('');
    $('#navBawah').innerHTML = MENU.map(function (m) {
      return '<a class="nav-item' + (m.id === 'pengaturan' ? ' nav-pisah pengaturan-nav' : '') + '" href="#/panel/' + m.id + '"' + (m.id === aktif ? ' aria-current="page"' : '') + '>' + ik(m.ikon) + '<span>' + (m.pendek || m.label) + '</span></a>';
    }).join('');
  }
  function stagger(root) { $$('.stagger', root).forEach(function (g) { Array.prototype.forEach.call(g.children, function (c, i) { c.style.setProperty('--i', Math.min(i, 14)); }); }); }
  function hitungNaik(root) {
    $$('[data-hitung]', root).forEach(function (el) {
      var target = Number(el.getAttribute('data-hitung')), uang = el.hasAttribute('data-rp');
      var tulis = function (v) { el.textContent = uang ? rp(Math.round(v)) : Math.round(v).toLocaleString('id-ID'); };
      if (RM.matches) { tulis(target); return; }
      var mulai = performance.now(), dur = 900;
      (function langkah(t) { var p = Math.min(1, (t - mulai) / dur); tulis(target * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(langkah); })(mulai);
    });
  }
  function kepalaHal(judul, sub, aksi) { return '<div class="kepala-hal"><div><h1>' + judul + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (aksi ? '<div class="baris-aksi">' + aksi + '</div>' : '') + '</div>'; }
  function kosong(teks, ikon) { return '<div class="kosong">' + ik(ikon || 'cari') + '<p>' + teks + '</p></div>'; }

  /* ========== 5. Halaman publik ========== */
  function infoDatang() { var h = hariIni(); return D.info.filter(function (i) { return i.jenis === 'agenda' && i.tgl >= h; }).sort(function (a, b) { return (a.tgl + (a.jam || '')).localeCompare(b.tgl + (b.jam || '')); }); }
  function pengumumanUrut() { return D.info.filter(function (i) { return i.jenis === 'pengumuman'; }).sort(function (a, b) { return (b.sematkan ? 1 : 0) - (a.sematkan ? 1 : 0) || b.tgl.localeCompare(a.tgl); }); }
  function kartuInfo(i, aksiPengurus) {
    var d = new Date(i.tgl + 'T00:00');
    return '<article class="kartu info-kartu' + (i.sematkan ? ' sematan' : '') + '">' +
      '<div class="tgl-blok" aria-hidden="true"><b>' + d.getDate() + '</b><small>' + BULAN[d.getMonth()].slice(0, 3) + '</small></div>' +
      '<div style="flex:1;min-width:0"><div class="baris-aksi" style="margin-bottom:4px">' + (i.sematkan ? '<span class="lencana">' + 'Disematkan</span>' : '') + '<span class="lencana ' + (i.jenis === 'agenda' ? 'aksen' : 'netral') + '">' + (i.jenis === 'agenda' ? 'Agenda' : 'Pengumuman') + '</span></div>' +
      '<h3>' + e(i.judul) + '</h3><p>' + e(i.isi) + '</p>' +
      '<div class="info-meta"><span>' + ik('kalender') + tglHari(i.tgl) + '</span>' + (i.jam ? '<span>' + ik('jam') + e(i.jam) + ' WIB</span>' : '') + (i.tempat ? '<span>' + ik('lokasi') + e(i.tempat) + '</span>' : '') + '</div>' +
      '<div class="baris-aksi" style="margin-top:12px"><button class="btn btn-bagi btn-kecil" data-bagikan="' + i.id + '">' + ik('bagikan') + 'Bagikan ke WA</button>' +
      (aksiPengurus ? '<button class="btn btn-garis btn-kecil" data-ubah-info="' + i.id + '">' + ik('sunting') + 'Ubah</button><button class="btn btn-hapus btn-kecil" data-hapus-info="' + i.id + '">Hapus</button>' : '') + '</div></div></article>';
  }
  function halPublik() {
    var b = bulanKey(), lunas = D.kk.filter(function (k) { return sudahBayar(b, k.id); }).length, pers = D.kk.length ? Math.round(lunas / D.kk.length * 100) : 0;
    var tetap = D.kk.filter(function (k) { return k.status === 'tetap'; }).length;
    var km = kasBulan(b);
    var ag = infoDatang(), dekat = ag[0], peng = pengumumanUrut();
    var mundur = '';
    if (dekat) { var sel = Math.round((new Date(dekat.tgl + 'T00:00') - new Date(hariIni() + 'T00:00')) / 864e5); mundur = '<p class="hero-agenda-bar"><strong>' + (sel === 0 ? 'Hari ini' : sel === 1 ? 'Besok' : sel + ' hari lagi') + '</strong><span>' + e(dekat.judul) + ' · ' + tglHari(dekat.tgl) + '</span></p>'; }
    var sek = D.pengurus.filter(function (p) { return /sekretaris/i.test(p.jabatan) && p.wa; })[0] || D.pengurus.filter(function (p) { return p.wa; })[0];
    var langkah = [
      { w: 'hijau', ik: 'info', j: 'Kabar & Pengumuman', d: peng.length + ' pengumuman resmi tersedia di papan informasi warga.', a: '#pengumuman', t: 'Buka papan' },
      { w: 'kuning', ik: 'kalender', j: 'Agenda & Gotong Royong', d: ag.length ? ag.length + ' jadwal kegiatan terdekat siap diikuti bersama.' : 'Belum ada agenda baru terjadwal.', a: '#agenda', t: 'Lihat jadwal' },
      { w: 'hijau', ik: 'surat', j: 'Surat Pengantar Cepat', d: 'Ajukan kebutuhan administrasi domisili, KTP, atau SKCK langsung.', a: sek ? waLink(sek.wa, 'Assalamualaikum ' + sek.jabatan + ' ' + namaRT() + ', saya ingin minta surat pengantar untuk keperluan: ') : '#kontak', t: 'Ajukan WA', luar: !!sek },
      { w: 'kuning', ik: 'iuran', j: 'Iuran & Transparansi', d: rp(D.pengaturan.iuran) + ' per KK tiap bulan, tunai atau transfer ke kas RT.', a: '#transparansi', t: 'Cek iuran' }
    ];
    return '<section class="pahlawan" style="--hero-gbr:url(\'' + e(G.hero || '') + '\')">' +
      '<span class="pahlawan-tag">Portal Resmi Lingkungan · Kelurahan ' + e(D.pengaturan.kelurahan) + ' · ' + e(namaRT()) + '</span>' +
      '<h1>Lingkungan <em>Asri, Guyub,</em> &amp; Transparan Bersama.</h1>' +
      '<p class="pahlawan-sub">Pusat informasi warga, pengumuman resmi, jadwal kegiatan, dan transparansi layanan Kelurahan ' + e(D.pengaturan.kelurahan) + ' ' + e(namaRT()) + '.</p>' +
      mundur +
      '<nav class="baris-aksi hero-aksi" aria-label="Aksi utama beranda"><a class="btn btn-aksen" href="#layanan">' + ik('info') + 'Jelajahi Layanan</a><a class="btn btn-putih-transparan" href="#pengumuman">' + ik('kalender') + 'Lihat Pengumuman</a></nav>' +
      '</section>' +
      '<section class="pita-stat" aria-label="Ringkasan data lingkungan"><div class="pita-grid stagger">' +
      '<article class="pita-item p-hijau"><span class="pita-ikon">' + ik('warga') + '</span><div><b data-hitung="' + D.kk.length + '">0</b><small>Kepala Keluarga (' + tetap + ' tetap)</small></div></article>' +
      '<article class="pita-item p-kuning"><span class="pita-ikon">' + ik('jiwa') + '</span><div><b data-hitung="' + jiwaTotal() + '">0</b><small>Total Jiwa Warga</small></div></article>' +
      '<article class="pita-item p-hijau"><span class="pita-ikon">' + ik('iuran') + '</span><div><b>' + pers + '%</b><small>Iuran Lunas Bulan Ini</small></div></article>' +
      '<article class="pita-item p-kuning"><span class="pita-ikon">' + ik('dompet') + '</span><div><b data-rp data-hitung="' + saldo() + '">0</b><small>Saldo Kas Lingkungan</small></div></article>' +
      '</div></section>' +
      '<section class="bagian" id="layanan" aria-labelledby="judulLangkah"><div class="bagian-isi"><div class="judul-baris"><div><span class="eyebrow">Layanan Mandiri Warga</span><h2 id="judulLangkah">Yang Bisa Anda Akses dengan Mudah</h2><p class="bagian-ket">Empat layanan utama warga Kelurahan ' + e(D.pengaturan.kelurahan) + ' ' + e(namaRT()) + '</p></div><span class="judul-sub">4 layanan aktif</span></div>' +
      '<ol class="langkah-grid stagger">' + langkah.map(function (l) {
        return '<li class="langkah p-' + l.w + '"><span class="langkah-ikon">' + ik(l.ik) + '</span><h3>' + l.j + '</h3><p>' + l.d + '</p>' +
          '<a class="langkah-cta" href="' + l.a + '"' + (l.luar ? ' target="_blank" rel="noopener"' : '') + '>' + l.t + ik('kanan') + '</a></li>';
      }).join('') + '</ol></div></section>' +
      '<section class="bagian bagian-lembut" aria-label="Informasi dan agenda warga"><div class="bagian-isi info-dua-kolom">' +
      '<div class="kolom-info" id="pengumuman" aria-labelledby="judulPengumuman"><div class="judul-baris"><div><span class="eyebrow">Kabar Wilayah</span><h2 id="judulPengumuman">Papan Pengumuman</h2></div><span class="judul-sub">' + peng.length + ' kabar</span></div><div class="tumpuk stagger">' + (peng.length ? peng.slice(0, 4).map(function (i) { return kartuInfo(i); }).join('') : kosong('Belum ada pengumuman.', 'info')) + '</div></div>' +
      '<div class="kolom-info" id="agenda" aria-labelledby="judulAgenda"><div class="judul-baris"><div><span class="eyebrow">Jadwal Mendatang</span><h2 id="judulAgenda">Agenda Terdekat</h2></div><span class="judul-sub">' + ag.length + ' jadwal</span></div><div class="tumpuk stagger">' + (ag.length ? ag.slice(0, 4).map(function (i) { return kartuInfo(i); }).join('') : kosong('Belum ada agenda.', 'kalender')) + '</div></div>' +
      '</div></section>' +
      '<section class="bagian" id="kontak" aria-labelledby="judulKontak"><div class="bagian-isi"><div class="judul-baris"><div><span class="eyebrow">Perangkat Lingkungan</span><h2 id="judulKontak">Pengurus ' + e(namaRT()) + '</h2><p class="bagian-ket">Sekretariat: ' + e(D.pengaturan.alamat) + '</p></div><span class="judul-sub">' + D.pengurus.length + ' pengurus aktif</span></div>' +
      '<ul class="pengurus-grid stagger">' + D.pengurus.map(function (p, i) {
        var foto = p.foto || (G.pengurus || [])[i];
        return '<li class="kartu pengurus-kartu-besar"><div class="pengurus-foto-wadah"><span class="avatar">' + e(inisial(p.nama)) + gbr(foto, 'Foto ' + p.nama, 'avatar-foto') + '</span></div><div class="pengurus-badan"><span class="lencana ' + (i % 2 ? 'aksen' : '') + '">' + e(p.jabatan) + '</span><h3>' + e(p.nama) + '</h3>' + (p.wa ? '<a class="btn btn-wa btn-kecil" target="_blank" rel="noopener" href="' + waLink(p.wa, 'Assalamualaikum ' + p.jabatan + ' ' + namaRT() + ', saya warga ingin bertanya…') + '" aria-label="Chat WhatsApp ' + e(p.nama) + '">' + ik('wa') + 'Hubungi WA</a>' : '') + '</div></li>';
      }).join('') + '</ul>' +
      '<div class="transparansi-bar p-hijau" id="transparansi"><div><span class="eyebrow">Keterbukaan Kas</span><h3>Ringkasan Keuangan ' + BULAN[new Date().getMonth()] + '</h3><p>' + e(D.pengaturan.caraBayar) + '</p></div>' +
      '<div class="transparansi-angka"><div><small>Saldo Saat Ini</small><b>' + rp(saldo()) + '</b></div><div><small>Pemasukan Bulan Ini</small><b class="masuk">+' + rp(km.masuk) + '</b></div><div><small>Pengeluaran Bulan Ini</small><b class="keluar">−' + rp(km.keluar) + '</b></div></div></div>' +
      '<div class="info-rutin-grid stagger" aria-label="Jadwal rutin dan layanan lingkungan">' +
      '<article class="kartu info-rutin-item"><span class="lencana">Kebersihan</span><h3>Jadwal Angkut Sampah</h3><p>Selasa, Kamis &amp; Sabtu pukul 07.00 WIB. Pisahkan sampah organik dan plastik di depan rumah.</p></article>' +
      '<article class="kartu info-rutin-item"><span class="lencana aksen">Keamanan</span><h3>Ronda &amp; Pos Kamling</h3><p>Setiap malam pukul 22.00 – 04.00 WIB. Tamu menginap 1×24 jam wajib melapor ke Ketua RT.</p></article>' +
      '<article class="kartu info-rutin-item"><span class="lencana">Administrasi</span><h3>Jam Layanan Surat RT</h3><p>Senin – Sabtu pukul 08.00 – 20.00 WIB di Sekretariat atau pengajuan cepat melalui WhatsApp Sekretaris.</p></article>' +
      '<article class="kartu info-rutin-item"><span class="lencana aksen">Tanggap Darurat</span><h3>Kontak Darurat Warga</h3><p>Pos Kamling: Sie Keamanan · Panggilan Darurat Nasional: <b>112</b> · Ambulans &amp; Puskesmas terdekat siap 24 jam.</p></article>' +
      '</div></div></section>' + galeri() + lingkunganSection();
  }
  function galeri() {
    var g = (G.galeri || []).filter(function (x) { return x && x.src; });
    if (!g.length) return '';
    return '<section class="bagian bagian-hangat galeri-wadah" id="galeri" aria-labelledby="judulGaleri"><div class="bagian-isi"><div class="judul-baris"><div><span class="eyebrow">Potret Kegiatan</span><h2 id="judulGaleri">Galeri Kegiatan Warga</h2><p class="bagian-ket">Klik foto untuk melihat ukuran penuh dokumentasi kegiatan</p></div><span class="judul-sub">' + g.length + ' foto</span></div><div class="galeri stagger">' +
      g.map(function (x, i) { return '<figure class="galeri-item" role="button" tabindex="0" data-galeri-idx="' + i + '" aria-label="Lihat foto ' + e(x.ket || '') + '">' + gbr(x.src, x.ket) + '<figcaption>' + e(x.ket || '') + '</figcaption></figure>'; }).join('') + '</div></div></section>';
  }
  function lingkunganSection() {
    var l = (G.lingkungan || []).filter(function (x) { return x && x.src; }), p = D.pengaturan;
    if (!l.length) return '';
    return '<section class="bagian bagian-lingkungan" id="lingkungan" aria-labelledby="judulLingkungan"><div class="bagian-isi"><div class="judul-baris"><div><span class="eyebrow">Profil Wilayah &amp; Suasana</span><h2 id="judulLingkungan">Foto Lingkungan Kelurahan ' + e(p.kelurahan) + '</h2><p class="bagian-ket">Kecamatan ' + e(p.kecamatan) + ' · ' + e(p.kota) + (p.provinsi ? ' · ' + e(p.provinsi) : '') + '</p></div><span class="judul-sub">' + e(namaRT()) + '</span></div>' +
      '<div class="lingkungan-grid stagger">' + l.map(function (x, i) {
        return '<figure class="kartu lingkungan-item" role="button" tabindex="0" data-lingkungan-idx="' + i + '" aria-label="Lihat foto lingkungan ' + e(x.ket || '') + '">' + gbr(x.src, x.ket) + '<figcaption><b>' + e(x.ket || '') + '</b>' + (x.sub ? '<small>' + e(x.sub) + '</small>' : '') + '</figcaption></figure>';
      }).join('') + '</div>' +
      '<div class="profil-wilayah"><div><small>Wilayah Administrasi</small><b>Kel. ' + e(p.kelurahan) + ' · ' + e(namaRT()) + '</b></div><div><small>Kecamatan &amp; Kota</small><b>Kec. ' + e(p.kecamatan) + ', ' + e(p.kota) + '</b></div><div><small>Iuran Bulanan</small><b>' + rp(p.iuran) + ' / KK</b></div><div><small>Sekretariat</small><b>' + e(p.alamat) + '</b></div></div>' +
      '</div></section>';
  }

  /* ========== 6. Halaman pengurus ========== */
  // --- Dashboard
  HAL.ringkas = function () {
    var b = bulanKey(), lunas = D.kk.filter(function (k) { return sudahBayar(b, k.id); }).length, pers = D.kk.length ? Math.round(lunas / D.kk.length * 100) : 0;
    var tetap = D.kk.filter(function (k) { return k.status === 'tetap'; }).length;
    var l = 0, p = 0; D.kk.forEach(function (k) { k.anggota.forEach(function (a) { if (a.jk === 'P') p++; else l++; }); });
    var km = kasBulan(b);
    var nunggak = D.kk.map(function (k) { return { k: k, t: tunggakan(k) }; }).filter(function (x) { return x.t.length; }).sort(function (a, c) { return c.t.length - a.t.length; });
    var jam = new Date().getHours(), sapa = jam < 11 ? 'Selamat pagi' : jam < 15 ? 'Selamat siang' : jam < 18 ? 'Selamat sore' : 'Selamat malam';
    var ag = infoDatang().slice(0, 3);
    return '<section class="sapa-kartu"><div><small>' + tglHari(hariIni()) + ' · ' + e(namaRT()) + ' · Kel. ' + e(D.pengaturan.kelurahan) + '</small><h1>' + sapa + ', Pengurus</h1><p>' + (nunggak.length ? nunggak.length + ' KK perlu diingatkan iurannya' : 'Semua iuran lancar') + (ag.length ? ' · agenda berikutnya: ' + e(ag[0].judul) : '') + '.</p></div><div class="baris-aksi"><a class="btn" href="#/panel/warga/baru">' + ik('tambah') + 'Tambah KK</a><a class="btn btn-garis" href="#/panel/info/baru">' + ik('info') + 'Umumkan</a></div></section>' +
      '<div class="grid grid-4 panel-stat-row stagger" style="margin-bottom:12px">' +
      '<div class="kartu stat p-hijau"><div class="label"><i>' + ik('warga') + '</i>Kepala keluarga</div><div class="nilai" data-hitung="' + D.kk.length + '">0</div><div class="sub">' + tetap + ' tetap · ' + (D.kk.length - tetap) + ' kontrak</div></div>' +
      '<div class="kartu stat p-kuning"><div class="label"><i>' + ik('jiwa') + '</i>Jumlah jiwa</div><div class="nilai" data-hitung="' + (l + p) + '">0</div><div class="sub">' + l + ' laki-laki · ' + p + ' perempuan</div></div>' +
      '<div class="kartu stat p-hijau"><div class="label"><i>' + ik('iuran') + '</i>Iuran ' + BULAN[new Date().getMonth()] + '</div><div class="nilai">' + pers + '%</div><div class="batang" role="progressbar" aria-label="Persentase KK lunas" aria-valuenow="' + pers + '" aria-valuemin="0" aria-valuemax="100"><span style="width:' + pers + '%"></span></div><div class="sub" style="margin-top:4px">' + lunas + ' dari ' + D.kk.length + ' KK lunas</div></div>' +
      '<div class="kartu stat p-kuning"><div class="label"><i>' + ik('dompet') + '</i>Saldo kas</div><div class="nilai" data-rp data-hitung="' + saldo() + '">0</div><div class="sub"><span class="masuk">+' + rpPendek(km.masuk) + '</span> · <span class="keluar">−' + rpPendek(km.keluar) + '</span> bulan ini</div></div></div>' +
      '<div class="ringkas-panel-grid">' +
      '<section class="kartu kartu-isi-penuh"><h2>Kas 6 bulan terakhir <a class="btn btn-garis btn-kecil" href="#/panel/kas">Detail</a></h2><div class="panel-scroll-area">' + grafikKas(6) + '</div></section>' +
      '<section class="kartu kartu-isi-penuh"><h2>Perlu diingatkan <span class="lencana bahaya">' + nunggak.length + ' KK</span></h2><div class="panel-scroll-area">' + (nunggak.length ? '<ul class="daftar stagger">' + nunggak.map(function (x) {
        return '<li><span class="avatar aksen">' + e(inisial(x.k.kepala)) + '</span><div class="utama-baris"><b>' + e(x.k.kepala) + '</b><small>' + x.t.length + ' bulan · ' + rp(x.t.length * D.pengaturan.iuran) + '</small></div><a class="btn btn-wa btn-kecil" target="_blank" rel="noopener" href="' + linkPengingat(x.k) + '" aria-label="Kirim pengingat WA ke ' + e(x.k.kepala) + '">' + ik('wa') + 'Ingatkan</a></li>';
      }).join('') + '</ul>' : kosong('Semua KK lunas. Mantap!', 'cek')) + '</div></section>' +
      '<div class="ringkas-kanan">' +
      '<section class="kartu kartu-isi-penuh"><h2>Agenda terdekat <a class="btn btn-garis btn-kecil" href="#/panel/info">Kelola</a></h2><div class="panel-scroll-area">' + (ag.length ? '<ul class="daftar stagger">' + ag.map(function (i) { var d = new Date(i.tgl + 'T00:00'); return '<li><div class="tgl-blok" aria-hidden="true"><b>' + d.getDate() + '</b><small>' + BULAN[d.getMonth()].slice(0, 3) + '</small></div><div class="utama-baris"><b>' + e(i.judul) + '</b><small>' + HARI[d.getDay()] + (i.jam ? ', ' + e(i.jam) : '') + '</small></div></li>'; }).join('') + '</ul>' : kosong('Belum ada agenda.', 'kalender')) + '</div></section>' +
      '<section class="kartu" style="flex:none"><h2>Aksi cepat</h2><div class="grid" style="grid-template-columns:1fr 1fr;gap:8px">' +
      '<a class="btn btn-garis btn-kecil" href="#/panel/iuran">' + ik('iuran') + 'Catat iuran</a><a class="btn btn-garis btn-kecil" href="#/panel/kas/baru">' + ik('kas') + 'Catat kas</a>' +
      '<a class="btn btn-garis btn-kecil" href="#/panel/surat">' + ik('surat') + 'Buat surat</a><a class="btn btn-garis btn-kecil" href="#/panel/info/baru">' + ik('info') + 'Umumkan</a></div></section></div></div>';
  };
  HAL.ringkasPasca = pasangBagikan;

  function grafikKas(n) {
    var W = 600, H = 230, kiri = 46, bawah = 28, atas = 14, data = [], b = geserBulan(bulanKey(), -(n - 1));
    for (var i = 0; i < n; i++) { var k = kasBulan(b); var akhir = new Date(+b.slice(0, 4), +b.slice(5), 0); data.push({ b: b, m: k.masuk, k: k.keluar, s: saldo(akhir.getFullYear() + '-' + String(akhir.getMonth() + 1).padStart(2, '0') + '-' + String(akhir.getDate()).padStart(2, '0')) }); b = geserBulan(b, 1); }
    var maks = Math.max.apply(null, data.map(function (d) { return Math.max(d.m, d.k, d.s); }).concat([1]));
    var lang = Math.pow(10, Math.floor(Math.log10(maks))); maks = Math.ceil(maks / lang) * lang;
    var lebar = (W - kiri) / n, bw = Math.min(22, lebar / 4), y = function (v) { return atas + (H - atas - bawah) * (1 - v / maks); };
    var s = '<div class="grafik"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Grafik pemasukan, pengeluaran, dan saldo kas ' + n + ' bulan terakhir">';
    for (var g = 0; g <= 4; g++) { var v = maks * g / 4; s += '<line class="grid-garis" x1="' + kiri + '" x2="' + W + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text x="' + (kiri - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + rpPendek(v) + '</text>'; }
    var titik = [];
    data.forEach(function (d, i) {
      var cx = kiri + lebar * i + lebar / 2;
      s += '<rect class="bar" style="animation-delay:' + i * 70 + 'ms" x="' + (cx - bw - 2) + '" y="' + y(d.m) + '" width="' + bw + '" height="' + (H - bawah - y(d.m)) + '" rx="4" fill="var(--tema-utama)"><title>Masuk ' + namaBulan(d.b) + ': ' + rp(d.m) + '</title></rect>';
      s += '<rect class="bar" style="animation-delay:' + (i * 70 + 35) + 'ms" x="' + (cx + 2) + '" y="' + y(d.k) + '" width="' + bw + '" height="' + (H - bawah - y(d.k)) + '" rx="4" fill="var(--tema-aksen)"><title>Keluar ' + namaBulan(d.b) + ': ' + rp(d.k) + '</title></rect>';
      s += '<text x="' + cx + '" y="' + (H - 8) + '" text-anchor="middle">' + namaBulan(d.b, true).slice(0, 3) + '</text>';
      titik.push(cx + ',' + y(d.s));
    });
    s += '<polyline class="garis-saldo" points="' + titik.join(' ') + '" fill="none" stroke="var(--saldo-garis, #0f766e)" stroke-width="2.75" stroke-linejoin="round" stroke-linecap="round"/>';
    titik.forEach(function (t, i) { var p = t.split(','); s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.5" fill="var(--permukaan)" stroke="var(--saldo-garis, #0f766e)" stroke-width="2.2"><title>Saldo akhir ' + namaBulan(data[i].b) + ': ' + rp(data[i].s) + '</title></circle>'; });
    return s + '</svg><div class="legenda"><span style="--c:var(--tema-utama)">Pemasukan</span><span style="--c:var(--tema-aksen)">Pengeluaran</span><span style="--c:var(--saldo-garis, #0f766e)">Saldo akhir bulan</span></div></div>';
  }

  // --- Warga
  var saringWarga = { q: '', status: 'semua' };
  HAL.warga = function () {
    return kepalaHal('Data Warga', D.kk.length + ' KK · ' + jiwaTotal() + ' jiwa', '<button class="btn btn-garis" data-csv="warga">' + ik('unduh') + 'CSV</button><button class="btn" data-kk-baru>' + ik('tambah') + 'Tambah KK</button>') +
      '<div class="alat" style="flex:none;margin-bottom:12px"><div class="cari">' + ik('cari') + '<label class="sr" for="cariWarga">Cari warga</label><input id="cariWarga" type="search" placeholder="Cari nama, NIK, atau alamat…" value="' + e(saringWarga.q) + '"></div>' +
      '<div class="chip-grup" role="group" aria-label="Saring status">' + ['semua', 'tetap', 'kontrak'].map(function (s) { return '<button class="chip" data-status="' + s + '" aria-pressed="' + (saringWarga.status === s) + '">' + (s === 'semua' ? 'Semua' : s === 'tetap' ? 'Tetap' : 'Kontrak') + '</button>'; }).join('') + '</div></div>' +
      '<div id="daftarWarga" class="panel-scroll-area"></div>';
  };
  function gambarWarga() {
    var q = saringWarga.q.toLowerCase();
    var hasil = D.kk.filter(function (k) {
      if (saringWarga.status !== 'semua' && k.status !== saringWarga.status) return false;
      if (!q) return true;
      return [k.kepala, k.noKK, k.alamat].concat(k.anggota.map(function (a) { return a.nama + ' ' + a.nik; })).join(' ').toLowerCase().indexOf(q) >= 0;
    }).sort(function (a, b) { return a.alamat.localeCompare(b.alamat, 'id', { numeric: true }); });
    $('#daftarWarga').innerHTML = hasil.length ? '<div class="kk-grid stagger">' + hasil.map(function (k) {
      var t = tunggakan(k).length;
      return '<button class="kartu kk-kartu" data-kk="' + k.id + '" aria-label="Detail KK ' + e(k.kepala) + '"><div class="atas-kk"><span class="avatar' + (k.status === 'kontrak' ? ' aksen' : '') + '">' + e(inisial(k.kepala)) + '</span><div class="utama-baris" style="min-width:0;flex:1"><b style="display:block">' + e(k.kepala) + '</b><small class="mono" style="color:var(--redup)">KK ' + e(k.noKK) + '</small></div></div>' +
        '<div class="meta"><span class="lencana ' + (k.status === 'kontrak' ? 'aksen' : '') + '">' + (k.status === 'kontrak' ? 'Kontrak' : 'Tetap') + '</span><span class="lencana netral">' + k.anggota.length + ' jiwa</span>' + (t ? '<span class="lencana bahaya">Nunggak ' + t + ' bln</span>' : '') + '</div><div class="meta">' + ik('lokasi').replace('<svg', '<svg width="14" height="14" style="fill:none;stroke:currentColor;stroke-width:2"') + e(k.alamat) + '</div></button>';
    }).join('') + '</div>' : kosong(q ? 'Tidak ada warga yang cocok dengan "' + e(saringWarga.q) + '".' : 'Belum ada data KK. Klik "Tambah KK" untuk mulai.', 'warga');
    stagger($('#daftarWarga'));
  }
  HAL.wargaPasca = function (arg) {
    gambarWarga();
    $('#cariWarga').addEventListener('input', function () { saringWarga.q = this.value; gambarWarga(); });
    $$('[data-status]').forEach(function (b) { b.addEventListener('click', function () { saringWarga.status = b.dataset.status; $$('[data-status]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); gambarWarga(); }); });
    $('#daftarWarga').addEventListener('click', function (ev) { var b = ev.target.closest('[data-kk]'); if (b) detailKK(b.dataset.kk); });
    $('[data-kk-baru]').addEventListener('click', function () { formKK(); });
    if (arg === 'baru') { history.replaceState(null, '', '#/panel/warga'); formKK(); }
  };
  function detailKK(id) {
    var k = cariKK(id), t = tunggakan(k);
    modal('<div class="modal-kepala"><div><h2 id="modalJudul">' + e(k.kepala) + '</h2><p style="margin:4px 0 0;color:var(--redup)"><span class="mono">KK ' + e(k.noKK) + '</span> · ' + e(k.alamat) + '</p></div><button class="ikon-btn" data-tutup aria-label="Tutup">' + ik('tutup') + '</button></div>' +
      '<div class="baris-aksi" style="margin-bottom:14px"><span class="lencana ' + (k.status === 'kontrak' ? 'aksen' : '') + '">' + (k.status === 'kontrak' ? 'Kontrak' : 'Tetap') + '</span><span class="lencana netral">' + k.anggota.length + ' jiwa</span>' + (t.length ? '<span class="lencana bahaya">Tunggakan ' + t.length + ' bln · ' + rp(t.length * D.pengaturan.iuran) + '</span>' : '<span class="lencana">Iuran lancar</span>') + '</div>' +
      '<div class="tabel-wadah"><table><thead><tr><th>Nama</th><th>Hubungan</th><th>NIK</th><th>L/P</th><th class="angka">Umur</th><th>Pekerjaan</th></tr></thead><tbody>' + k.anggota.map(function (a) { return '<tr><td><b>' + e(a.nama) + '</b></td><td>' + e(a.hubungan) + '</td><td class="mono">' + e(a.nik) + '</td><td>' + e(a.jk) + '</td><td class="angka">' + umur(a.tglLahir) + '</td><td>' + e(a.pekerjaan) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      '<div class="modal-kaki"><button class="btn btn-hapus kiri" data-hapus>Hapus KK</button>' + (k.wa ? '<a class="btn btn-wa" target="_blank" rel="noopener" href="' + (t.length ? linkPengingat(k) : waLink(k.wa, 'Halo ' + hormat(k.anggota[0]) + ', ')) + '">' + ik('wa') + (t.length ? 'Ingatkan iuran' : 'Chat') + '</a>' : '') + '<button class="btn" data-ubah>' + ik('sunting') + 'Ubah</button></div>', function (m) {
      $('[data-ubah]', m).addEventListener('click', function () { tutupModal(function () { formKK(k); }); });
      $('[data-hapus]', m).addEventListener('click', function () {
        konfirmasi('Hapus KK ' + k.kepala + '?', 'Data anggota dan riwayat iurannya ikut terhapus. Transaksi kas tetap tersimpan.', 'Hapus', function () {
          D.kk = D.kk.filter(function (x) { return x !== k; }); Object.keys(D.iuran).forEach(function (b) { delete D.iuran[b][k.id]; }); simpan(); render(); toast('KK ' + k.kepala + ' dihapus');
        });
      });
    });
  }
  var HUB = ['Kepala Keluarga', 'Istri', 'Suami', 'Anak', 'Menantu', 'Cucu', 'Orang Tua', 'Mertua', 'Famili Lain', 'Lainnya'];
  var AGAMA = ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu', 'Lainnya'];
  var KAWIN = ['Belum Kawin', 'Kawin', 'Cerai Hidup', 'Cerai Mati'];
  function opsi(arr, nilai) { return arr.map(function (x) { return '<option' + (x === nilai ? ' selected' : '') + '>' + e(x) + '</option>'; }).join(''); }
  function barisAnggota(a, i) {
    a = a || { jk: 'L', hubungan: i === 0 ? 'Kepala Keluarga' : 'Anak', agama: 'Islam', kawin: i === 0 ? 'Kawin' : 'Belum Kawin' };
    var p = 'a' + i + '-' + Math.random().toString(36).slice(2, 6);
    return '<div class="anggota-baris" data-anggota><div class="kepala-baris"><span>' + (i === 0 ? 'Kepala keluarga' : 'Anggota') + '</span>' + (i === 0 ? '' : '<button type="button" class="btn btn-hapus btn-kecil" data-hapus-anggota>Hapus</button>') + '</div><div class="form-grid">' +
      bid(p + 'n', 'Nama lengkap', '<input id="' + p + 'n" name="nama" required autocomplete="off" value="' + e(a.nama) + '">') +
      bid(p + 'k', 'NIK', '<input id="' + p + 'k" name="nik" inputmode="numeric" pattern="\\d{16}" maxlength="16" title="NIK 16 angka" value="' + e(a.nik) + '">') +
      bid(p + 'h', 'Hubungan', '<select id="' + p + 'h" name="hubungan">' + opsi(HUB, a.hubungan) + '</select>') +
      bid(p + 'j', 'Jenis kelamin', '<select id="' + p + 'j" name="jk"><option value="L"' + (a.jk === 'L' ? ' selected' : '') + '>Laki-laki</option><option value="P"' + (a.jk === 'P' ? ' selected' : '') + '>Perempuan</option></select>') +
      bid(p + 't', 'Tempat lahir', '<input id="' + p + 't" name="tempatLahir" value="' + e(a.tempatLahir) + '">') +
      bid(p + 'd', 'Tanggal lahir', '<input id="' + p + 'd" name="tglLahir" type="date" value="' + e(a.tglLahir) + '">') +
      bid(p + 'g', 'Agama', '<select id="' + p + 'g" name="agama">' + opsi(AGAMA, a.agama) + '</select>') +
      bid(p + 'w', 'Status kawin', '<select id="' + p + 'w" name="kawin">' + opsi(KAWIN, a.kawin) + '</select>') +
      bid(p + 'p', 'Pekerjaan', '<input id="' + p + 'p" name="pekerjaan" value="' + e(a.pekerjaan) + '">') + '</div></div>';
  }
  function bid(id, label, kontrol, bantuan) { return '<div class="bidang"><label for="' + id + '">' + label + '</label>' + kontrol + (bantuan ? '<small>' + bantuan + '</small>' : '') + '</div>'; }
  function formKK(k) {
    var baru = !k; k = k || { status: 'tetap', anggota: [] };
    var ang = k.anggota.length ? k.anggota : [null];
    modal('<form id="fKK" novalidate><div class="modal-kepala"><h2 id="modalJudul">' + (baru ? 'Tambah KK' : 'Ubah KK') + '</h2><button type="button" class="ikon-btn" data-tutup aria-label="Tutup">' + ik('tutup') + '</button></div>' +
      '<div class="form-grid">' + bid('fNoKK', 'No. KK', '<input id="fNoKK" name="noKK" inputmode="numeric" maxlength="16" value="' + e(k.noKK) + '">', '16 angka sesuai kartu keluarga') +
      bid('fAlamat', 'Alamat / blok', '<input id="fAlamat" name="alamat" required value="' + e(k.alamat) + '" placeholder="Blok A No. 1">') +
      bid('fStatus', 'Status tinggal', '<select id="fStatus" name="status"><option value="tetap"' + (k.status === 'tetap' ? ' selected' : '') + '>Tetap</option><option value="kontrak"' + (k.status === 'kontrak' ? ' selected' : '') + '>Kontrak / kos</option></select>') +
      bid('fWA', 'No. WhatsApp', '<input id="fWA" name="wa" inputmode="tel" value="' + e(k.wa) + '" placeholder="0812…">') + '</div>' +
      '<h3 style="font-size:15px;margin:6px 0 10px">Anggota keluarga</h3><div id="wadahAnggota">' + ang.map(barisAnggota).join('') + '</div>' +
      '<button type="button" class="btn btn-garis btn-kecil" id="tambahAnggota">' + ik('tambah') + 'Tambah anggota</button>' +
      '<p id="galatKK" role="alert" style="color:var(--bahaya);font-weight:600;margin:12px 0 0"></p>' +
      '<div class="modal-kaki"><button type="button" class="btn btn-garis" data-tutup>Batal</button><button class="btn" type="submit">' + ik('cek') + 'Simpan</button></div></form>', function (m) {
      var wadah = $('#wadahAnggota', m);
      $('#tambahAnggota', m).addEventListener('click', function () { wadah.insertAdjacentHTML('beforeend', barisAnggota(null, wadah.children.length)); pasangDropdown(wadah.lastElementChild); $('input', wadah.lastElementChild).focus(); });
      wadah.addEventListener('click', function (ev) { if (ev.target.closest('[data-hapus-anggota]')) ev.target.closest('[data-anggota]').remove(); });
      $('#fKK', m).addEventListener('submit', function (ev) {
        ev.preventDefault();
        var f = ev.target, galat = '';
        var anggota = $$('[data-anggota]', f).map(function (b) { var o = {}; $$('input,select', b).forEach(function (x) { o[x.name] = x.value.trim(); }); return o; }).filter(function (a) { return a.nama; });
        if (!f.alamat.value.trim()) galat = 'Alamat wajib diisi.';
        else if (!anggota.length) galat = 'Isi minimal nama kepala keluarga.';
        else if (f.noKK.value && !/^\d{16}$/.test(f.noKK.value)) galat = 'No. KK harus 16 angka.';
        else if (anggota.some(function (a) { return a.nik && !/^\d{16}$/.test(a.nik); })) galat = 'NIK harus 16 angka (atau kosongkan dulu).';
        $('#galatKK', f).textContent = galat;
        if (galat) { var p = $('#galatKK', f); p.classList.remove('cap'); void p.offsetWidth; p.classList.add('cap'); return; }
        var data = { noKK: f.noKK.value.trim(), alamat: f.alamat.value.trim(), status: f.status.value, wa: f.wa.value.trim(), anggota: anggota, kepala: anggota[0].nama };
        if (baru) { data.id = idBaru('kk'); data.dibuat = hariIni(); D.kk.push(data); } else Object.assign(k, data);
        simpan(); tutupModal(); render(); toast(baru ? 'KK ' + data.kepala + ' ditambahkan' : 'Perubahan disimpan');
      });
    });
  }

  // --- Iuran
  var iuranBulan = bulanKey(), iuranSaring = 'semua', iuranTab = 'bulan';
  HAL.iuran = function () {
    return kepalaHal('Iuran Warga', 'Rp' + Number(D.pengaturan.iuran).toLocaleString('id-ID') + ' per KK per bulan', '<div class="chip-grup" role="tablist" aria-label="Tampilan iuran"><button class="chip" role="tab" data-tab="bulan" aria-selected="' + (iuranTab === 'bulan') + '" aria-pressed="' + (iuranTab === 'bulan') + '">Per bulan</button><button class="chip" role="tab" data-tab="rekap" aria-selected="' + (iuranTab === 'rekap') + '" aria-pressed="' + (iuranTab === 'rekap') + '">Rekap</button></div>') + '<div id="isiIuran" class="panel-isi-kolom"></div>';
  };
  function gambarIuran() {
    var w = $('#isiIuran'); if (!w) return;
    if (iuranTab === 'rekap') return gambarRekap(w);
    var b = iuranBulan, lunas = D.kk.filter(function (k) { return sudahBayar(b, k.id); }), pers = D.kk.length ? Math.round(lunas.length / D.kk.length * 100) : 0;
    var daftar = D.kk.filter(function (k) { var l = sudahBayar(b, k.id); return iuranSaring === 'semua' || (iuranSaring === 'lunas' ? l : !l); }).sort(function (a, c) { return a.alamat.localeCompare(c.alamat, 'id', { numeric: true }); });
    w.innerHTML = '<div class="kartu" style="flex:none;margin-bottom:10px;padding:14px 18px"><div class="ringkas-iuran"><div class="cincin" style="--p:' + pers + '" data-label="' + pers + '%" role="img" aria-label="' + pers + ' persen lunas"></div><div style="flex:1;min-width:180px">' +
      '<div class="bulan-nav"><button class="btn btn-garis btn-ikon" data-geser="-1" aria-label="Bulan sebelumnya">' + ik('kiri') + '</button><b aria-live="polite">' + namaBulan(b) + '</b><button class="btn btn-garis btn-ikon" data-geser="1" aria-label="Bulan berikutnya"' + (b >= bulanKey() ? ' disabled' : '') + '>' + ik('kanan') + '</button></div>' +
      '<p style="margin:6px 0 0;color:var(--redup)">Terkumpul <b style="color:var(--teks)">' + rp(lunas.length * D.pengaturan.iuran) + '</b> dari ' + rp(D.kk.length * D.pengaturan.iuran) + ' · ' + lunas.length + '/' + D.kk.length + ' KK</p></div>' +
      '<div class="baris-aksi"><button class="btn btn-garis btn-kecil" id="salinRekapWA">' + ik('bagikan') + 'Salin daftar belum bayar</button></div></div></div>' +
      '<div class="alat" style="flex:none;margin-bottom:10px"><div class="chip-grup" role="group" aria-label="Saring status bayar">' + [['semua', 'Semua'], ['belum', 'Belum bayar'], ['lunas', 'Lunas']].map(function (s) { return '<button class="chip" data-saring="' + s[0] + '" aria-pressed="' + (iuranSaring === s[0]) + '">' + s[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="kartu panel-scroll-area" style="padding:10px 16px">' + (daftar.length ? '<ul class="daftar iuran-daftar-grid stagger">' + daftar.map(function (k) {
        var l = sudahBayar(b, k.id), t = tunggakan(k);
        return '<li><span class="avatar' + (l ? '' : ' aksen') + '">' + e(inisial(k.kepala)) + '</span><div class="utama-baris"><b>' + e(k.kepala) + '</b><small>' + e(k.alamat) + (l ? ' · ' + tglPanjang(D.iuran[b][k.id]) : t.length > 1 ? ' · <span class="keluar">nunggak ' + t.length + ' bln</span>' : '') + '</small></div>' +
          (!l && k.wa ? '<a class="btn btn-wa btn-kecil btn-ikon" target="_blank" rel="noopener" href="' + linkPengingat(k) + '" aria-label="Kirim pengingat WA ke ' + e(k.kepala) + '" title="Kirim pengingat WA">' + ik('wa') + '</a>' : '') +
          '<button class="btn btn-garis btn-kecil tombol-lunas" data-lunas="' + k.id + '" aria-pressed="' + l + '" aria-label="' + (l ? 'Batalkan lunas ' : 'Tandai lunas ') + e(k.kepala) + '">' + (l ? ik('cek') + 'Lunas' : 'Tandai lunas') + '</button></li>';
      }).join('') + '</ul>' : kosong(iuranSaring === 'belum' ? 'Semua KK sudah bayar bulan ini.' : 'Tidak ada data.', 'cek')) + '</div>';
    stagger(w);
  }
  function gambarRekap(w) {
    var bln = bulanTagihan().slice(-6);
    w.innerHTML = '<div class="alat" style="flex:none;margin-bottom:10px"><p style="margin:0;color:var(--redup);flex:1">Rekap ' + bln.length + ' bulan terakhir. ✓ = lunas.</p><button class="btn btn-garis btn-kecil" data-csv="iuran">' + ik('unduh') + 'Ekspor CSV</button></div>' +
      '<div class="tabel-wadah panel-scroll-area"><table><thead><tr><th>Kepala keluarga</th>' + bln.map(function (b) { return '<th class="angka">' + namaBulan(b, true) + '</th>'; }).join('') + '<th class="angka">Tunggakan</th></tr></thead><tbody>' +
      D.kk.map(function (k) { var t = tunggakan(k); return '<tr><td><b>' + e(k.kepala) + '</b><br><small style="color:var(--redup)">' + e(k.alamat) + '</small></td>' + bln.map(function (b) { var l = sudahBayar(b, k.id); return '<td class="' + (l ? 'sel-lunas' : 'sel-belum') + '"><span aria-hidden="true">' + (l ? '✓' : '–') + '</span><span class="sr">' + (l ? 'lunas' : 'belum') + '</span></td>'; }).join('') + '<td class="angka ' + (t.length ? 'keluar' : '') + '">' + (t.length ? rp(t.length * D.pengaturan.iuran) : '–') + '</td></tr>'; }).join('') +
      '</tbody><tfoot><tr><th>Terkumpul</th>' + bln.map(function (b) { return '<th class="angka">' + rpPendek(D.kk.filter(function (k) { return sudahBayar(b, k.id); }).length * D.pengaturan.iuran) + '</th>'; }).join('') + '<th></th></tr></tfoot></table></div>';
  }
  HAL.iuranPasca = function () {
    gambarIuran();
    $$('[data-tab]').forEach(function (t) { t.addEventListener('click', function () { iuranTab = t.dataset.tab; $$('[data-tab]').forEach(function (x) { x.setAttribute('aria-selected', x === t); x.setAttribute('aria-pressed', x === t); }); gambarIuran(); }); });
    $('#isiIuran').addEventListener('click', function (ev) {
      var g = ev.target.closest('[data-geser]'), s = ev.target.closest('[data-saring]'), l = ev.target.closest('[data-lunas]');
      if (g) { iuranBulan = geserBulan(iuranBulan, +g.dataset.geser); gambarIuran(); }
      if (s) { iuranSaring = s.dataset.saring; gambarIuran(); }
      if (ev.target.closest('#salinRekapWA')) salinBelumBayar();
      if (l) {
        var id = l.dataset.lunas, jadi = !sudahBayar(iuranBulan, id), k = cariKK(id);
        setLunas(iuranBulan, id, jadi); gambarIuran();
        var tb = $('[data-lunas="' + id + '"]'); if (tb) { tb.classList.add('cap'); tb.focus(); }
        toast(jadi ? k.kepala + ' lunas ' + namaBulan(iuranBulan) + ' · masuk kas' : 'Status lunas ' + k.kepala + ' dibatalkan');
      }
    });
  };
  function teksPengingat(k) {
    var t = tunggakan(k), kep = k.anggota[0] || { nama: k.kepala };
    return 'Assalamualaikum ' + hormat(kep) + ' 🙏\n\nIzin mengingatkan iuran warga *' + namaRT() + '*:\n' + t.map(function (b) { return '• ' + namaBulan(b) + ' — ' + rp(D.pengaturan.iuran); }).join('\n') +
      '\n\n*Total: ' + rp(t.length * D.pengaturan.iuran) + '*\n\nPembayaran: ' + D.pengaturan.caraBayar + '\n\nAbaikan pesan ini bila sudah membayar. Terima kasih atas partisipasinya.\n— Bendahara ' + namaRT();
  }
  function linkPengingat(k) { return waLink(k.wa, teksPengingat(k)); }
  function salinBelumBayar() {
    var b = iuranBulan, belum = D.kk.filter(function (k) { return !sudahBayar(b, k.id); });
    var teks = '*Iuran ' + namaRT() + ' — ' + namaBulan(b) + '*\nYang belum tercatat bayar (' + belum.length + ' KK):\n' + belum.map(function (k, i) { return (i + 1) + '. ' + k.kepala + ' (' + k.alamat + ')'; }).join('\n') + '\n\nIuran ' + rp(D.pengaturan.iuran) + '. ' + D.pengaturan.caraBayar + '\nTerima kasih 🙏';
    salin(teks, 'Daftar disalin. Tempel di grup WA warga.');
  }

  // --- Kas
  var kasSaring = 'semua';
  HAL.kas = function () {
    var b = bulanKey(), km = kasBulan(b);
    return kepalaHal('Keuangan Kas RT', 'Saldo dan arus kas lingkungan per hari ini', '<button class="btn btn-garis" data-csv="kas">' + ik('unduh') + 'CSV</button><button class="btn" data-kas-baru>' + ik('tambah') + 'Catat transaksi</button>') +
      '<div class="grid grid-4 panel-stat-row stagger" style="margin-bottom:12px"><div class="kartu stat p-hijau"><div class="label"><i>' + ik('dompet') + '</i>Saldo</div><div class="nilai" data-rp data-hitung="' + saldo() + '">0</div></div>' +
      '<div class="kartu stat p-hijau"><div class="label"><i>' + ik('unduh') + '</i>Masuk ' + BULAN[new Date().getMonth()] + '</div><div class="nilai masuk" data-rp data-hitung="' + km.masuk + '">0</div></div>' +
      '<div class="kartu stat p-kuning"><div class="label"><i class="aksen">' + ik('unggah') + '</i>Keluar ' + BULAN[new Date().getMonth()] + '</div><div class="nilai keluar" data-rp data-hitung="' + km.keluar + '">0</div></div></div>' +
      '<div class="kas-split">' +
      '<section class="kartu kartu-isi-penuh"><h2>Arus kas 6 bulan</h2><div class="panel-scroll-area">' + grafikKas(6) + '</div></section>' +
      '<section class="kartu kartu-isi-penuh"><h2>Riwayat transaksi <div class="chip-grup" role="group" aria-label="Saring jenis">' + [['semua', 'Semua'], ['masuk', 'Masuk'], ['keluar', 'Keluar']].map(function (s) { return '<button class="chip chip-kecil" data-kas-saring="' + s[0] + '" aria-pressed="' + (kasSaring === s[0]) + '">' + s[1] + '</button>'; }).join('') + '</div></h2><div id="daftarKas" class="panel-scroll-area"></div></section></div>';
  };
  function gambarKas() {
    var d = D.kas.filter(function (x) { return kasSaring === 'semua' || x.jenis === kasSaring; }).sort(function (a, b) { return b.tgl.localeCompare(a.tgl); }).slice(0, 80);
    $('#daftarKas').innerHTML = d.length ? '<div class="tabel-wadah"><table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="angka">Jumlah</th><th><span class="sr">Aksi</span></th></tr></thead><tbody>' + d.map(function (x) {
      return '<tr><td>' + tglPanjang(x.tgl) + '</td><td style="white-space:normal;min-width:150px">' + e(x.ket) + '</td><td><span class="lencana ' + (x.jenis === 'masuk' ? '' : 'aksen') + '">' + e(x.kategori) + '</span></td><td class="angka ' + x.jenis + '"><b>' + (x.jenis === 'masuk' ? '+' : '−') + rp(x.jumlah) + '</b></td><td>' + (x.ref ? '<small style="color:var(--redup)">otomatis</small>' : '<button class="btn btn-garis btn-kecil btn-ikon" data-ubah-kas="' + x.id + '" aria-label="Ubah transaksi ' + e(x.ket) + '">' + ik('sunting') + '</button>') + '</td></tr>';
    }).join('') + '</tbody></table></div>' : kosong('Belum ada transaksi.', 'kas');
  }
  HAL.kasPasca = function (arg) {
    gambarKas();
    $$('[data-kas-saring]').forEach(function (b) { b.addEventListener('click', function () { kasSaring = b.dataset.kasSaring; $$('[data-kas-saring]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); gambarKas(); }); });
    $('[data-kas-baru]').addEventListener('click', function () { formKas(); });
    $('#daftarKas').addEventListener('click', function (ev) { var b = ev.target.closest('[data-ubah-kas]'); if (b) formKas(D.kas.filter(function (x) { return x.id === b.dataset.ubahKas; })[0]); });
    if (arg === 'baru') { history.replaceState(null, '', '#/panel/kas'); formKas(); }
  };
  var KATEGORI = { masuk: ['Iuran', 'Donasi', 'Sewa fasilitas', 'Saldo awal', 'Lainnya'], keluar: ['Kebersihan', 'Keamanan', 'Listrik', 'Perbaikan', 'Sosial', 'Kegiatan', 'Administrasi', 'Lainnya'] };
  function formKas(x) {
    var baru = !x; x = x || { jenis: 'keluar', tgl: hariIni(), kategori: 'Kebersihan' };
    modal('<form id="fKas"><div class="modal-kepala"><h2 id="modalJudul">' + (baru ? 'Catat transaksi' : 'Ubah transaksi') + '</h2><button type="button" class="ikon-btn" data-tutup aria-label="Tutup">' + ik('tutup') + '</button></div>' +
      '<div class="chip-grup" role="radiogroup" aria-label="Jenis transaksi" style="margin-bottom:14px">' + ['masuk', 'keluar'].map(function (j) { return '<button type="button" class="chip" data-jenis="' + j + '" role="radio" aria-checked="' + (x.jenis === j) + '" aria-pressed="' + (x.jenis === j) + '">' + (j === 'masuk' ? 'Pemasukan' : 'Pengeluaran') + '</button>'; }).join('') + '</div>' +
      '<div class="form-grid">' + bid('kJml', 'Jumlah (Rp)', '<input id="kJml" name="jumlah" inputmode="numeric" required value="' + (x.jumlah ? Number(x.jumlah).toLocaleString('id-ID') : '') + '" placeholder="50.000">') +
      bid('kTgl', 'Tanggal', '<input id="kTgl" name="tgl" type="date" required value="' + e(x.tgl) + '">') +
      bid('kKat', 'Kategori', '<select id="kKat" name="kategori"></select>') + '</div>' +
      bid('kKet', 'Keterangan', '<input id="kKet" name="ket" required value="' + e(x.ket) + '" placeholder="mis. Honor petugas sampah">') +
      '<p id="galatKas" role="alert" style="color:var(--bahaya);font-weight:600;margin:0"></p>' +
      '<div class="modal-kaki">' + (baru ? '' : '<button type="button" class="btn btn-hapus kiri" data-hapus>Hapus</button>') + '<button type="button" class="btn btn-garis" data-tutup>Batal</button><button class="btn" type="submit">' + ik('cek') + 'Simpan</button></div></form>', function (m) {
      var jenis = x.jenis, sel = $('#kKat', m);
      function isiKat() { sel.innerHTML = opsi(KATEGORI[jenis], x.kategori); segarkanDropdown(sel); }
      isiKat();
      $$('[data-jenis]', m).forEach(function (b) { b.addEventListener('click', function () { jenis = b.dataset.jenis; $$('[data-jenis]', m).forEach(function (y) { y.setAttribute('aria-checked', y === b); y.setAttribute('aria-pressed', y === b); }); isiKat(); }); });
      var jml = $('#kJml', m);
      jml.addEventListener('input', function () { var v = this.value.replace(/\D/g, ''); this.value = v ? Number(v).toLocaleString('id-ID') : ''; });
      if (!baru) $('[data-hapus]', m).addEventListener('click', function () { D.kas = D.kas.filter(function (y) { return y !== x; }); simpan(); tutupModal(); render(); toast('Transaksi dihapus'); });
      $('#fKas', m).addEventListener('submit', function (ev) {
        ev.preventDefault(); var f = ev.target, n = Number(f.jumlah.value.replace(/\D/g, ''));
        if (!n) { $('#galatKas', m).textContent = 'Jumlah harus lebih dari 0.'; jml.focus(); return; }
        if (!f.ket.value.trim()) { $('#galatKas', m).textContent = 'Keterangan wajib diisi.'; f.ket.focus(); return; }
        var data = { jenis: jenis, jumlah: n, tgl: f.tgl.value || hariIni(), kategori: f.kategori.value, ket: f.ket.value.trim() };
        if (baru) { data.id = idBaru('ks'); D.kas.push(data); } else Object.assign(x, data);
        simpan(); tutupModal(); render(); toast((jenis === 'masuk' ? 'Pemasukan ' : 'Pengeluaran ') + rp(n) + ' dicatat');
      });
    });
  }

  // --- Info (pengumuman & agenda)
  HAL.info = function () {
    var peng = pengumumanUrut(), ag = D.info.filter(function (i) { return i.jenis === 'agenda'; }).sort(function (a, b) { var h = hariIni(), ka = a.tgl + (a.jam || ''), kb = b.tgl + (b.jam || ''), la = a.tgl < h, lb = b.tgl < h; return la !== lb ? (la ? 1 : -1) : la ? kb.localeCompare(ka) : ka.localeCompare(kb); });
    return kepalaHal('Informasi & Agenda', 'Pengumuman dan jadwal kegiatan yang tampil di halaman warga', '<a class="btn btn-garis" href="#/" target="_blank" rel="noopener">Lihat halaman publik</a><button class="btn" data-info-baru>' + ik('tambah') + 'Buat baru</button>') +
      '<div class="info-panel-split"><section class="kolom-panel"><h2>Pengumuman <span class="lencana netral">' + peng.length + '</span></h2><div class="tumpuk panel-scroll-area stagger">' + (peng.length ? peng.map(function (i) { return kartuInfo(i, true); }).join('') : kosong('Belum ada pengumuman.', 'info')) + '</div></section>' +
      '<section class="kolom-panel"><h2>Agenda <span class="lencana aksen">' + ag.length + '</span></h2><div class="tumpuk panel-scroll-area stagger">' + (ag.length ? ag.map(function (i) { return kartuInfo(i, true); }).join('') : kosong('Belum ada agenda.', 'kalender')) + '</div></section></div>';
  };
  HAL.infoPasca = function (arg) {
    pasangBagikan();
    $('[data-info-baru]').addEventListener('click', function () { formInfo(); });
    $('#isi').addEventListener('click', infoKlik);
    if (arg === 'baru') { history.replaceState(null, '', '#/panel/info'); formInfo(); }
  };
  function infoKlik(ev) {
    var u = ev.target.closest('[data-ubah-info]'), h = ev.target.closest('[data-hapus-info]');
    if (u) formInfo(D.info.filter(function (i) { return i.id === u.dataset.ubahInfo; })[0]);
    if (h) { var i = D.info.filter(function (x) { return x.id === h.dataset.hapusInfo; })[0]; konfirmasi('Hapus "' + i.judul + '"?', 'Informasi ini akan hilang dari halaman publik.', 'Hapus', function () { D.info = D.info.filter(function (x) { return x !== i; }); simpan(); render(); toast('Dihapus'); }); }
  }
  function teksBagikan(i) {
    return '📢 *' + i.judul + '*\n' + namaRT() + ' · Kel. ' + D.pengaturan.kelurahan + '\n\n' + i.isi + '\n\n🗓️ ' + tglHari(i.tgl) + (i.jam ? '\n⏰ ' + i.jam + ' WIB' : '') + (i.tempat ? '\n📍 ' + i.tempat : '') + '\n\nTerima kasih. — Pengurus ' + namaRT();
  }
  function pasangBagikan() {
    $$('[data-bagikan]').forEach(function (b) { b.addEventListener('click', function () { var i = D.info.filter(function (x) { return x.id === b.dataset.bagikan; })[0]; window.open('https://wa.me/?text=' + encodeURIComponent(teksBagikan(i)), '_blank', 'noopener'); }); });
  }
  function formInfo(i) {
    var baru = !i; i = i || { jenis: 'pengumuman', tgl: hariIni() };
    modal('<form id="fInfo"><div class="modal-kepala"><h2 id="modalJudul">' + (baru ? 'Buat pengumuman / agenda' : 'Ubah informasi') + '</h2><button type="button" class="ikon-btn" data-tutup aria-label="Tutup">' + ik('tutup') + '</button></div>' +
      '<div class="form-grid">' + bid('iJenis', 'Jenis', '<select id="iJenis" name="jenis"><option value="pengumuman"' + (i.jenis === 'pengumuman' ? ' selected' : '') + '>Pengumuman</option><option value="agenda"' + (i.jenis === 'agenda' ? ' selected' : '') + '>Agenda / kegiatan</option></select>') +
      bid('iTgl', 'Tanggal', '<input id="iTgl" type="date" name="tgl" required value="' + e(i.tgl) + '">') + '</div>' +
      bid('iJudul', 'Judul', '<input id="iJudul" name="judul" required maxlength="90" value="' + e(i.judul) + '">') +
      bid('iIsi', 'Isi', '<textarea id="iIsi" name="isi" required>' + e(i.isi) + '</textarea>') +
      '<div class="form-grid">' + bid('iJam', 'Jam (opsional)', '<input id="iJam" type="time" name="jam" value="' + e(i.jam) + '">') + bid('iTempat', 'Tempat (opsional)', '<input id="iTempat" name="tempat" value="' + e(i.tempat) + '">') + '</div>' +
      '<label style="display:flex;gap:10px;align-items:center;font-weight:600"><input type="checkbox" name="sematkan" style="width:20px;min-height:20px"' + (i.sematkan ? ' checked' : '') + '> Sematkan di paling atas</label>' +
      '<div class="modal-kaki"><button type="button" class="btn btn-garis" data-tutup>Batal</button><button class="btn" type="submit">' + ik('cek') + 'Simpan</button></div></form>', function (m) {
      $('#fInfo', m).addEventListener('submit', function (ev) {
        ev.preventDefault(); var f = ev.target;
        if (!f.judul.value.trim() || !f.isi.value.trim()) { (f.judul.value.trim() ? f.isi : f.judul).focus(); toast('Judul dan isi wajib diisi', 'bahaya'); return; }
        var data = { jenis: f.jenis.value, tgl: f.tgl.value || hariIni(), judul: f.judul.value.trim(), isi: f.isi.value.trim(), jam: f.jam.value, tempat: f.tempat.value.trim(), sematkan: f.sematkan.checked };
        if (baru) { data.id = idBaru('in'); D.info.push(data); } else Object.assign(i, data);
        simpan(); tutupModal(); render(); toast('Tersimpan & tampil di halaman publik');
      });
    });
  }

  // --- Surat pengantar
  var KEPERLUAN = ['Pembuatan / perpanjangan KTP', 'Pembuatan / perubahan KK', 'Pengurusan SKCK', 'Surat keterangan domisili', 'Surat keterangan tidak mampu (SKTM)', 'Pengantar nikah', 'Pindah domisili', 'Pengurusan akta kelahiran', 'Lainnya'];
  function semuaOrang() { var o = []; D.kk.forEach(function (k) { k.anggota.forEach(function (a, j) { o.push({ kk: k, a: a, kunci: k.id + ':' + j }); }); }); return o; }
  HAL.surat = function () {
    var org = semuaOrang();
    return kepalaHal('Surat Pengantar', 'Nomor otomatis · siap cetak A4 dengan kop RT') +
      '<div class="surat-panel-split"><form class="kartu form-surat-kompak" id="fSurat"><h2>Buat surat</h2>' +
      '<div class="form-grid">' +
      bid('sWarga', 'Pilih warga (otomatis)', '<select id="sWarga"><option value="">— ketik/isi manual —</option>' + org.map(function (o) { return '<option value="' + o.kunci + '">' + e(o.a.nama) + ' · ' + e(o.kk.alamat) + '</option>'; }).join('') + '</select>') +
      bid('sPerlu', 'Keperluan', '<select id="sPerlu" name="keperluan">' + opsi(KEPERLUAN) + '</select>') + '</div>' +
      '<div class="form-grid-3">' + bid('sNama', 'Nama', '<input id="sNama" name="nama" required>') + bid('sNik', 'NIK', '<input id="sNik" name="nik" inputmode="numeric" maxlength="16">') + bid('sKerja', 'Pekerjaan', '<input id="sKerja" name="pekerjaan">') +
      bid('sTempat', 'Tempat lahir', '<input id="sTempat" name="tempatLahir">') + bid('sTgl', 'Tanggal lahir', '<input id="sTgl" type="date" name="tglLahir">') +
      bid('sJk', 'Jenis kelamin', '<select id="sJk" name="jk"><option value="L">Laki-laki</option><option value="P">Perempuan</option></select>') +
      bid('sAgama', 'Agama', '<select id="sAgama" name="agama">' + opsi(AGAMA, 'Islam') + '</select>') +
      bid('sKawin', 'Status kawin', '<select id="sKawin" name="kawin">' + opsi(KAWIN, 'Kawin') + '</select>') +
      bid('sAlamat', 'Alamat', '<input id="sAlamat" name="alamat">') + '</div>' +
      bid('sKet', 'Keterangan tambahan', '<input id="sKet" name="ket" placeholder="mis. Untuk melamar pekerjaan">') +
      '<div class="surat-kaki"><p style="color:var(--redup);font-size:13px;margin:0">Nomor berikutnya: <b class="mono" style="color:var(--teks)">' + nomorBerikut() + '</b></p>' +
      '<button class="btn" type="submit">' + ik('surat') + 'Buat & pratinjau surat</button></div></form>' +
      '<section class="kartu kartu-isi-penuh"><h2>Riwayat surat <span class="lencana netral">' + D.surat.length + '</span></h2><div class="panel-scroll-area">' + (D.surat.length ? '<ul class="daftar stagger">' + D.surat.slice().reverse().map(function (s) { return '<li><span class="avatar">' + ik('surat').replace('<svg', '<svg width="20" height="20" style="fill:none;stroke:currentColor;stroke-width:1.9"') + '</span><div class="utama-baris"><b>' + e(s.nama) + '</b><small><span class="mono">' + e(s.no) + '</span> · ' + e(s.keperluan) + '</small></div><button class="btn btn-garis btn-kecil" data-cetak-ulang="' + s.id + '">' + ik('cetak') + 'Buka</button></li>'; }).join('') + '</ul>' : kosong('Belum ada surat dibuat.', 'surat')) + '</div></section></div>';
  };
  function nomorBerikut() { var th = new Date().getFullYear(), u = D.nomorSurat.tahun === th ? D.nomorSurat.urut + 1 : 1; return String(u).padStart(3, '0') + '/RT' + D.pengaturan.rt + '/RW' + D.pengaturan.rw + '/' + ROMAWI[new Date().getMonth()] + '/' + th; }
  HAL.suratPasca = function () {
    var f = $('#fSurat'), org = semuaOrang();
    $('#sWarga').addEventListener('change', function () {
      var o = org.filter(function (x) { return x.kunci === this.value; }, this)[0]; if (!o) return;
      ['nama', 'nik', 'tempatLahir', 'tglLahir', 'jk', 'agama', 'kawin', 'pekerjaan'].forEach(function (k) { if (f[k]) f[k].value = o.a[k] || ''; });
      f.alamat.value = o.kk.alamat + ', ' + namaRT() + ', Kel. ' + D.pengaturan.kelurahan + ', Kec. ' + D.pengaturan.kecamatan + ', ' + D.pengaturan.kota;
      segarkanDropdown(f);
      $$('input,select', f).forEach(function (x) { var target = x.classList.contains('dd-asli') ? x.closest('.dd').querySelector('.dd-btn') : x; if (x.value && x.id !== 'sWarga' && target) { target.classList.remove('cap'); void target.offsetWidth; target.classList.add('cap'); } });
    });
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!f.nama.value.trim()) { f.nama.focus(); toast('Nama wajib diisi', 'bahaya'); return; }
      var th = new Date().getFullYear();
      if (D.nomorSurat.tahun !== th) D.nomorSurat = { tahun: th, urut: 0 };
      var s = { id: idBaru('sr'), no: nomorBerikut(), tgl: hariIni() };
      ['nama', 'nik', 'tempatLahir', 'tglLahir', 'jk', 'agama', 'kawin', 'pekerjaan', 'alamat', 'keperluan', 'ket'].forEach(function (k) { s[k] = f[k].value.trim(); });
      D.nomorSurat.urut++; D.surat.push(s); simpan(); render(); pratinjauSurat(s); toast('Surat ' + s.no + ' dibuat');
    });
    $('#isi').addEventListener('click', function (ev) { var b = ev.target.closest('[data-cetak-ulang]'); if (b) pratinjauSurat(D.surat.filter(function (s) { return s.id === b.dataset.cetakUlang; })[0]); });
  };
  function htmlSurat(s) {
    var p = D.pengaturan, ketua = D.pengurus.filter(function (x) { return /ketua/i.test(x.jabatan); })[0] || { nama: '……………………' };
    var baris = [['Nama', s.nama], ['NIK', s.nik], ['Tempat/Tgl. Lahir', (s.tempatLahir || '-') + ', ' + tglPanjang(s.tglLahir)], ['Jenis Kelamin', s.jk === 'P' ? 'Perempuan' : 'Laki-laki'], ['Agama', s.agama], ['Status Perkawinan', s.kawin], ['Pekerjaan', s.pekerjaan], ['Alamat', s.alamat]];
    return '<div class="surat"><div class="kop">' + (G.logo ? '<img class="kop-logo" src="' + e(G.logo) + '" alt="" onerror="this.nextElementSibling.hidden=false;this.remove()">' : '') + '<svg viewBox="0 0 64 64" aria-hidden="true"' + (G.logo ? ' hidden' : '') + '><circle cx="32" cy="32" r="30" fill="none" stroke="#000" stroke-width="2"/><path d="M14 32 32 17l18 15v17H14z" fill="#000"/><rect x="28" y="37" width="8" height="12" fill="#fff"/></svg><div class="kop-teks"><div class="k1">PENGURUS RUKUN TETANGGA ' + e(p.rt) + ' / RUKUN WARGA ' + e(p.rw) + '</div><div class="k2">' + e(namaUsaha()) + '</div><div class="k3">Kecamatan ' + e(p.kecamatan) + ' · ' + e(p.kota) + (p.provinsi ? ' · ' + e(p.provinsi) : '') + '<br>Sekretariat: ' + e(p.alamat) + '</div></div><div style="width:70px"></div></div>' +
      '<h3>SURAT PENGANTAR</h3><div class="nomor">Nomor: ' + e(s.no) + '</div>' +
      '<p>Yang bertanda tangan di bawah ini, Ketua Rukun Tetangga ' + e(p.rt) + ' Rukun Warga ' + e(p.rw) + ' Kelurahan ' + e(p.kelurahan) + ', Kecamatan ' + e(p.kecamatan) + ', ' + e(p.kota) + ', dengan ini menerangkan bahwa:</p>' +
      '<table>' + baris.map(function (b) { return '<tr><td style="width:150px">' + b[0] + '</td><td>:</td><td>' + e(b[1] || '-') + '</td></tr>'; }).join('') + '</table>' +
      '<p>Orang tersebut benar adalah warga kami yang berdomisili di wilayah RT ' + e(p.rt) + ' / RW ' + e(p.rw) + ' dan berkelakuan baik. Surat pengantar ini diberikan untuk keperluan:</p><p style="text-align:center;font-weight:bold">' + e(s.keperluan) + '</p>' + (s.ket ? '<p>Keterangan: ' + e(s.ket) + '</p>' : '') +
      '<p>Demikian surat pengantar ini dibuat untuk dapat dipergunakan sebagaimana mestinya.</p>' +
      '<div class="ttd"><div><br>Mengetahui,<br>Ketua RW ' + e(p.rw) + '<div class="ruang"></div><b>(………………………………)</b></div><div>' + e(p.kota.replace(/^Kota |^Kabupaten /, '')) + ', ' + tglPanjang(s.tgl) + '<br>Ketua RT ' + e(p.rt) + '<div class="ruang"></div><b><u>' + e(ketua.nama) + '</u></b></div></div></div>';
  }
  function pratinjauSurat(s) {
    modal('<div class="modal-kepala"><div><h2 id="modalJudul">Surat pengantar</h2><p class="mono" style="margin:4px 0 0;color:var(--redup)">' + e(s.no) + '</p></div><button class="ikon-btn" data-tutup aria-label="Tutup">' + ik('tutup') + '</button></div><div class="pratinjau-surat">' + htmlSurat(s) + '</div>' +
      '<div class="modal-kaki"><button class="btn btn-garis" data-tutup>Tutup</button><button class="btn" data-cetak>' + ik('cetak') + 'Cetak / simpan PDF</button></div>', function (m) {
      $('[data-cetak]', m).addEventListener('click', function () { $('#cetak').innerHTML = htmlSurat(s); window.print(); });
    });
  }

  // --- Pengaturan
  HAL.pengaturan = function () {
    var p = D.pengaturan;
    return kepalaHal('Pengaturan', 'Identitas wilayah RT/RW dan daftar pengurus') +
      '<div class="atur-panel-split">' +
      '<form class="kartu form-atur-identitas" id="fIdentitas"><h2>Identitas Wilayah RT / RW</h2><div class="form-grid-3">' +
      bid('pRt', 'Nomor RT', '<input id="pRt" name="rt" value="' + e(p.rt) + '" maxlength="3">') + bid('pRw', 'Nomor RW', '<input id="pRw" name="rw" value="' + e(p.rw) + '" maxlength="3">') +
      bid('pKel', 'Kelurahan / desa', '<input id="pKel" name="kelurahan" value="' + e(p.kelurahan) + '">') + bid('pKec', 'Kecamatan', '<input id="pKec" name="kecamatan" value="' + e(p.kecamatan) + '">') +
      bid('pKota', 'Kota / kabupaten', '<input id="pKota" name="kota" value="' + e(p.kota) + '">') + bid('pProv', 'Provinsi', '<input id="pProv" name="provinsi" value="' + e(p.provinsi) + '">') + '</div>' +
      '<div class="form-grid">' + bid('pIuran', 'Iuran per bulan (Rp)', '<input id="pIuran" name="iuran" inputmode="numeric" value="' + e(p.iuran) + '">') + bid('pMulai', 'Iuran dihitung sejak', '<input id="pMulai" name="iuranMulai" type="month" value="' + e(p.iuranMulai) + '">') + '</div>' +
      bid('pAlamat', 'Alamat sekretariat', '<input id="pAlamat" name="alamat" value="' + e(p.alamat) + '">') +
      bid('pBayar', 'Cara bayar (muncul di pesan pengingat & ringkasan kas)', '<input id="pBayar" name="caraBayar" value="' + e(p.caraBayar) + '">') +
      '<div class="atur-kaki"><button class="btn" type="submit">' + ik('cek') + 'Simpan identitas</button></div></form>' +
      '<section class="kartu kartu-isi-penuh"><h2>Daftar Pengurus RT <button type="button" class="btn btn-garis btn-kecil" id="tambahPengurus">' + ik('tambah') + 'Tambah</button></h2><div id="daftarPengurus" class="panel-scroll-area pengurus-atur-list"></div><div class="atur-kaki"><button type="button" class="btn" id="simpanPengurus">' + ik('cek') + 'Simpan pengurus</button></div></section></div>';
  };
  function hex(c) { if (/^#[0-9a-f]{6}$/i.test(c)) return c; var x = document.createElement('canvas').getContext('2d'); x.fillStyle = c; return x.fillStyle; }
  function gambarPengurus() {
    $('#daftarPengurus').innerHTML = D.pengurus.map(function (p, i) {
      return '<div class="anggota-baris" data-pengurus><div class="kepala-baris"><span>' + e(p.jabatan || 'Pengurus') + '</span><button type="button" class="btn btn-hapus btn-kecil" data-hapus-pengurus="' + i + '">Hapus</button></div>' +
        bid('pn' + i, 'Nama lengkap', '<input id="pn' + i + '" name="nama" value="' + e(p.nama) + '">') +
        '<div class="form-grid">' + bid('pj' + i, 'Jabatan', '<input id="pj' + i + '" name="jabatan" value="' + e(p.jabatan) + '">') + bid('pw' + i, 'WhatsApp', '<input id="pw' + i + '" name="wa" inputmode="tel" value="' + e(p.wa) + '">') + '</div></div>';
    }).join('') || kosong('Belum ada pengurus.', 'warga');
  }
  function bacaPengurus() { return $$('[data-pengurus]').map(function (b) { return { jabatan: $('[name=jabatan]', b).value.trim(), nama: $('[name=nama]', b).value.trim(), wa: waNomor($('[name=wa]', b).value) }; }); }
  HAL.pengaturanPasca = function () {
    gambarPengurus();
    $('#fIdentitas').addEventListener('submit', function (ev) {
      ev.preventDefault(); var f = ev.target;
      ['rt', 'rw', 'kelurahan', 'kecamatan', 'kota', 'provinsi', 'alamat', 'iuranMulai', 'caraBayar'].forEach(function (k) { D.pengaturan[k] = f[k].value.trim(); });
      D.pengaturan.iuran = Number(String(f.iuran.value).replace(/\D/g, '')) || 0;
      simpan(); toast('Identitas RT disimpan'); render();
    });
    $('#tambahPengurus').addEventListener('click', function () { D.pengurus = bacaPengurus(); D.pengurus.push({ jabatan: '', nama: '', wa: '' }); gambarPengurus(); $('#daftarPengurus [data-pengurus]:last-child input').focus(); });
    $('#daftarPengurus').addEventListener('click', function (ev) { var b = ev.target.closest('[data-hapus-pengurus]'); if (b) { D.pengurus = bacaPengurus(); D.pengurus.splice(+b.dataset.hapusPengurus, 1); gambarPengurus(); } });
    $('#simpanPengurus').addEventListener('click', function () { D.pengurus = bacaPengurus().filter(function (p) { return p.nama; }); simpan(); gambarPengurus(); toast('Pengurus disimpan'); });
  };

  /* ========== 7. Modal, konfirmasi, toast, PIN ========== */
  var modalEl = $('#modal'), fokusSebelum = null;
  function modal(html, pasang) {
    var buka = function () {
      fokusSebelum = document.activeElement;
      $('#modalIsi').innerHTML = html;
      modalEl.classList.remove('tutup');
      if (!modalEl.open) modalEl.showModal();
      $$('[data-tutup]', modalEl).forEach(function (b) { b.addEventListener('click', function () { tutupModal(); }); });
      if (pasang) pasang(modalEl);
      pasangDropdown(modalEl);
      tandaiBagian(modalEl);
      var f = $('input:not([type=hidden]):not(.sr),.dd-btn,textarea', modalEl) || $('.btn,[data-tutup]', modalEl); if (f) f.focus();
    };
    if (modalEl.open) tutupModal(buka); else buka();
  }
  function tutupModal(lalu) {
    if (!modalEl.open) { if (lalu) lalu(); return; }
    var selesai = function () { modalEl.classList.remove('tutup'); modalEl.close(); if (fokusSebelum && document.contains(fokusSebelum) && !lalu) fokusSebelum.focus(); if (lalu) lalu(); };
    if (RM.matches) return selesai();
    modalEl.classList.add('tutup'); setTimeout(selesai, 200);
  }
  modalEl.addEventListener('cancel', function (ev) { ev.preventDefault(); tutupModal(); });
  modalEl.addEventListener('click', function (ev) { if (ev.target === modalEl) tutupModal(); });
  function konfirmasi(judul, isi, tombol, ok, bukanBahaya) {
    modal('<div class="modal-kepala"><h2 id="modalJudul">' + e(judul) + '</h2></div><p style="margin:0;color:var(--redup)">' + e(isi) + '</p><div class="modal-kaki"><button class="btn btn-garis" data-tutup>Batal</button><button class="btn ' + (bukanBahaya ? '' : 'btn-hapus') + '" data-ya>' + e(tombol) + '</button></div>', function (m) {
      $('[data-ya]', m).addEventListener('click', function () { tutupModal(ok); });
    });
  }
  function toast(teks, jenis) {
    var t = document.createElement('div'); t.className = 'toast';
    t.innerHTML = ik(jenis === 'bahaya' ? 'tutup' : 'cek') + '<span>' + e(teks) + '</span>';
    if (jenis === 'bahaya') t.style.background = 'var(--bahaya)';
    $('#toast').appendChild(t);
    setTimeout(function () { t.classList.add('pergi'); setTimeout(function () { t.remove(); }, RM.matches ? 0 : 260); }, 2800);
  }
  function salin(teks, pesan) {
    var jadi = function () { toast(pesan); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(teks).then(jadi, cadangan); else cadangan();
    function cadangan() { var a = document.createElement('textarea'); a.value = teks; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); jadi(); } catch (x) { toast('Gagal menyalin', 'bahaya'); } a.remove(); }
  }
  function bukaPin(tujuan) {
    var isian = '';
    modal('<div style="text-align:center"><span class="avatar" style="margin:0 auto 12px;width:56px;height:56px">' + ik('kunci').replace('<svg', '<svg width="26" height="26" style="fill:none;stroke:currentColor;stroke-width:2"') + '</span><h2 id="modalJudul" style="font-size:20px">Masuk panel pengurus</h2><p style="color:var(--redup);margin:6px 0 0">Masukkan PIN. Contoh: <b>1234</b></p>' +
      '<div class="pin-titik" id="pinTitik" aria-hidden="true"><span></span><span></span><span></span><span></span></div><label class="sr" for="pinInput">PIN</label><input id="pinInput" class="sr" type="password" inputmode="numeric" autocomplete="off" maxlength="6">' +
      '<div class="papan-pin">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 'hapus', 0, 'tutup'].map(function (n) { return n === 'hapus' ? '<button class="btn btn-garis" data-hapus-pin aria-label="Hapus angka">⌫</button>' : n === 'tutup' ? '<button class="btn btn-garis" data-tutup aria-label="Batal">' + ik('tutup') + '</button>' : '<button class="btn btn-garis" data-angka="' + n + '">' + n + '</button>'; }).join('') + '</div></div>', function (m) {
      var inp = $('#pinInput', m), titik = $('#pinTitik', m), panjang = String(D.pengaturan.pin).length;
      titik.innerHTML = new Array(panjang + 1).join('<span></span>');
      function gambar() { $$('span', titik).forEach(function (s, i) { s.classList.toggle('isi', i < isian.length); }); }
      function cek() {
        gambar();
        if (isian.length < panjang) return;
        if (isian === String(D.pengaturan.pin)) { terbuka = true; sessionStorage.setItem('website-rt-buka', '1'); tutupModal(function () { location.hash = '#/panel/' + (tujuan && tujuan !== 'publik' ? tujuan : 'ringkas'); toast('Selamat datang, pengurus'); }); }
        else { titik.classList.remove('salah'); void titik.offsetWidth; titik.classList.add('salah'); isian = ''; inp.value = ''; setTimeout(gambar, 350); if (navigator.vibrate) navigator.vibrate(120); }
      }
      m.addEventListener('click', function (ev) { var a = ev.target.closest('[data-angka]'); if (a) { isian += a.dataset.angka; cek(); } if (ev.target.closest('[data-hapus-pin]')) { isian = isian.slice(0, -1); gambar(); } });
      inp.addEventListener('input', function () { isian = inp.value.replace(/\D/g, '').slice(0, panjang); inp.value = isian; cek(); });
      setTimeout(function () { inp.focus(); }, 30);
      m.addEventListener('keydown', function (ev) { if (/^\d$/.test(ev.key) && document.activeElement !== inp) { isian += ev.key; cek(); } });
    });
  }

  /* ========== 7b. Custom Dropdown Non-Native (.dd) ========== */
  var chevSVG = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m6 8 4 4 4-4"/></svg>';
  function tutupSemuaDropdown(kecuali) {
    $$('.dd.buka').forEach(function (d) {
      if (d === kecuali) return;
      d.classList.remove('buka', 'dd-atas');
      var b = $('.dd-btn', d), m = $('.dd-menu', d);
      if (b) b.setAttribute('aria-expanded', 'false');
      if (m) m.hidden = true;
    });
  }
  function bangunOpsiDD(sel, ul, btn, filter) {
    var q = (filter || '').toLowerCase();
    var opts = Array.prototype.slice.call(sel.options).filter(function (o) { return !q || o.text.toLowerCase().indexOf(q) >= 0; });
    var cur = sel.options[sel.selectedIndex];
    $('.dd-teks', btn).textContent = cur ? cur.text : 'Pilih…';
    ul.innerHTML = opts.length ? opts.map(function (o) {
      var aktif = o.value === sel.value;
      return '<li role="option" class="dd-opsi' + (aktif ? ' aktif' : '') + '" data-val="' + e(o.value) + '" aria-selected="' + aktif + '"><span>' + e(o.text) + '</span>' + (aktif ? ik('cek') : '') + '</li>';
    }).join('') : '<li class="dd-kosong">Tidak ditemukan</li>';
  }
  function segarkanDropdown(root) {
    var list = root && root.tagName === 'SELECT' ? [root] : $$('select', root || document);
    list.forEach(function (sel) {
      var dd = sel.closest('.dd'); if (!dd) return;
      var ul = $('.dd-opsi-wadah', dd), btn = $('.dd-btn', dd), inp = $('.dd-cari', dd);
      if (ul && btn) bangunOpsiDD(sel, ul, btn, inp ? inp.value : '');
    });
  }
  function posisiMenuDD(dd, btn, menu, ul, hasInp) {
    var rect = btn.getBoundingClientRect();
    var spaceBelow = window.innerHeight - rect.bottom - 10;
    var spaceAbove = rect.top - 10;
    var atas = spaceBelow < 210 && spaceAbove > spaceBelow;
    var avail = Math.max(120, atas ? spaceAbove - 6 : spaceBelow - 6);
    menu.style.left = Math.max(8, Math.min(rect.left, window.innerWidth - rect.width - 8)) + 'px';
    menu.style.width = Math.min(rect.width, window.innerWidth - 16) + 'px';
    if (atas) { menu.style.top = 'auto'; menu.style.bottom = (window.innerHeight - rect.top + 6) + 'px'; }
    else { menu.style.bottom = 'auto'; menu.style.top = (rect.bottom + 6) + 'px'; }
    dd.classList.toggle('dd-atas', atas);
    if (ul) ul.style.maxHeight = Math.max(110, Math.min(230, avail - (hasInp ? 54 : 10))) + 'px';
  }
  function pasangDropdown(root) {
    $$('select', root || document).forEach(function (sel) {
      if (sel.closest('.dd')) { segarkanDropdown(sel); return; }
      var dd = document.createElement('div');
      dd.className = 'dd';
      sel.parentNode.insertBefore(dd, sel);
      sel.classList.add('dd-asli');
      sel.tabIndex = -1;
      sel.setAttribute('aria-hidden', 'true');
      dd.appendChild(sel);

      var btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'dd-btn';
      btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
      btn.innerHTML = '<span class="dd-teks"></span>' + chevSVG;
      dd.appendChild(btn);

      var menu = document.createElement('div');
      menu.className = 'dd-menu'; menu.hidden = true;
      var cariHtml = sel.options.length >= 10 ? '<div class="dd-cari-wadah"><input type="search" class="dd-cari" placeholder="Cari pilihan…"></div>' : '';
      menu.innerHTML = cariHtml + '<ul class="dd-opsi-wadah" role="listbox"></ul>';
      dd.appendChild(menu);

      var ul = $('.dd-opsi-wadah', menu), inp = $('.dd-cari', menu);
      bangunOpsiDD(sel, ul, btn, '');

      if (sel.id) {
        var lbl = $('label[for="' + sel.id + '"]', root || document) || document.querySelector('label[for="' + sel.id + '"]');
        if (lbl && !lbl.dataset.ddLbl) {
          lbl.dataset.ddLbl = '1';
          lbl.style.cursor = 'pointer';
          lbl.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); btn.click(); if (!dd.classList.contains('buka')) btn.focus(); });
        }
      }

      btn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var jadiBuka = !dd.classList.contains('buka');
        tutupSemuaDropdown(jadiBuka ? dd : null);
        if (!jadiBuka) { dd.classList.remove('buka', 'dd-atas'); btn.setAttribute('aria-expanded', 'false'); menu.hidden = true; return; }
        if (inp) { inp.value = ''; bangunOpsiDD(sel, ul, btn, ''); }
        dd.classList.add('buka'); btn.setAttribute('aria-expanded', 'true'); menu.hidden = false;
        posisiMenuDD(dd, btn, menu, ul, !!inp);
        if (inp) setTimeout(function () { inp.focus(); }, 20);
      });
      if (inp) {
        inp.addEventListener('click', function (ev) { ev.stopPropagation(); });
        inp.addEventListener('input', function () { bangunOpsiDD(sel, ul, btn, inp.value); });
      }
      ul.addEventListener('click', function (ev) {
        var li = ev.target.closest('.dd-opsi'); if (!li) return;
        sel.value = li.dataset.val;
        bangunOpsiDD(sel, ul, btn, inp ? inp.value : '');
        dd.classList.remove('buka', 'dd-atas'); btn.setAttribute('aria-expanded', 'false'); menu.hidden = true;
        sel.dispatchEvent(new Event('change', { bubbles: true }));
        sel.dispatchEvent(new Event('input', { bubbles: true }));
        btn.focus();
      });
      sel.addEventListener('change', function () { bangunOpsiDD(sel, ul, btn, inp ? inp.value : ''); });
    });
  }
  document.addEventListener('click', function (ev) { if (!ev.target.closest('.dd')) tutupSemuaDropdown(); });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && $('.dd.buka')) tutupSemuaDropdown(); });
  document.addEventListener('scroll', function (ev) { if ($('.dd.buka') && (!ev.target.closest || !ev.target.closest('.dd-menu'))) tutupSemuaDropdown(); }, true);
  window.addEventListener('resize', function () { if ($('.dd.buka')) tutupSemuaDropdown(); });

  /* ========== 8. Ekspor CSV ========== */
  function csvSel(v) { v = String(v == null ? '' : v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function keCSV(baris) { return '﻿' + baris.map(function (r) { return r.map(csvSel).join(','); }).join('\r\n'); }
  function unduh(nama, isi, tipe) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([isi], { type: tipe })); a.download = nama; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  var KOLOM_WARGA = ['no_kk', 'alamat', 'status', 'wa', 'nama', 'nik', 'hubungan', 'jk', 'tempat_lahir', 'tgl_lahir', 'agama', 'status_kawin', 'pekerjaan'];
  function eksporCSV(jenis) {
    var b = [];
    if (jenis === 'warga') { b.push(KOLOM_WARGA); D.kk.forEach(function (k) { k.anggota.forEach(function (a) { b.push([k.noKK, k.alamat, k.status, k.wa, a.nama, a.nik, a.hubungan, a.jk, a.tempatLahir, a.tglLahir, a.agama, a.kawin, a.pekerjaan]); }); }); }
    if (jenis === 'kas') { b.push(['tanggal', 'jenis', 'kategori', 'keterangan', 'jumlah']); D.kas.slice().sort(function (x, y) { return x.tgl.localeCompare(y.tgl); }).forEach(function (x) { b.push([x.tgl, x.jenis, x.kategori, x.ket, x.jumlah]); }); }
    if (jenis === 'iuran') { var bln = bulanTagihan(); b.push(['kepala_keluarga', 'alamat'].concat(bln).concat(['tunggakan_bulan', 'tunggakan_rp'])); D.kk.forEach(function (k) { var t = tunggakan(k); b.push([k.kepala, k.alamat].concat(bln.map(function (x) { return D.iuran[x] && D.iuran[x][k.id] ? 'lunas ' + D.iuran[x][k.id] : ''; })).concat([t.length, t.length * D.pengaturan.iuran])); }); }
    unduh(jenis + '-rt-' + hariIni() + '.csv', keCSV(b), 'text/csv;charset=utf-8'); toast('CSV ' + jenis + ' diunduh');
  }
  document.addEventListener('click', function (ev) { var c = ev.target.closest('[data-csv]'); if (c) eksporCSV(c.dataset.csv); });

  /* ========== 9. Mulai ========== */
  D = muat();
  if (!DEMO) simpan();
  terapkan(Object.assign({ nama: TEMA.nama }, tampilan));
  $('#btnMode').addEventListener('click', function () {
    var jadi = document.documentElement.getAttribute('data-mode') === 'gelap' ? 'terang' : 'gelap';
    terapkan({ mode: jadi }); tampilan = { mode: jadi }; try { localStorage.setItem(KUNCI_TAMPILAN, JSON.stringify(tampilan)); } catch (x) {}
  });
  $('#btnPanel').addEventListener('click', function () {
    if (document.body.classList.contains('panel')) { if (!DEMO) { terbuka = false; sessionStorage.removeItem('website-rt-buka'); } location.hash = '#/'; toast('Anda keluar dari panel'); }
    else if (terbuka) location.hash = '#/panel/ringkas'; else bukaPin('ringkas');
  });
  window.addEventListener('hashchange', function () { if (modalEl.open) tutupModal(); render(); });
  window.addEventListener('afterprint', function () { $('#cetak').innerHTML = ''; });
  if (DEMO && !location.hash) history.replaceState(null, '', '#/panel/ringkas');
  render();
  document.addEventListener('click', function (ev) {
    var link = ev.target.closest('a[href^="#"]');
    if (link) {
      var h = link.getAttribute('href');
      if (h && h.length > 1 && h.indexOf('#/') !== 0) {
        var target = document.getElementById(h.slice(1));
        if (target) { ev.preventDefault(); target.scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'start' }); }
        return;
      }
    }
    var gItem = ev.target.closest('[data-galeri-idx]'), lItem = ev.target.closest('[data-lingkungan-idx]');
    if (lItem) {
      var l = (G.lingkungan || []).filter(function (x) { return x && x.src; }), li = l[+lItem.dataset.lingkunganIdx];
      if (!li) return;
      modal('<div class="modal-kepala"><div><h2 id="modalJudul">' + e(li.ket || 'Foto lingkungan') + '</h2>' + (li.sub ? '<p style="margin:4px 0 0;color:var(--redup);font-size:13.5px">' + e(li.sub) + '</p>' : '') + '</div><button type="button" class="ikon-btn" data-tutup aria-label="Tutup">' + ik('tutup') + '</button></div><figure class="foto-modal"><img src="' + e(li.src) + '" alt="' + e(li.ket || '') + '"></figure>');
      return;
    }
    if (!gItem) return;
    var g = (G.galeri || []).filter(function (x) { return x && x.src; }), item = g[+gItem.dataset.galeriIdx];
    if (!item) return;
    modal('<div class="modal-kepala"><h2 id="modalJudul">' + e(item.ket || 'Foto kegiatan') + '</h2><button type="button" class="ikon-btn" data-tutup aria-label="Tutup">' + ik('tutup') + '</button></div><figure class="foto-modal"><img src="' + e(item.src) + '" alt="' + e(item.ket || '') + '"></figure>');
  });
  document.addEventListener('keydown', function (ev) {
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target && (ev.target.hasAttribute('data-galeri-idx') || ev.target.hasAttribute('data-lingkungan-idx'))) { ev.preventDefault(); ev.target.click(); }
  });
})();
