(() => {
const L = localStorage, S = sessionStorage, $ = s => document.querySelector(s);
const J = (k, d) => { try { return JSON.parse(L.getItem(k)) || d } catch (e) { return d } };
const put = (k, v) => L.setItem(k, JSON.stringify(v));
const users = () => { let u = J('pa_users', null); if (!u) { u = [{ nama: 'Partisipan Uji', nik: '1234567890123456', email: 'uji@contoh.id', pw: 'demo12345' }]; put('pa_users', u) } return u };
const me = () => users().find(u => u.nik === S.getItem('pa_nik'));
const mine = () => J('pa_permohonan', []).filter(p => p.nik === S.getItem('pa_nik'));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const flash = (m, c) => S.setItem('pa_flash', JSON.stringify([m, c]));
const go = u => { location.href = u };
const pg = document.body.dataset.page;
if (document.body.dataset.auth === '1' && !me()) { flash('Silakan masuk terlebih dahulu.', 'error'); go('masuk.html'); return }
const fl = S.getItem('pa_flash');
if (fl) { S.removeItem('pa_flash'); const [m, c] = JSON.parse(fl); $(c === 'error' ? '#pesan-err' : '#pesan-ok').innerHTML = `<div class="box ${c}">${esc(m)}</div>` }
const kl = $('#keluar'); if (kl) kl.onclick = () => { S.removeItem('pa_nik'); flash; go('index.html') };
const na = $('#nama-akun');
if (na && me()) { na.textContent = me().nama; const av = $('#avatar'); if (av) av.textContent = me().nama.trim().charAt(0).toUpperCase(); }

function galat(err) {
  if (!$('#rk')) { const d = document.createElement('div'); d.id = 'rk'; ($('#f') || document.body).before(d); }
  document.querySelectorAll('.err').forEach(e => e.remove());
  document.querySelectorAll('[aria-invalid]').forEach(e => e.removeAttribute('aria-invalid'));
  document.querySelectorAll('[aria-describedby]').forEach(e => { const v = e.getAttribute('aria-describedby').split(' ').filter(t => !t.endsWith('-e')).join(' '); v ? e.setAttribute('aria-describedby', v) : e.removeAttribute('aria-describedby') });
  const ks = Object.keys(err);
  $('#rk').innerHTML = ks.length ? `<div id="ringkasan" class="box bad" role="alert" tabindex="-1"><h2>Ada ${ks.length} isian yang perlu diperbaiki</h2><ul>${ks.map(i => `<li><a href="#${i}">${esc(err[i])}</a></li>`).join('')}</ul></div>` : '';
  ks.forEach(i => {
    const el = $('#' + i), fs = el.closest('fieldset'), t = fs || el, p = document.createElement('p');
    p.className = 'err'; p.id = i + '-e'; p.innerHTML = '<strong>Kesalahan:</strong> ' + esc(err[i]);
    fs ? fs.querySelector('legend').after(p) : (el.closest('.kata-sandi') || el).before(p);
    t.setAttribute('aria-describedby', ((t.getAttribute('aria-describedby') || '') + ' ' + p.id).trim());
    if (!fs) el.setAttribute('aria-invalid', 'true');
  });
  if (ks.length) $('#ringkasan').focus();
  return !ks.length;
}

document.querySelectorAll('[data-mata]').forEach(b => b.addEventListener('click', () => {
  const i = $('#' + b.dataset.mata), buka = i.type === 'password';
  i.type = buka ? 'text' : 'password';
  b.querySelector('.sr').textContent = buka ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi';
  b.classList.toggle('terbuka', buka);
  const s = $('#info-sandi');
  if (s) { s.textContent = ''; setTimeout(() => { s.textContent = buka ? 'Kata sandi ditampilkan.' : 'Kata sandi disembunyikan.' }, 50) }
}));

if (pg === 'daftar') $('#f').onsubmit = e => {
  e.preventDefault();
  const v = n => ($('#' + n).value || '').trim(), pw = $('#password').value, nik = v('nik'), err = {};
  if (!v('nama')) err.nama = 'Nama lengkap wajib diisi.';
  if (!/^\d{16}$/.test(nik)) err.nik = 'NIK harus 16 digit angka.';
  else if (users().some(u => u.nik === nik)) err.nik = 'NIK ini sudah terdaftar. Silakan masuk.';
  if (!v('email').includes('@')) err.email = 'Alamat surel tidak valid. Contoh: nama@contoh.id.';
  if (pw.length < 8) err.password = 'Kata sandi minimal 8 karakter.';
  if (!galat(err)) return;
  const u = users(); u.push({ nama: v('nama'), nik, email: v('email'), pw }); put('pa_users', u);
  flash('Pendaftaran berhasil. Silakan masuk.', 'ok'); go('masuk.html');
};
if (pg === 'masuk') $('#f').onsubmit = e => {
  e.preventDefault();
  const u = users().find(x => x.nik === $('#nik').value.trim() && x.pw === $('#password').value);
  if (u) { S.setItem('pa_nik', u.nik); go('beranda.html') }
  else { $('#rk').innerHTML = '<div id="ringkasan" class="box bad" role="alert" tabindex="-1">NIK atau kata sandi salah. Periksa kembali, lalu coba masuk lagi.</div>'; $('#ringkasan').focus() }
};
if (pg === 'beranda') {
  $('#nama').textContent = me().nama;
  const m = mine(), n = s => m.filter(p => p.status === s).length;
  $('#n-total').textContent = m.length;
  $('#n-dibuat').textContent = n('Penginputan lampiran');
  $('#n-diajukan').textContent = n('Diajukan');
  $('#n-selesai').textContent = n('Selesai');
}
if (pg === 'ktp') {
  document.querySelectorAll('#f input[type=radio]').forEach(r => r.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); r.click(); }
  }));
  $('#f').onsubmit = e => {
    e.preventDefault();
    const r = n => { const c = document.querySelector(`input[name=${n}]:checked`); return c && c.value }, k = r('keperluan'), t = r('tempat'), err = {};
    if (!k) err.keperluan = 'Pilih salah satu keperluan.';
    if (!t) err.tempat = 'Pilih tempat pengambilan.';
    if (!galat(err)) return;
    const a = J('pa_permohonan', []), id = a.reduce((m, p) => Math.max(m, p.id), 0) + 1;
    a.push({ id, nik: S.getItem('pa_nik'), keperluan: k, tempat: t, status: 'Penginputan lampiran', dibuat: new Date().toLocaleString('id-ID') });
    put('pa_permohonan', a); flash('Permohonan berhasil dibuat. Silakan lengkapi lampiran.', 'ok'); go('detail.html?id=' + id);
  };
}
if (pg === 'detail') {
  const LAMP = [
    { k: 'f102', nama: 'Formulir Pendaftaran Peristiwa Kependudukan (F.-1.02)', ket: 'Wajib.', contoh: 'formulir pendaftaran peristiwa kependudukan' },
    { k: 'kk', nama: 'Foto Asli Kartu Keluarga', ket: 'Foto asli kartu keluarga dan bukti perekaman dari UPT kecamatan jika baru 17 tahun atau baru melakukan perekaman.', contoh: 'foto asli kartu keluarga' }
  ];
  const id = +new URLSearchParams(location.search).get('id'), root = $('#isi');
  const simpan = x => { const a = J('pa_permohonan', []); a[a.findIndex(y => y.id === x.id)] = x; put('pa_permohonan', a) };
  const p = mine().find(x => x.id === id);
  if (!p) {
    document.title = 'Permohonan tidak ditemukan - Parak Acil';
    root.innerHTML = '<p>Permohonan tidak ditemukan.</p><p><a class="btn luar" href="riwayat.html">Kembali ke riwayat permohonan</a></p>';
  } else {
    p.lampiran = p.lampiran || {};
    const buka = p.status === 'Penginputan lampiran';
    document.title = `Detail permohonan ${p.id} - Parak Acil`;
    const aksi = (l, f) => !buka ? 'Sudah diajukan'
      : f ? `<button type="button" class="kecil-btn sek" data-aksi="unggah" data-k="${l.k}">Ganti<span class="sr"> berkas ${esc(l.nama)}</span></button> <button type="button" class="kecil-btn sek" data-aksi="hapus" data-k="${l.k}">Hapus<span class="sr"> berkas ${esc(l.nama)}</span></button>`
      : `<button type="button" class="kecil-btn" data-aksi="unggah" data-k="${l.k}">Unggah<span class="sr"> berkas ${esc(l.nama)}</span></button>`;
    const baris = () => LAMP.map(l => { const f = p.lampiran[l.k];
      return `<tr><th scope="row">${esc(l.nama)} <strong class="wajib">(wajib)</strong></th><td>${esc(l.ket)}</td><td><a class="lencana-k" href="lampiran.html#${l.k}">contoh<span class="sr"> untuk ${esc(l.nama)}</span></a></td><td>${f ? '<span class="sudah">Sudah diunggah: ' + esc(f) + '</span>' : '<span class="belum">Belum diunggah</span>'}</td><td><div class="aksi-t">${aksi(l, f)}</div></td></tr>` }).join('');
    root.innerHTML = `
<section class="kartu-d" aria-labelledby="h-data">
<div class="judul-bagian"><h2 id="h-data">Data permohonan</h2><a class="btn luar" href="riwayat.html">Kembali</a></div>
<dl class="data"><dt>Kode permohonan</dt><dd>${p.id}</dd><dt>Jenis layanan</dt><dd><span class="lencana-kecil">KTP</span></dd><dt>Keperluan</dt><dd>${esc(p.keperluan)}</dd><dt>Status permohonan</dt><dd><span class="lencana-kecil">${esc(p.status)}</span></dd><dt>Tempat pengambilan</dt><dd>${esc(p.tempat)}</dd></dl>
</section>
${buka ? `<section class="kartu-d" aria-labelledby="h-belum"><h2 id="h-belum">Permohonan Anda belum diproses</h2>
<p>Unggah berkas lampiran di bawah, lalu pilih tombol Lanjutkan permohonan agar permohonan Anda dapat diproses oleh verifikator. Pastikan berkas yang Anda unggah memenuhi kriteria berikut:</p>
<ol><li>Foto asli berkas persyaratan (bukan hasil pindai), format JPG.</li><li>Tampilan berkas jelas atau tidak buram.</li></ol></section>` : ''}
<section class="kartu-d kartu-lamp" aria-labelledby="h-lamp">
<div class="judul-bagian"><div><h2 id="h-lamp">Lampiran permohonan</h2><p class="wajib-ket"><span class="bintang" aria-hidden="true">(*)</span> Wajib diisi</p></div>${buka ? '<button type="button" class="btn" id="lanjut">Lanjutkan permohonan</button>' : ''}</div>
<div id="info-lampiran" role="status"></div><div id="galat-lamp" role="alert"></div>
<input type="file" id="berkas" hidden aria-label="Berkas lampiran" accept=".jpg,.jpeg,image/jpeg">
<div class="tbl" role="region" aria-label="Tabel lampiran permohonan" tabindex="0"><table class="tabel-l"><caption class="sr">Daftar lampiran permohonan</caption>
<thead><tr><th scope="col">Nama lampiran</th><th scope="col">Keterangan</th><th scope="col">Contoh file</th><th scope="col">Upload file</th><th scope="col">Aksi</th></tr></thead>
<tbody id="tb-lamp">${baris()}</tbody></table></div>
</section>`;
    const tb = $('#tb-lamp'), inp = $('#berkas'), info = $('#info-lampiran'), gal = $('#galat-lamp');
    let aktif = null;
    const kabar = t => { info.textContent = ''; setTimeout(() => { info.textContent = t }, 50) };
    const perbarui = k => { tb.innerHTML = baris(); const b = tb.querySelector(`button[data-k="${k}"]`); if (b) b.focus() };
    tb.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const l = LAMP.find(x => x.k === b.dataset.k); gal.innerHTML = '';
      if (b.dataset.aksi === 'unggah') { aktif = l.k; inp.value = ''; inp.click() }
      else { delete p.lampiran[l.k]; simpan(p); kabar(`Berkas untuk ${l.nama} dihapus.`); perbarui(l.k) }
    });
    inp.addEventListener('change', () => {
      const f = inp.files[0]; if (!f || !aktif) return;
      const l = LAMP.find(x => x.k === aktif);
      if (!/\.jpe?g$/i.test(f.name)) { gal.innerHTML = `<div class="box error">Format berkas harus JPG. Berkas ${esc(f.name)} tidak diterima.</div>`; return }
      p.lampiran[l.k] = f.name; simpan(p); kabar(`Berkas ${f.name} berhasil diunggah untuk ${l.nama}.`); perbarui(l.k);
    });
    const lj = $('#lanjut');
    if (lj) lj.onclick = () => {
      const kurang = LAMP.filter(l => !p.lampiran[l.k]);
      if (kurang.length) { gal.innerHTML = `<div class="box error">Masih ada ${kurang.length} lampiran wajib yang belum diunggah: ${kurang.map(l => esc(l.nama)).join('; ')}.</div>`; return }
      p.status = 'Diajukan'; simpan(p);
      flash('Permohonan berhasil dilanjutkan dan akan diproses oleh verifikator.', 'ok'); location.reload();
    };
  }
}
if (pg === 'riwayat') {
  const root = $('#isi'), info = $('#info-riwayat');
  const kabar = t => { info.textContent = ''; setTimeout(() => { info.textContent = t }, 50) };
  const tampil = konf => {
    const r = mine().reverse();
    if (!r.length) { root.innerHTML = '<p>Belum ada permohonan. <a href="ktp.html">Ajukan KTP Elektronik</a></p>'; return }
    const aksi = p => konf === p.id
      ? `<div class="konfirmasi"><p id="q-${p.id}">Hapus permohonan nomor ${p.id}? Tindakan ini tidak bisa dibatalkan.</p><button type="button" class="kecil-btn bahaya" data-aksi="ya" data-id="${p.id}">Ya, hapus<span class="sr"> permohonan nomor ${p.id}</span></button> <button type="button" class="kecil-btn sek" data-aksi="batal" data-id="${p.id}" aria-describedby="q-${p.id}">Batal</button></div>`
      : `<a href="detail.html?id=${p.id}">Lihat detail<span class="sr"> permohonan nomor ${p.id}</span></a> <button type="button" class="kecil-btn hapus" data-aksi="hapus" data-id="${p.id}">Hapus<span class="sr"> permohonan nomor ${p.id}</span></button>`;
    root.innerHTML = `<div class="tbl" role="region" aria-label="Tabel riwayat permohonan" tabindex="0"><table class="tabel-r"><caption class="sr">Daftar permohonan KTP Elektronik, terbaru di atas</caption><thead><tr><th scope="col">Nomor</th><th scope="col">Keperluan</th><th scope="col">Tempat pengambilan</th><th scope="col">Status</th><th scope="col">Tanggal</th><th scope="col">Aksi</th></tr></thead><tbody>${r.map(p => `<tr><th scope="row">${p.id}</th><td>${esc(p.keperluan)}</td><td>${esc(p.tempat)}</td><td>${esc(p.status)}</td><td>${esc(p.dibuat)}</td><td><div class="aksi-r">${aksi(p)}</div></td></tr>`).join('')}</tbody></table></div>`;
  };
  tampil();
  root.addEventListener('click', e => {
    const b = e.target.closest('button[data-aksi]'); if (!b) return;
    const id = +b.dataset.id, a = b.dataset.aksi;
    if (a === 'hapus') { tampil(id); const x = root.querySelector(`button[data-aksi="batal"][data-id="${id}"]`); if (x) x.focus() }
    else if (a === 'batal') { tampil(); const x = root.querySelector(`button[data-aksi="hapus"][data-id="${id}"]`); if (x) x.focus() }
    else if (a === 'ya') {
      put('pa_permohonan', J('pa_permohonan', []).filter(p => p.id !== id));
      tampil(); kabar(`Permohonan nomor ${id} dihapus.`);
      const h = $('#judul'); if (h) h.focus();
    }
  });
}
if (pg === 'profil') {
  const u = me();
  $('#p-nama').textContent = u.nama; $('#p-nik').textContent = u.nik; $('#p-email').textContent = u.email;
}
})();

(() => {
  if (document.body.dataset.page !== 'index' || !('IntersectionObserver' in window)) return;
  const links = [...document.querySelectorAll('.menu-pub a[href^="index.html"]')];
  const peta = new Map();
  links.forEach(a => {
    const id = a.getAttribute('href').split('#')[1] || 'beranda';
    const s = document.getElementById(id);
    if (s) peta.set(s, a);
  });
  const set = a => links.forEach(l => l === a ? l.setAttribute('aria-current', 'location') : l.removeAttribute('aria-current'));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) set(peta.get(e.target)) }), { rootMargin: '-45% 0px -50% 0px' });
  peta.forEach((a, s) => io.observe(s));
})();