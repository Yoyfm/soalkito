/* ==========================================================
   SoalKito — Logika Aplikasi Pembuat Soal Ujian SD & SMP
   ========================================================== */
(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const LETTERS = ['A', 'B', 'C', 'D'];
  const ROMAN_SEC = ['I', 'II', 'III', 'IV', 'V'];
  const ROMAN_KLS = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV', 5: 'V', 6: 'VI', 7: 'VII', 8: 'VIII', 9: 'IX' };
  const COG_LIST = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'];
  const COG_VERB = {
    C1: 'mengidentifikasi',
    C2: 'menjelaskan',
    C3: 'menentukan',
    C4: 'menganalisis',
    C5: 'mengevaluasi',
    C6: 'menyusun'
  };
  const JENIS_BY_KUR = {
    Merdeka: [
      'Sumatif Harian (SH)',
      'Sumatif Tengah Semester (STS)',
      'Sumatif Akhir Semester (SAS)',
      'Sumatif Akhir Tahun (SAT)',
      'Asesmen Sumatif Akhir Jenjang (ASAJ)',
      'Ujian Sekolah (US)'
    ],
    K13: [
      'Penilaian Harian (PH)',
      'Penilaian Tengah Semester (PTS)',
      'Penilaian Akhir Semester (PAS)',
      'Penilaian Akhir Tahun (PAT)',
      'Ujian Sekolah (US)'
    ]
  };
  const MAPEL_LIST = {
    SD: {
      Merdeka: ['Matematika', 'Bahasa Indonesia', 'IPAS', 'Pendidikan Pancasila', 'Bahasa Inggris', 'Lainnya'],
      K13: ['Matematika', 'Bahasa Indonesia', 'IPA', 'IPS', 'PPKn', 'Bahasa Inggris', 'Lainnya']
    },
    SMP: {
      Merdeka: ['Matematika', 'Bahasa Indonesia', 'IPA', 'IPS', 'Pendidikan Pancasila', 'Bahasa Inggris', 'Lainnya'],
      K13: ['Matematika', 'Bahasa Indonesia', 'IPA', 'IPS', 'PPKn', 'Bahasa Inggris', 'Lainnya']
    }
  };
  const KOMPOSISI = {
    seimbang: { lots: 0.30, mots: 0.40, hots: 0.30 },
    lots:     { lots: 0.50, mots: 0.40, hots: 0.10 },
    hots:     { lots: 0.20, mots: 0.30, hots: 0.50 }
  };

  const STORE_STATE = 'soalku_state_v2';
  const STORE_HIST  = 'soalku_history_v2';
  const STORE_KEY   = 'soalku_gemini_key';

  let state = {
    tab: 'soal',
    logo: '',
    exam: null
  };

  /* ---------------- UTILITIES ---------------- */
  const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const uid = () => Math.random().toString(36).slice(2, 9);
  const shuf = arr => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const cogGroup = c => {
    const n = parseInt(String(c || 'C2').slice(1), 10) || 2;
    if (n <= 2) return 'lots';
    if (n === 3) return 'mots';
    return 'hots';
  };
  const cogNum = c => parseInt(String(c || 'C2').slice(1), 10) || 2;
  const cogLabel = c => {
    const g = cogGroup(c);
    return g === 'lots' ? 'LOTS' : g === 'mots' ? 'MOTS' : 'HOTS';
  };
  const fmtDateID = iso => {
    if (!iso) return '........................................';
    const d = new Date(iso + 'T00:00:00');
    if (isNaN(d)) return iso;
    const hari = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const bln = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    return `${hari[d.getDay()]}, ${d.getDate()} ${bln[d.getMonth()]} ${d.getFullYear()}`;
  };
  const fmtDateShort = iso => {
    const d = iso ? new Date(iso + 'T00:00:00') : new Date();
    const bln = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    return `${d.getDate()} ${bln[d.getMonth()]} ${d.getFullYear()}`;
  };
  const fmtNum = n => (typeof n === 'number' ? n.toLocaleString('id-ID', { maximumFractionDigits: 3 }) : String(n));

  let toastTimer = null;
  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }
  function setStatus(msg, cls = '') {
    const el = $('status');
    el.textContent = msg;
    el.className = 'status' + (cls ? ' ' + cls : '');
  }

  /* ---------------- BANK LOOKUP & MAPPING ---------------- */
  function getActiveMapel() {
    const v = $('mapel').value;
    if (v === 'Lainnya') return ($('mapelLain').value || '').trim() || 'Mata Pelajaran';
    return v;
  }

  function getBankTopics(jenjang, kelas, mapelRaw) {
    const k = Number(kelas);
    if (mapelRaw === 'Matematika') {
      const gens = (window.MATH || []).filter(g => g.k.includes(k));
      const map = new Map();
      gens.forEach(g => {
        if (!map.has(g.m)) map.set(g.m, { mapel: 'Matematika', k: [k], m: g.m, tp: `Peserta didik mampu menyelesaikan soal tentang ${g.m.toLowerCase()}.`, gens: [] });
        map.get(g.m).gens.push(g);
      });
      return [...map.values()];
    }
    if (mapelRaw === 'Lainnya') return [];
    let targetMapel = mapelRaw;
    let areaFilter = null;
    if (mapelRaw === 'PPKn') targetMapel = 'Pendidikan Pancasila';
    if (jenjang === 'SD' && (mapelRaw === 'IPA' || mapelRaw === 'IPS')) {
      targetMapel = 'IPAS';
      areaFilter = mapelRaw.toLowerCase();
    }
    return (window.BANK || []).filter(t => {
      if (t.mapel !== targetMapel) return false;
      if (!t.k.includes(k)) return false;
      if (areaFilter && t.area !== areaFilter) return false;
      return true;
    });
  }

  function getSelectedMateriNames() {
    return [...document.querySelectorAll('#materiList input[type="checkbox"]:checked')].map(c => c.value);
  }

  /* ---------------- FORM POPULATORS ---------------- */
  function populateJenis(keep) {
    const kur = $('kurikulum').value;
    const sel = $('jenis');
    const prev = keep ? sel.value : '';
    const list = JENIS_BY_KUR[kur] || JENIS_BY_KUR.Merdeka;
    sel.innerHTML = list.map(x => `<option value="${esc(x)}">${esc(x)}</option>`).join('');
    if (prev && list.includes(prev)) sel.value = prev;
    else sel.selectedIndex = 2; // SAS / PAS default
  }

  function populateKelas(keep) {
    const j = $('jenjang').value;
    const sel = $('kelas');
    const prev = keep ? Number(sel.value) : 0;
    const list = j === 'SD' ? [1, 2, 3, 4, 5, 6] : [7, 8, 9];
    sel.innerHTML = list.map(n => `<option value="${n}">Kelas ${n} (${ROMAN_KLS[n]})</option>`).join('');
    if (prev && list.includes(prev)) sel.value = String(prev);
    else sel.value = j === 'SD' ? '4' : '7';
  }

  function populateMapel(keep) {
    const j = $('jenjang').value;
    const kur = $('kurikulum').value;
    const sel = $('mapel');
    const prev = keep ? sel.value : '';
    const list = MAPEL_LIST[j][kur];
    sel.innerHTML = list.map(x => `<option value="${esc(x)}">${esc(x === 'Lainnya' ? 'Lainnya (tulis sendiri — AI / Manual)' : x)}</option>`).join('');
    if (prev && list.includes(prev)) sel.value = prev;
    toggleMapelLain();
  }

  function toggleMapelLain() {
    const isLain = $('mapel').value === 'Lainnya';
    $('mapelLain').classList.toggle('hidden', !isLain);
    populateMateri();
  }

  function populateMateri() {
    const j = $('jenjang').value;
    const k = $('kelas').value;
    const m = $('mapel').value;
    const topics = getBankTopics(j, k, m);
    const box = $('materiList');
    const hint = $('mapelHint');

    if (m === 'Matematika') {
      hint.className = 'hint-chip';
      hint.textContent = `♾️ Matematika Kelas ${k}: generator angka acak tak terbatas (${topics.length} materi).`;
    } else if (m === 'Lainnya') {
      hint.className = 'hint-chip warn';
      hint.textContent = '✨ Mapel bebas: gunakan sumber AI Gemini atau tambah soal manual.';
    } else {
      const totPg = topics.reduce((s, t) => s + (t.pg || []).length, 0);
      const totAll = topics.reduce((s, t) => s + (t.pg || []).length + (t.bs || []).length + (t.jd || []).length + (t.is || []).length + (t.ur || []).length, 0);
      hint.className = 'hint-chip';
      hint.textContent = `📚 Bank tersedia: ${topics.length} materi · ${totAll} butir soal (${totPg} PG).`;
    }

    if (!topics.length) {
      box.innerHTML = '<div class="materi-empty">Tidak ada materi bank untuk pilihan ini. Tulis topik khusus di bawah untuk AI atau tambah soal manual.</div>';
      return;
    }
    box.innerHTML = topics.map(t => `<label><input type="checkbox" value="${esc(t.m)}" checked><span>${esc(t.m)}</span></label>`).join('');
  }

  function updateTotal() {
    const tot = (+$('nPg').value || 0) + (+$('nBs').value || 0) + (+$('nJd').value || 0) + (+$('nIsian').value || 0) + (+$('nUraian').value || 0);
    $('nTotal').textContent = tot;
  }

  /* ---------------- MATH QUESTION FACTORY ---------------- */
  function fmtMathVal(val, pre = '', suf = '') {
    const body = typeof val === 'number' ? fmtNum(val) : String(val);
    return `${pre || ''}${body}${suf || ''}`;
  }

  function makeNumericDistractors(val, pre, suf, preset) {
    const correctStr = fmtMathVal(val, pre, suf);
    const set = new Set([correctStr]);
    const out = [];
    (preset || []).forEach(d => {
      const s = fmtMathVal(d, pre, suf);
      if (!set.has(s)) { set.add(s); out.push(s); }
    });
    if (typeof val === 'number') {
      const step = Math.abs(val) >= 1000 ? 500 : Math.abs(val) >= 100 ? 10 : Number.isInteger(val) ? 1 : 0.2;
      const deltas = shuf([1, -1, 2, -2, 3, -3, 4, -4, 5, 10, -5]);
      for (const dl of deltas) {
        if (out.length >= 3) break;
        const cand = Math.round((val + dl * step) * 1000) / 1000;
        if (val >= 0 && cand < 0) continue;
        const s = fmtMathVal(cand, pre, suf);
        if (!set.has(s)) { set.add(s); out.push(s); }
      }
      let extra = 1;
      while (out.length < 3) {
        const s = fmtMathVal(val + extra * step, pre, suf);
        if (!set.has(s)) { set.add(s); out.push(s); }
        extra++;
      }
    } else {
      while (out.length < 3) out.push(`Opsi ${out.length + 2}`);
    }
    return out.slice(0, 3);
  }

  function buildMathPool(kelas, selectedMateri, kesulitan, counts, urutan) {
    const k = Number(kelas);
    let gens = (window.MATH || []).filter(g => g.k.includes(k));
    if (selectedMateri.length) {
      const filt = gens.filter(g => selectedMateri.includes(g.m));
      if (filt.length) gens = filt;
    }
    if (!gens.length) gens = (window.MATH || []).filter(g => g.k.includes(k));
    const L = kesulitan === 'mudah' ? 1 : kesulitan === 'sulit' ? 3 : 2;

    const pickGen = (preferStory, idx) => {
      const pool = preferStory ? gens.filter(g => g.s) : gens;
      const use = pool.length ? pool : gens;
      return use[idx % use.length];
    };

    const genUnique = (n, preferStory, fn) => {
      const res = [];
      const seen = new Set();
      let tries = 0;
      const order = shuf(gens);
      while (res.length < n && tries < n * 18 + 30) {
        const g = preferStory
          ? pickGen(true, tries)
          : order[tries % order.length];
        const raw = g.g(kesulitan === 'campuran' ? ((tries % 3) + 1) : L);
        tries++;
        if (seen.has(raw.q) && tries < n * 12) continue;
        seen.add(raw.q);
        res.push(fn(g, raw));
      }
      return res;
    };

    const pg = genUnique(counts.pg, false, (g, raw) => {
      const ansStr = fmtMathVal(raw.a, raw.pre, raw.suf);
      const dist = makeNumericDistractors(raw.a, raw.pre, raw.suf, raw.d);
      const opts = shuf([ansStr, ...dist]);
      return {
        id: uid(), q: raw.q, opts, ans: opts.indexOf(ansStr),
        cog: g.c || 'C3', materi: g.m,
        tp: `Peserta didik mampu menyelesaikan soal tentang ${g.m.toLowerCase()}.`
      };
    });

    const bs = genUnique(counts.bs, false, (g, raw) => {
      const isTrue = Math.random() < 0.5;
      const ansStr = fmtMathVal(raw.a, raw.pre, raw.suf);
      const dist = makeNumericDistractors(raw.a, raw.pre, raw.suf, raw.d);
      const shown = isTrue ? ansStr : dist[0];
      const stmt = raw.q.includes('= ....')
        ? raw.q.replace('= ....', `= ${shown}.`)
        : raw.q.replace(/adalah \.\.\.\.?/i, `adalah ${shown}.`).replace(/\.\.\.\./g, shown);
      return {
        id: uid(), q: stmt, ans: isTrue,
        cog: g.c || 'C2', materi: g.m,
        tp: `Peserta didik mampu memeriksa kebenaran pernyataan tentang ${g.m.toLowerCase()}.`
      };
    });

    const jd = [];
    const usedRight = new Set();
    let jTries = 0;
    while (jd.length < counts.jd && jTries < counts.jd * 20 + 25) {
      const g = gens[jTries % gens.length];
      jTries++;
      const raw = g.g(L);
      const ansStr = fmtMathVal(raw.a, raw.pre, raw.suf);
      if (usedRight.has(ansStr)) continue;
      usedRight.add(ansStr);
      const left = raw.q.replace(/\s*adalah \.\.\.\.?/i, '').replace(/\s*=\s*\.\.\.\.?/g, '').trim();
      jd.push({
        id: uid(), left, right: ansStr,
        cog: g.c || 'C3', materi: g.m,
        tp: `Peserta didik mampu mencocokkan soal dan hasil tentang ${g.m.toLowerCase()}.`
      });
    }

    const isian = genUnique(counts.isian, false, (g, raw) => ({
      id: uid(), q: raw.q, ans: fmtMathVal(raw.a, raw.pre, raw.suf),
      cog: g.c || 'C3', materi: g.m,
      tp: `Peserta didik mampu menentukan hasil perhitungan tentang ${g.m.toLowerCase()}.`
    }));

    const uraian = genUnique(counts.uraian, true, (g, raw) => {
      const ansStr = fmtMathVal(raw.a, raw.pre, raw.suf);
      const qUraian = raw.q.replace(/adalah \.\.\.\.?$/i, 'Hitung dan tuliskan langkah penyelesaiannya!').replace(/= \.\.\.\.?$/, '= ... (tuliskan cara menghitungnya!)');
      return {
        id: uid(), q: qUraian,
        ans: raw.ex ? `${raw.ex} (Jawaban: ${ansStr})` : `Jawaban: ${ansStr}`,
        cog: g.c === 'C4' ? 'C4' : 'C3', materi: g.m,
        tp: `Peserta didik mampu menyelesaikan masalah uraian tentang ${g.m.toLowerCase()}.`
      };
    });

    const orderFn = arr => (urutan === 'naik' ? arr.sort((a, b) => cogNum(a.cog) - cogNum(b.cog)) : shuf(arr));
    return {
      pg: orderFn(pg),
      bs: orderFn(bs),
      jd: orderFn(jd),
      isian: orderFn(isian),
      uraian: orderFn(uraian),
      shortfall: 0
    };
  }

  /* ---------------- BANK QUESTION SAMPLER ---------------- */
  function sampleByCognitive(pool, count, komposisiKey, kesulitan, urutan) {
    if (count <= 0 || !pool.length) return [];
    const comp = { ...(KOMPOSISI[komposisiKey] || KOMPOSISI.seimbang) };
    if (kesulitan === 'mudah') { comp.lots = 0.65; comp.mots = 0.25; comp.hots = 0.10; }
    else if (kesulitan === 'sedang') { comp.lots = 0.25; comp.mots = 0.50; comp.hots = 0.25; }
    else if (kesulitan === 'sulit') { comp.lots = 0.10; comp.mots = 0.30; comp.hots = 0.60; }

    const buckets = {
      lots: shuf(pool.filter(x => cogGroup(x.cog) === 'lots')),
      mots: shuf(pool.filter(x => cogGroup(x.cog) === 'mots')),
      hots: shuf(pool.filter(x => cogGroup(x.cog) === 'hots'))
    };

    const targets = {
      lots: Math.round(count * comp.lots),
      mots: Math.round(count * comp.mots),
      hots: Math.round(count * comp.hots)
    };
    while (targets.lots + targets.mots + targets.hots > count) {
      if (targets.mots > 0) targets.mots--;
      else if (targets.lots > 0) targets.lots--;
      else targets.hots--;
    }
    while (targets.lots + targets.mots + targets.hots < count) targets.mots++;

    const picked = [];
    ['lots', 'mots', 'hots'].forEach(g => {
      const take = Math.min(targets[g], buckets[g].length);
      picked.push(...buckets[g].splice(0, take));
    });
    const leftover = shuf([...buckets.lots, ...buckets.mots, ...buckets.hots]);
    while (picked.length < count && leftover.length) picked.push(leftover.shift());

    return urutan === 'naik'
      ? picked.sort((a, b) => cogNum(a.cog) - cogNum(b.cog))
      : shuf(picked);
  }

  function buildFromBank(jenjang, kelas, mapelRaw, selectedMateri, komposisiKey, kesulitan, counts, urutan) {
    if (mapelRaw === 'Matematika') return buildMathPool(kelas, selectedMateri, kesulitan, counts, urutan);

    let topics = getBankTopics(jenjang, kelas, mapelRaw);
    let activeTopics = selectedMateri.length ? topics.filter(t => selectedMateri.includes(t.m)) : topics;
    if (!activeTopics.length) activeTopics = topics;

    // Also prepare fallback topics in same subject & jenjang if count > active pool
    const allJenjangK = jenjang === 'SD' ? [1, 2, 3, 4, 5, 6] : [7, 8, 9];
    let targetMapel = mapelRaw === 'PPKn' ? 'Pendidikan Pancasila' : (jenjang === 'SD' && (mapelRaw === 'IPA' || mapelRaw === 'IPS') ? 'IPAS' : mapelRaw);
    let areaFilter = (jenjang === 'SD' && (mapelRaw === 'IPA' || mapelRaw === 'IPS')) ? mapelRaw.toLowerCase() : null;
    const fallbackTopics = (window.BANK || []).filter(t =>
      t.mapel === targetMapel &&
      (!areaFilter || t.area === areaFilter) &&
      t.k.some(x => allJenjangK.includes(x)) &&
      !activeTopics.includes(t)
    );

    const gather = (tList, typeKey, mapFn) => {
      const arr = [];
      tList.forEach(t => (t[typeKey] || []).forEach(raw => arr.push(mapFn(t, raw))));
      return arr;
    };

    const takeWithFallback = (typeKey, count, mapFn, uniqueRight) => {
      let pool = gather(activeTopics, typeKey, mapFn);
      let res = sampleByCognitive(pool, count, komposisiKey, kesulitan, urutan);
      if (res.length < count && fallbackTopics.length) {
        const extraPool = gather(fallbackTopics, typeKey, mapFn);
        const need = count - res.length;
        res = res.concat(sampleByCognitive(extraPool, need, komposisiKey, kesulitan, urutan));
      }
      if (uniqueRight) {
        const seen = new Set();
        res = res.filter(x => {
          const k = x.right.toLowerCase();
          if (seen.has(k)) return false;
          seen.add(k); return true;
        });
      }
      return res;
    };

    const pg = takeWithFallback('pg', counts.pg, (t, x) => {
      const opts = shuf([x[2], x[3], x[4], x[5]]);
      return { id: uid(), cog: x[0], q: x[1], opts, ans: opts.indexOf(x[2]), materi: t.m, tp: t.tp };
    });
    const bs = takeWithFallback('bs', counts.bs, (t, x) => ({
      id: uid(), cog: x[0], q: x[1], ans: Boolean(x[2]), materi: t.m, tp: t.tp
    }));
    const jd = takeWithFallback('jd', counts.jd, (t, x) => ({
      id: uid(), cog: x[0], left: x[1], right: x[2], materi: t.m, tp: t.tp
    }), true);
    const isian = takeWithFallback('is', counts.isian, (t, x) => ({
      id: uid(), cog: x[0], q: x[1], ans: x[2], materi: t.m, tp: t.tp
    }));
    const uraian = takeWithFallback('ur', counts.uraian, (t, x) => ({
      id: uid(), cog: x[0], q: x[1], ans: x[2], materi: t.m, tp: t.tp
    }));

    const reqTot = counts.pg + counts.bs + counts.jd + counts.isian + counts.uraian;
    const gotTot = pg.length + bs.length + jd.length + isian.length + uraian.length;
    return { pg, bs, jd, isian, uraian, shortfall: Math.max(0, reqTot - gotTot) };
  }

  /* ---------------- GEMINI AI GENERATOR ---------------- */
  async function generateWithAI(meta, counts, selectedMateri, topikKhusus, komposisiKey, kesulitan) {
    const apiKey = $('apiKey').value.trim();
    const model = $('model').value.trim() || 'gemini-3.5-flash-lite';
    if (!apiKey) throw new Error('Masukkan Gemini API Key terlebih dahulu (gratis di Google AI Studio).');
    localStorage.setItem(STORE_KEY, apiKey);

    const comp = KOMPOSISI[komposisiKey] || KOMPOSISI.seimbang;
    const materiText = [...selectedMateri, ...(topikKhusus ? [topikKhusus] : [])].join(', ') || 'sesuai kurikulum kelas tersebut';
    const isEng = /inggris|english/i.test(meta.mapel);

    const prompt = `Anda adalah guru profesional di Indonesia. Buatlah soal ujian sekolah sesuai spesifikasi berikut:
- Kurikulum: ${meta.kurikulum === 'Merdeka' ? 'Kurikulum Merdeka' : 'Kurikulum 2013'}
- Jenjang & Kelas: ${meta.jenjang} Kelas ${meta.kelas} Semester ${meta.semester}
- Mata Pelajaran: ${meta.mapel}
- Materi / Topik: ${materiText}
- Tingkat kesulitan: ${kesulitan}
- Komposisi Level Kognitif Taksonomi Bloom: LOTS (C1-C2) sekitar ${Math.round(comp.lots * 100)}%, MOTS (C3) sekitar ${Math.round(comp.mots * 100)}%, HOTS (C4-C6, gunakan stimulus cerita/kasus singkat) sekitar ${Math.round(comp.hots * 100)}%.
- Bahasa soal: ${isEng ? 'Bahasa Inggris sesuai usia siswa' : 'Bahasa Indonesia baku, baik, dan ramah siswa'}.
- Jumlah soal TEPAT:
  * pg (Pilihan Ganda, 4 opsi tanpa awalan huruf A/B/C/D): ${counts.pg}
  * bs (Benar/Salah): ${counts.bs}
  * jd (Menjodohkan, kolom kanan harus unik): ${counts.jd}
  * isian (Isian singkat): ${counts.isian}
  * uraian (Uraian + pedoman jawaban): ${counts.uraian}

Kembalikan HANYA JSON valid dengan struktur persis seperti ini:
{
  "pg": [ { "cog": "C2", "materi": "...", "tp": "...", "q": "...", "opts": ["opsi1","opsi2","opsi3","opsi4"], "ans": 0 } ],
  "bs": [ { "cog": "C2", "materi": "...", "tp": "...", "q": "...", "ans": true } ],
  "jd": [ { "cog": "C1", "materi": "...", "tp": "...", "left": "...", "right": "..." } ],
  "isian": [ { "cog": "C2", "materi": "...", "tp": "...", "q": "... ....", "ans": "..." } ],
  "uraian": [ { "cog": "C4", "materi": "...", "tp": "...", "q": "...", "ans": "..." } ]
}
Pastikan setiap array jumlahnya tepat (boleh [] jika 0), faktual benar, dan nilai "ans" pada pg adalah indeks 0..3 jawaban yang benar.`;

    const schema = {
      type: 'OBJECT',
      properties: {
        pg: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              cog: { type: 'STRING' },
              materi: { type: 'STRING' },
              tp: { type: 'STRING' },
              q: { type: 'STRING' },
              opts: { type: 'ARRAY', items: { type: 'STRING' } },
              ans: { type: 'INTEGER' }
            },
            required: ['cog', 'materi', 'tp', 'q', 'opts', 'ans']
          }
        },
        bs: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              cog: { type: 'STRING' },
              materi: { type: 'STRING' },
              tp: { type: 'STRING' },
              q: { type: 'STRING' },
              ans: { type: 'BOOLEAN' }
            },
            required: ['cog', 'materi', 'tp', 'q', 'ans']
          }
        },
        jd: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              cog: { type: 'STRING' },
              materi: { type: 'STRING' },
              tp: { type: 'STRING' },
              left: { type: 'STRING' },
              right: { type: 'STRING' }
            },
            required: ['cog', 'materi', 'tp', 'left', 'right']
          }
        },
        isian: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              cog: { type: 'STRING' },
              materi: { type: 'STRING' },
              tp: { type: 'STRING' },
              q: { type: 'STRING' },
              ans: { type: 'STRING' }
            },
            required: ['cog', 'materi', 'tp', 'q', 'ans']
          }
        },
        uraian: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              cog: { type: 'STRING' },
              materi: { type: 'STRING' },
              tp: { type: 'STRING' },
              q: { type: 'STRING' },
              ans: { type: 'STRING' }
            },
            required: ['cog', 'materi', 'tp', 'q', 'ans']
          }
        }
      },
      required: ['pg', 'bs', 'jd', 'isian', 'uraian']
    };

    const fallbackModels = [...new Set([
      model,
      'gemini-3.5-flash-lite',
      'gemini-3.5-flash',
      'gemini-3-flash-preview',
      'gemini-3.1-flash-lite'
    ])];

    let parsed = null;
    let lastErr = null;
    let usedModel = model;

    for (let mi = 0; mi < fallbackModels.length && !parsed; mi++) {
      const curModel = fallbackModels[mi];
      if (mi > 0) setStatus(`⏳ Model ${fallbackModels[mi - 1]} sedang sibuk, otomatis mencoba ${curModel}...`);
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(curModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;

      for (let attempt = 0; attempt < 2; attempt++) {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: 'application/json',
              responseSchema: schema,
              maxOutputTokens: 16384,
              temperature: attempt === 0 ? 0.7 : 0.4
            }
          })
        });

        if (!res.ok) {
          let detail = '';
          try { const j = await res.json(); detail = j.error?.message || ''; } catch (_) {}
          if (res.status === 503 || res.status === 429 || res.status === 404) {
            lastErr = new Error(
              res.status === 503
                ? 'Server Gemini sedang sangat sibuk (503). Tunggu sebentar lalu klik Buat Soal lagi, atau pakai Bank Soal.'
                : res.status === 429
                  ? 'Kuota free tier Gemini sedang penuh (429). Tunggu 1 menit atau pakai Bank Soal dulu.'
                  : `Model ${curModel} tidak tersedia (404).`
            );
            break; // langsung pindah ke model cadangan berikutnya
          }
          if (res.status === 400 || res.status === 403) throw new Error('API Key tidak valid atau akses ditolak. ' + detail);
          throw new Error(`Gagal menghubungi Gemini (${res.status}). ${detail}`);
        }

        const data = await res.json();
        const cand = data.candidates?.[0];
        if (cand?.finishReason === 'MAX_TOKENS') {
          lastErr = new Error('Jawaban AI terlalu panjang sehingga terpotong. Coba kurangi jumlah soal per sekali buat.');
          continue;
        }
        const parts = cand?.content?.parts || [];
        const textPart = parts.find(p => p.text && !p.thought) || parts.find(p => p.text) || {};
        const rawText = (textPart.text || '').replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
        try {
          parsed = JSON.parse(rawText);
          usedModel = curModel;
          break;
        } catch (parseErr) {
          const mObj = rawText.match(/\{[\s\S]*\}/);
          if (mObj) {
            try { parsed = JSON.parse(mObj[0]); usedModel = curModel; break; } catch (_) {}
          }
          lastErr = new Error('Format respon AI kurang rapi, silakan klik "Buat Soal" sekali lagi.');
        }
      }
    }
    if (!parsed) throw lastErr || new Error('Gagal memproses hasil AI.');
    if (usedModel !== model) toast(`Berhasil dibuat memakai model cadangan: ${usedModel}`);

    const normCog = c => (/^C[1-6]$/.test(String(c || '').toUpperCase()) ? String(c).toUpperCase() : 'C2');
    const pg = (parsed.pg || []).map(x => {
      const opts = Array.isArray(x.opts) && x.opts.length >= 4 ? x.opts.slice(0, 4).map(String) : ['Opsi A', 'Opsi B', 'Opsi C', 'Opsi D'];
      const correct = opts[Number(x.ans)] ?? opts[0];
      const sh = shuf(opts);
      return { id: uid(), cog: normCog(x.cog), materi: x.materi || meta.mapel, tp: x.tp || '', q: String(x.q || ''), opts: sh, ans: Math.max(0, sh.indexOf(correct)) };
    });
    const bs = (parsed.bs || []).map(x => ({ id: uid(), cog: normCog(x.cog), materi: x.materi || meta.mapel, tp: x.tp || '', q: String(x.q || ''), ans: Boolean(x.ans) }));
    const jd = (parsed.jd || []).map(x => ({ id: uid(), cog: normCog(x.cog), materi: x.materi || meta.mapel, tp: x.tp || '', left: String(x.left || ''), right: String(x.right || '') }));
    const isian = (parsed.isian || []).map(x => ({ id: uid(), cog: normCog(x.cog), materi: x.materi || meta.mapel, tp: x.tp || '', q: String(x.q || ''), ans: String(x.ans || '') }));
    const uraian = (parsed.uraian || []).map(x => ({ id: uid(), cog: normCog(x.cog), materi: x.materi || meta.mapel, tp: x.tp || '', q: String(x.q || ''), ans: String(x.ans || '') }));

    return { pg, bs, jd, isian, uraian, shortfall: 0 };
  }

  /* ---------------- READ META & GENERATE ---------------- */
  function readMeta() {
    return {
      kurikulum: $('kurikulum').value,
      jenjang: $('jenjang').value,
      kelas: $('kelas').value,
      semester: $('semester').value,
      mapel: getActiveMapel(),
      mapelRaw: $('mapel').value,
      jenis: $('jenis').value,
      sekolah: $('sekolah').value.trim() || 'Nama Sekolah',
      tahun: $('tahun').value.trim() || '2026/2027',
      waktu: Number($('waktu').value) || 90,
      tanggal: $('tanggal').value,
      tempat: $('tempat').value.trim(),
      guru: $('guru').value.trim(),
      nipGuru: $('nipGuru').value.trim(),
      kepsek: $('kepsek').value.trim(),
      nipKepsek: $('nipKepsek').value.trim(),
      logo: state.logo || ''
    };
  }

  function readBobot() {
    return {
      pg: Number($('bPg').value) || 0,
      bs: Number($('bBs').value) || 0,
      jd: Number($('bJd').value) || 0,
      isian: Number($('bIsian').value) || 0,
      uraian: Number($('bUraian').value) || 0
    };
  }

  function readCounts() {
    return {
      pg: Math.max(0, Number($('nPg').value) || 0),
      bs: Math.max(0, Number($('nBs').value) || 0),
      jd: Math.max(0, Number($('nJd').value) || 0),
      isian: Math.max(0, Number($('nIsian').value) || 0),
      uraian: Math.max(0, Number($('nUraian').value) || 0)
    };
  }

  function makeJdOrder(len) {
    return shuf(Array.from({ length: len }, (_, i) => i));
  }

  async function handleGenerate(e) {
    if (e) e.preventDefault();
    const counts = readCounts();
    const total = counts.pg + counts.bs + counts.jd + counts.isian + counts.uraian;
    if (total <= 0) {
      setStatus('Jumlah soal minimal 1.', 'err');
      return;
    }

    const meta = readMeta();
    const sumber = document.querySelector('input[name="sumber"]:checked').value;
    const selectedMateri = getSelectedMateriNames();
    const komposisiKey = $('komposisi').value;
    const kesulitan = $('kesulitan').value;
    const urutan = $('urutan').value;
    const topikKhusus = $('topik').value.trim();

    if (sumber === 'bank' && meta.mapelRaw === 'Lainnya') {
      setStatus('Untuk mapel Lainnya, pilih sumber AI Gemini atau klik "Soal Manual".', 'err');
      return;
    }

    const btn = $('btnGen');
    btn.disabled = true;
    setStatus(sumber === 'ai' ? '⏳ Sedang menyusun soal dengan AI Gemini...' : '⏳ Menyusun paket soal...');

    try {
      const res = sumber === 'ai'
        ? await generateWithAI(meta, counts, selectedMateri, topikKhusus, komposisiKey, kesulitan)
        : buildFromBank(meta.jenjang, meta.kelas, meta.mapelRaw, selectedMateri, komposisiKey, kesulitan, counts, urutan);

      state.exam = {
        id: uid(),
        createdAt: new Date().toISOString(),
        meta,
        bobot: readBobot(),
        pg: res.pg,
        bs: res.bs,
        jd: res.jd,
        jdOrder: makeJdOrder(res.jd.length),
        isian: res.isian,
        uraian: res.uraian
      };

      renderAll();
      saveState();
      pushHistory(state.exam);

      const got = res.pg.length + res.bs.length + res.jd.length + res.isian.length + res.uraian.length;
      if (res.shortfall > 0) {
        setStatus(`✅ Dibuat ${got} soal (stok bank terpilih maksimal ${got}; tambah manual/AI jika perlu).`, 'ok');
      } else {
        setStatus(`✅ Berhasil membuat ${got} soal.`, 'ok');
      }
      toast(`Soal ${meta.mapel} (${got} soal) siap!`);
    } catch (err) {
      setStatus('❌ ' + (err.message || 'Terjadi kesalahan'), 'err');
    } finally {
      btn.disabled = false;
    }
  }

  /* ---------------- ACAK URUTAN & OPSI ---------------- */
  function nextPaket() {
    if (!state.exam) return toast('Buat soal terlebih dahulu!');
    const ex = state.exam;

    ex.pg = shuf(ex.pg).map(q => {
      const correctTxt = q.opts[q.ans];
      const newOpts = shuf(q.opts);
      return { ...q, opts: newOpts, ans: Math.max(0, newOpts.indexOf(correctTxt)) };
    });
    ex.bs = shuf(ex.bs);
    ex.jd = shuf(ex.jd);
    ex.jdOrder = makeJdOrder(ex.jd.length);
    ex.isian = shuf(ex.isian);
    ex.uraian = shuf(ex.uraian);

    renderAll();
    saveState();
    setStatus('✅ Urutan soal & opsi berhasil diacak.', 'ok');
    toast('Urutan soal & opsi berhasil diacak!');
  }

  /* ---------------- RENDER HELPERS ---------------- */
  function renderKop(ex, subtitle) {
    const m = ex.meta;
    return `
      <div class="kop">
        ${m.logo ? `<img class="kop-logo" src="${m.logo}" alt="Logo">` : ''}
        <div class="kop-text">
          <div class="kop-title">${esc(subtitle || m.jenis)}</div>
          <div class="kop-school">${esc(m.sekolah)}</div>
          <div class="kop-sub">Tahun Pelajaran ${esc(m.tahun)} · Semester ${esc(m.semester)} (${m.kurikulum === 'Merdeka' ? 'Kurikulum Merdeka' : 'Kurikulum 2013'})</div>
        </div>
      </div>`;
  }

  function renderMetaTable(ex, withStudentFields = true) {
    const m = ex.meta;
    const klsLbl = `${ROMAN_KLS[m.kelas] || m.kelas} (${m.jenjang})`;
    return `
      <div class="meta-wrap">
        <table class="meta-tbl">
          <tr>
            <td class="lbl">Mata Pelajaran</td><td class="sep">:</td><td><b>${esc(m.mapel)}</b></td>
            <td class="lbl">Hari / Tanggal</td><td class="sep">:</td><td>${esc(fmtDateID(m.tanggal))}</td>
          </tr>
          <tr>
            <td class="lbl">Kelas / Jenjang</td><td class="sep">:</td><td>${esc(klsLbl)}</td>
            <td class="lbl">Alokasi Waktu</td><td class="sep">:</td><td>${esc(m.waktu)} menit</td>
          </tr>
          ${withStudentFields ? `
          <tr>
            <td class="lbl">Nama Siswa</td><td class="sep">:</td><td>..........................................</td>
            <td class="lbl">No. Absen</td><td class="sep">:</td><td>....................</td>
          </tr>` : ''}
        </table>
        ${withStudentFields ? `<div class="nilai-box"><div class="nh">NILAI</div><div class="nb"></div></div>` : ''}
      </div>`;
  }

  function renderTtd(ex) {
    const m = ex.meta;
    const tglLine = `${m.tempat ? esc(m.tempat) + ', ' : ''}${esc(fmtDateShort(m.tanggal))}`;
    return `
      <div class="ttd-grid">
        <div class="ttd-box">
          <div>Mengetahui,</div>
          <div>Kepala Sekolah</div>
          <div class="ttd-space"></div>
          <div><b><u>${esc(m.kepsek || '........................................')}</u></b></div>
          <div>NIP. ${esc(m.nipKepsek || '................................')}</div>
        </div>
        <div class="ttd-box">
          <div>${tglLine}</div>
          <div>Guru Mata Pelajaran</div>
          <div class="ttd-space"></div>
          <div><b><u>${esc(m.guru || '........................................')}</u></b></div>
          <div>NIP. ${esc(m.nipGuru || '................................')}</div>
        </div>
      </div>`;
  }

  function renderBloomBar(ex) {
    const all = [...ex.pg, ...ex.bs, ...ex.jd, ...ex.isian, ...ex.uraian];
    const tot = all.length;
    let lots = 0, mots = 0, hots = 0;
    all.forEach(x => {
      const g = cogGroup(x.cog);
      if (g === 'lots') lots++;
      else if (g === 'mots') mots++;
      else hots++;
    });
    const pLots = tot ? Math.round((lots / tot) * 100) : 0;
    const pMots = tot ? Math.round((mots / tot) * 100) : 0;
    const pHots = tot ? Math.max(0, 100 - pLots - pMots) : 0;
    return `
      <div class="bloom-bar no-print">
        <b>Distribusi Level Kognitif (${tot} soal):</b>
        <span class="bloom-pill cog-lots">LOTS (C1–C2): ${lots} (${pLots}%)</span>
        <span class="bloom-pill cog-mots">MOTS (C3): ${mots} (${pMots}%)</span>
        <span class="bloom-pill cog-hots">HOTS (C4–C6): ${hots} (${pHots}%)</span>
      </div>`;
  }

  function renderQToolbar(type, idx, item, extraHtml = '') {
    const g = cogGroup(item.cog);
    return `
      <div class="q-tools no-print">
        <button type="button" class="cog-badge cog-${g}" data-act="cog" data-type="${type}" data-idx="${idx}" title="Klik untuk ganti level kognitif">${esc(item.cog)} · ${cogLabel(item.cog)}</button>
        <span class="mat-tag">${esc(item.materi || '')}</span>
        ${extraHtml}
        <span class="q-acts">
          <button type="button" class="icon-btn" data-act="swap" data-type="${type}" data-idx="${idx}" title="Ganti soal dari bank">🔄</button>
          ${type !== 'jd' ? `<button type="button" class="icon-btn" data-act="img" data-type="${type}" data-idx="${idx}" title="Tambah / ganti gambar">🖼️</button>` : ''}
          <button type="button" class="icon-btn" data-act="up" data-type="${type}" data-idx="${idx}" title="Geser naik">↑</button>
          <button type="button" class="icon-btn" data-act="down" data-type="${type}" data-idx="${idx}" title="Geser turun">↓</button>
          <button type="button" class="icon-btn del" data-act="del" data-type="${type}" data-idx="${idx}" title="Hapus soal">🗑️</button>
        </span>
      </div>`;
  }

  /* ---------------- RENDER TAB 1: LEMBAR SOAL ---------------- */
  function renderSoal(ex) {
    let secIdx = 0;
    const secHead = title => `<div class="sec-title">${ROMAN_SEC[secIdx++]}. ${title}</div>`;
    let html = renderKop(ex) + renderMetaTable(ex, true);
    html += `
      <div class="petunjuk">
        <b>PETUNJUK UMUM:</b>
        <ol>
          <li>Tulislah nama dan nomor absen pada tempat yang telah disediakan.</li>
          <li>Bacalah setiap soal dengan teliti sebelum menjawab.</li>
          <li>Kerjakan soal yang kamu anggap paling mudah terlebih dahulu.</li>
          <li>Periksa kembali jawabanmu sebelum diserahkan kepada Bapak/Ibu Guru.</li>
        </ol>
      </div>`;

    // I. PG
    if (ex.pg.length) {
      html += secHead('PILIHAN GANDA — Berilah tanda silang (X) pada huruf A, B, C, atau D pada jawaban yang paling benar!');
      ex.pg.forEach((q, i) => {
        const twoCol = q.opts.every(o => o.length <= 24);
        const keySel = `<select class="icon-btn" data-act="pgkey" data-idx="${i}" title="Kunci jawaban">${LETTERS.map((L, li) => `<option value="${li}" ${q.ans === li ? 'selected' : ''}>Kunci: ${L}</option>`).join('')}</select>`;
        html += `
          <div class="q-item">
            <div class="q-num">${i + 1}.</div>
            <div>
              ${renderQToolbar('pg', i, q, keySel)}
              <div class="q-text" contenteditable="true" data-edit="pg-q" data-idx="${i}">${esc(q.q)}</div>
              ${q.img ? `<img class="q-img" src="${q.img}" alt="Gambar soal">` : ''}
              <ul class="opts ${twoCol ? 'two-col' : ''}">
                ${q.opts.map((o, oi) => `<li><span>${LETTERS[oi]}.</span><span contenteditable="true" data-edit="pg-o" data-idx="${i}" data-oi="${oi}">${esc(o)}</span></li>`).join('')}
              </ul>
            </div>
          </div>`;
      });
    }

    // II. Benar / Salah
    if (ex.bs.length) {
      html += secHead('BENAR / SALAH — Berilah tanda centang (✓) pada kolom Benar (B) atau Salah (S) sesuai pernyataan!');
      html += `<table class="bs-tbl"><thead><tr><th style="width:38px">No</th><th>Pernyataan</th><th style="width:66px">Benar</th><th style="width:66px">Salah</th></tr></thead><tbody>`;
      ex.bs.forEach((q, i) => {
        const keyBtn = `<button type="button" class="icon-btn" data-act="bskey" data-idx="${i}" title="Klik ubah kunci">Kunci: ${q.ans ? 'Benar' : 'Salah'}</button>`;
        html += `
          <tr>
            <td class="c"><b>${i + 1}</b></td>
            <td>
              ${renderQToolbar('bs', i, q, keyBtn)}
              <div class="q-text" contenteditable="true" data-edit="bs-q" data-idx="${i}">${esc(q.q)}</div>
              ${q.img ? `<img class="q-img" src="${q.img}" alt="Gambar soal">` : ''}
            </td>
            <td class="c"></td><td class="c"></td>
          </tr>`;
      });
      html += `</tbody></table>`;
    }

    // III. Menjodohkan
    if (ex.jd.length) {
      if (!ex.jdOrder || ex.jdOrder.length !== ex.jd.length) ex.jdOrder = makeJdOrder(ex.jd.length);
      html += secHead('MENJODOHKAN — Pasangkan pernyataan di kolom kiri dengan jawaban yang tepat di kolom kanan!');
      html += `<table class="jd-tbl"><thead><tr><th style="width:36px">No</th><th>Pernyataan (Kolom A)</th><th style="width:52px">Jwb</th><th style="width:36px">Kode</th><th>Pilihan Jawaban (Kolom B)</th></tr></thead><tbody>`;
      ex.jd.forEach((q, i) => {
        const rightItem = ex.jd[ex.jdOrder[i]];
        const letter = String.fromCharCode(65 + i);
        html += `
          <tr>
            <td class="c"><b>${i + 1}</b></td>
            <td>
              ${renderQToolbar('jd', i, q)}
              <div class="q-text" contenteditable="true" data-edit="jd-l" data-idx="${i}">${esc(q.left)}</div>
            </td>
            <td class="c">( .... )</td>
            <td class="c"><b>${letter}</b></td>
            <td><div class="q-text" contenteditable="true" data-edit="jd-r" data-idx="${ex.jdOrder[i]}">${esc(rightItem ? rightItem.right : '')}</div></td>
          </tr>`;
      });
      html += `</tbody></table>`;
    }

    // IV. Isian
    if (ex.isian.length) {
      html += secHead('ISIAN SINGKAT — Isilah titik-titik di bawah ini dengan jawaban yang singkat dan tepat!');
      ex.isian.forEach((q, i) => {
        html += `
          <div class="q-item">
            <div class="q-num">${i + 1}.</div>
            <div>
              ${renderQToolbar('isian', i, q)}
              <div class="q-text" contenteditable="true" data-edit="isian-q" data-idx="${i}">${esc(q.q)}</div>
              ${q.img ? `<img class="q-img" src="${q.img}" alt="Gambar soal">` : ''}
            </div>
          </div>`;
      });
    }

    // V. Uraian
    if (ex.uraian.length) {
      html += secHead('URAIAN — Jawablah pertanyaan di bawah ini dengan jelas dan lengkap!');
      ex.uraian.forEach((q, i) => {
        html += `
          <div class="q-item">
            <div class="q-num">${i + 1}.</div>
            <div>
              ${renderQToolbar('uraian', i, q)}
              <div class="q-text" contenteditable="true" data-edit="uraian-q" data-idx="${i}">${esc(q.q)}</div>
              ${q.img ? `<img class="q-img" src="${q.img}" alt="Gambar soal">` : ''}
              <div class="uraian-lines"><div></div><div></div><div></div></div>
            </div>
          </div>`;
      });
    }

    $('paper-soal').innerHTML = html;
  }

  /* ---------------- RENDER TAB 2: KUNCI & SKOR ---------------- */
  function renderKunci(ex) {
    const b = ex.bobot;
    const sPg = ex.pg.length * b.pg;
    const sBs = ex.bs.length * b.bs;
    const sJd = ex.jd.length * b.jd;
    const sIs = ex.isian.length * b.isian;
    const sUr = ex.uraian.length * b.uraian;
    const sMax = sPg + sBs + sJd + sIs + sUr;

    let secIdx = 0;
    const secHead = title => `<div class="sec-title">${ROMAN_SEC[secIdx++]}. ${title}</div>`;
    let html = renderKop(ex, `KUNCI JAWABAN & PEDOMAN PENSKORAN — ${ex.meta.jenis}`) + renderMetaTable(ex, false) + renderBloomBar(ex);

    if (ex.pg.length) {
      html += secHead(`PILIHAN GANDA (Bobot ${b.pg} / soal)`);
      html += `<div class="kunci-pg-grid">`;
      ex.pg.forEach((q, i) => {
        html += `<div class="kunci-pg-cell"><span>${i + 1}.</span><b>${LETTERS[q.ans] || 'A'}</b></div>`;
      });
      html += `</div>`;
    }

    if (ex.bs.length) {
      html += secHead(`BENAR / SALAH (Bobot ${b.bs} / soal)`);
      html += `<table class="kunci-tbl"><thead><tr><th style="width:45px">No</th><th>Pernyataan</th><th style="width:90px">Kunci</th></tr></thead><tbody>`;
      ex.bs.forEach((q, i) => {
        html += `<tr><td class="c">${i + 1}</td><td>${esc(q.q)}</td><td class="c"><b>${q.ans ? 'Benar (B)' : 'Salah (S)'}</b></td></tr>`;
      });
      html += `</tbody></table>`;
    }

    if (ex.jd.length) {
      html += secHead(`MENJODOHKAN (Bobot ${b.jd} / soal)`);
      html += `<table class="kunci-tbl"><thead><tr><th style="width:45px">No</th><th>Kolom A</th><th style="width:65px">Kode</th><th>Pasangan Benar (Kolom B)</th></tr></thead><tbody>`;
      ex.jd.forEach((q, i) => {
        const pos = (ex.jdOrder || []).indexOf(i);
        const letter = pos >= 0 ? String.fromCharCode(65 + pos) : '-';
        html += `<tr><td class="c">${i + 1}</td><td>${esc(q.left)}</td><td class="c"><b>${letter}</b></td><td>${esc(q.right)}</td></tr>`;
      });
      html += `</tbody></table>`;
    }

    if (ex.isian.length) {
      html += secHead(`ISIAN SINGKAT (Bobot ${b.isian} / soal)`);
      html += `<table class="kunci-tbl"><thead><tr><th style="width:45px">No</th><th>Kunci Jawaban</th></tr></thead><tbody>`;
      ex.isian.forEach((q, i) => {
        html += `<tr><td class="c">${i + 1}</td><td><span contenteditable="true" data-edit="isian-a" data-idx="${i}">${esc(q.ans)}</span></td></tr>`;
      });
      html += `</tbody></table>`;
    }

    if (ex.uraian.length) {
      html += secHead(`URAIAN (Bobot maksimal ${b.uraian} / soal)`);
      html += `<table class="kunci-tbl"><thead><tr><th style="width:45px">No</th><th>Pedoman Jawaban</th><th style="width:70px">Skor Maks</th></tr></thead><tbody>`;
      ex.uraian.forEach((q, i) => {
        html += `<tr><td class="c">${i + 1}</td><td><span contenteditable="true" data-edit="uraian-a" data-idx="${i}">${esc(q.ans)}</span></td><td class="c">${b.uraian}</td></tr>`;
      });
      html += `</tbody></table>`;
    }

    // Rekap penskoran
    const rows = [
      ['Pilihan Ganda', ex.pg.length, b.pg, sPg],
      ['Benar / Salah', ex.bs.length, b.bs, sBs],
      ['Menjodohkan', ex.jd.length, b.jd, sJd],
      ['Isian Singkat', ex.isian.length, b.isian, sIs],
      ['Uraian', ex.uraian.length, b.uraian, sUr]
    ].filter(r => r[1] > 0);

    html += `
      <div class="sec-title">PEDOMAN PENSKORAN</div>
      <table class="kunci-tbl">
        <thead><tr><th>Bentuk Soal</th><th style="width:100px">Jumlah Soal</th><th style="width:110px">Bobot / Soal</th><th style="width:120px">Skor Maksimal</th></tr></thead>
        <tbody>
          ${rows.map(r => `<tr><td>${r[0]}</td><td class="c">${r[1]}</td><td class="c">${r[2]}</td><td class="c">${r[3]}</td></tr>`).join('')}
          <tr><td colspan="3" style="text-align:right"><b>Total Skor Maksimal</b></td><td class="c"><b>${sMax}</b></td></tr>
        </tbody>
      </table>
      <div class="rumus-box">
        <b>Rumus Nilai Akhir:</b> &nbsp; Nilai = (Skor Perolehan ÷ ${sMax || 100}) × 100
      </div>`;

    html += renderTtd(ex);
    $('paper-kunci').innerHTML = html;
  }

  /* ---------------- RENDER TAB 3: KISI-KISI ---------------- */
  function makeIndikator(item, bentuk) {
    const verb = COG_VERB[item.cog] || 'menjelaskan';
    const topic = (item.materi || 'materi pembelajaran').toLowerCase();
    const hasStimulus = (item.q || '').includes('\n') || (item.q || '').length > 120;
    const prefix = hasStimulus ? 'Disajikan stimulus/teks singkat, peserta didik dapat' : 'Peserta didik dapat';
    if (bentuk === 'Menjodohkan') return `Peserta didik dapat memasangkan konsep tentang ${topic} dengan tepat.`;
    if (bentuk === 'Benar/Salah') return `Peserta didik dapat menilai kebenaran pernyataan tentang ${topic}.`;
    return `${prefix} ${verb} konsep terkait ${topic} dengan tepat.`;
  }

  function renderKisi(ex) {
    const tpCol = ex.meta.kurikulum === 'Merdeka' ? 'Tujuan Pembelajaran (TP)' : 'Kompetensi Dasar (KD)';
    let html = renderKop(ex, `KISI-KISI PENULISAN SOAL — ${ex.meta.jenis}`) + renderMetaTable(ex, false) + renderBloomBar(ex);

    const rows = [];
    const pushRows = (arr, bentuk, secPrefix) => {
      arr.forEach((item, i) => {
        rows.push({
          materi: item.materi || ex.meta.mapel,
          tp: item.tp || `Peserta didik mampu memahami materi ${(item.materi || ex.meta.mapel).toLowerCase()}.`,
          indikator: makeIndikator(item, bentuk),
          cog: item.cog || 'C2',
          bentuk,
          nomor: `${secPrefix}${i + 1}`
        });
      });
    };
    pushRows(ex.pg, 'Pilihan Ganda', 'PG ');
    pushRows(ex.bs, 'Benar/Salah', 'B/S ');
    pushRows(ex.jd, 'Menjodohkan', 'JD ');
    pushRows(ex.isian, 'Isian Singkat', 'IS ');
    pushRows(ex.uraian, 'Uraian', 'UR ');

    html += `
      <table class="kisi-tbl">
        <thead>
          <tr>
            <th style="width:34px">No</th>
            <th style="width:15%">Materi</th>
            <th style="width:24%">${tpCol}</th>
            <th>Indikator Soal</th>
            <th style="width:92px">Level Kognitif</th>
            <th style="width:95px">Bentuk Soal</th>
            <th style="width:64px">No. Soal</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map((r, i) => `
            <tr>
              <td class="c">${i + 1}</td>
              <td>${esc(r.materi)}</td>
              <td>${esc(r.tp)}</td>
              <td>${esc(r.indikator)}</td>
              <td class="c"><b>${esc(r.cog)}</b><br><small>(${cogLabel(r.cog)})</small></td>
              <td class="c">${esc(r.bentuk)}</td>
              <td class="c"><b>${esc(r.nomor)}</b></td>
            </tr>`).join('')}
        </tbody>
      </table>`;

    html += renderTtd(ex);
    $('paper-kisi').innerHTML = html;
  }

  /* ---------------- RENDER TAB 4: LEMBAR JAWABAN (LJK) ---------------- */
  function renderLjk(ex) {
    let secIdx = 0;
    const secHead = title => `<div class="sec-title">${ROMAN_SEC[secIdx++]}. ${title}</div>`;
    let html = renderKop(ex, `LEMBAR JAWABAN SISWA — ${ex.meta.jenis}`) + renderMetaTable(ex, true);

    if (ex.pg.length) {
      html += secHead('PILIHAN GANDA — Silanglah (X) atau hitamkan huruf jawaban yang benar!');
      html += `<div class="ljk-grid">`;
      ex.pg.forEach((_, i) => {
        html += `<div class="ljk-row"><span class="ljk-num">${i + 1}.</span>${LETTERS.map(L => `<span class="ljk-bub">${L}</span>`).join('')}</div>`;
      });
      html += `</div>`;
    }

    if (ex.bs.length) {
      html += secHead('BENAR / SALAH — Berilah tanda centang (✓) pada B (Benar) atau S (Salah)!');
      html += `<div class="ljk-grid">`;
      ex.bs.forEach((_, i) => {
        html += `<div class="ljk-row"><span class="ljk-num">${i + 1}.</span><span class="ljk-bub">B</span><span class="ljk-bub">S</span></div>`;
      });
      html += `</div>`;
    }

    if (ex.jd.length) {
      html += secHead('MENJODOHKAN — Tuliskan kode huruf jawaban dari Kolom B!');
      html += `<div class="ljk-grid">`;
      ex.jd.forEach((_, i) => {
        html += `<div class="ljk-row"><span class="ljk-num">${i + 1}.</span><span>( ............ )</span></div>`;
      });
      html += `</div>`;
    }

    if (ex.isian.length) {
      html += secHead('ISIAN SINGKAT');
      ex.isian.forEach((_, i) => {
        html += `<div style="display:flex;gap:8px;margin-bottom:8px;"><b>${i + 1}.</b><div style="flex:1;border-bottom:1px dotted #333;"></div></div>`;
      });
    }

    if (ex.uraian.length) {
      html += secHead('URAIAN');
      ex.uraian.forEach((_, i) => {
        html += `<div style="margin-bottom:12px;"><b>${i + 1}.</b><div class="uraian-lines"><div></div><div></div><div></div></div></div>`;
      });
    }

    $('paper-ljk').innerHTML = html;
  }

  function renderAll() {
    if (!state.exam) return;
    renderSoal(state.exam);
    renderKunci(state.exam);
    renderKisi(state.exam);
    renderLjk(state.exam);
  }

  /* ---------------- INLINE EDIT & QUESTION ACTIONS ---------------- */
  function swapQuestion(type, idx) {
    const ex = state.exam;
    const m = ex.meta;
    const singleCounts = { pg: 0, bs: 0, jd: 0, isian: 0, uraian: 0 };
    singleCounts[type] = 1;
    const currentItem = ex[type][idx];
    const selectedMateri = currentItem?.materi ? [currentItem.materi] : getSelectedMateriNames();

    const fresh = buildFromBank(m.jenjang, m.kelas, m.mapelRaw || m.mapel, selectedMateri, 'seimbang', $('kesulitan').value, { ...singleCounts, [type]: 8 }, 'acak');
    const pool = fresh[type] || [];
    const existingSet = new Set(ex[type].map(x => x.q || x.left));
    const replacement = pool.find(x => !existingSet.has(x.q || x.left)) || pool[0];
    if (!replacement) return toast('Tidak ada soal pengganti lain di bank untuk materi ini.');

    ex[type][idx] = replacement;
    if (type === 'jd') ex.jdOrder = makeJdOrder(ex.jd.length);
    renderAll();
    saveState();
    toast('Soal berhasil diganti!');
  }

  function uploadQuestionImage(type, idx) {
    const ex = state.exam;
    const item = ex[type][idx];
    if (item.img && confirm('Soal ini sudah memiliki gambar. Klik OK untuk mengganti gambar, atau Cancel untuk menghapus gambar?')) {
      // fall through to pick new file
    } else if (item.img) {
      delete item.img;
      renderAll(); saveState();
      return toast('Gambar soal dihapus.');
    }
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'image/*';
    inp.onchange = () => {
      const f = inp.files?.[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        item.img = reader.result;
        renderAll(); saveState();
        toast('Gambar ditambahkan ke soal.');
      };
      reader.readAsDataURL(f);
    };
    inp.click();
  }

  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-act]');
    if (!btn || !state.exam) return;
    const act = btn.dataset.act;
    const type = btn.dataset.type;
    const idx = Number(btn.dataset.idx);
    const ex = state.exam;

    if (act === 'cog') {
      const item = ex[type][idx];
      const next = COG_LIST[(COG_LIST.indexOf(item.cog) + 1) % COG_LIST.length];
      item.cog = next;
      renderAll(); saveState();
    } else if (act === 'swap') {
      swapQuestion(type, idx);
    } else if (act === 'img') {
      uploadQuestionImage(type, idx);
    } else if (act === 'up' && idx > 0) {
      [ex[type][idx - 1], ex[type][idx]] = [ex[type][idx], ex[type][idx - 1]];
      if (type === 'jd') ex.jdOrder = makeJdOrder(ex.jd.length);
      renderAll(); saveState();
    } else if (act === 'down' && idx < ex[type].length - 1) {
      [ex[type][idx + 1], ex[type][idx]] = [ex[type][idx], ex[type][idx + 1]];
      if (type === 'jd') ex.jdOrder = makeJdOrder(ex.jd.length);
      renderAll(); saveState();
    } else if (act === 'del') {
      ex[type].splice(idx, 1);
      if (type === 'jd') ex.jdOrder = makeJdOrder(ex.jd.length);
      renderAll(); saveState();
      toast('Soal dihapus.');
    } else if (act === 'bskey') {
      ex.bs[idx].ans = !ex.bs[idx].ans;
      renderAll(); saveState();
    }
  });

  document.addEventListener('change', e => {
    const el = e.target.closest('[data-act="pgkey"]');
    if (!el || !state.exam) return;
    state.exam.pg[Number(el.dataset.idx)].ans = Number(el.value);
    renderKunci(state.exam);
    saveState();
  });

  document.addEventListener('input', e => {
    const el = e.target.closest('[data-edit]');
    if (!el || !state.exam) return;
    const kind = el.dataset.edit;
    const idx = Number(el.dataset.idx);
    const val = el.innerText;
    const ex = state.exam;

    if (kind === 'pg-q') ex.pg[idx].q = val;
    else if (kind === 'pg-o') ex.pg[idx].opts[Number(el.dataset.oi)] = val;
    else if (kind === 'bs-q') ex.bs[idx].q = val;
    else if (kind === 'jd-l') ex.jd[idx].left = val;
    else if (kind === 'jd-r') ex.jd[idx].right = val;
    else if (kind === 'isian-q') ex.isian[idx].q = val;
    else if (kind === 'isian-a') ex.isian[idx].ans = val;
    else if (kind === 'uraian-q') ex.uraian[idx].q = val;
    else if (kind === 'uraian-a') ex.uraian[idx].ans = val;

    if (kind.endsWith('-q') || kind.startsWith('jd-')) {
      renderKunci(ex);
      renderKisi(ex);
    }
    saveState();
  });

  /* ---------------- MODAL: TAMBAH SOAL MANUAL ---------------- */
  function openModal(html) {
    $('modalBody').innerHTML = html;
    $('modal').classList.remove('hidden');
  }
  function closeModal() {
    $('modal').classList.add('hidden');
  }

  function openManualModal() {
    if (!state.exam) {
      state.exam = {
        id: uid(), createdAt: new Date().toISOString(),
        meta: readMeta(), bobot: readBobot(),
        pg: [], bs: [], jd: [], jdOrder: [], isian: [], uraian: []
      };
    }
    openModal(`
      <h3>➕ Tambah Soal Manual</h3>
      <form id="manualForm">
        <div class="row2">
          <label>Bentuk Soal
            <select id="mType">
              <option value="pg">Pilihan Ganda</option>
              <option value="bs">Benar / Salah</option>
              <option value="jd">Menjodohkan</option>
              <option value="isian">Isian Singkat</option>
              <option value="uraian">Uraian</option>
            </select>
          </label>
          <label>Level Kognitif
            <select id="mCog">
              <option value="C1">C1 — Mengingat (LOTS)</option>
              <option value="C2" selected>C2 — Memahami (LOTS)</option>
              <option value="C3">C3 — Menerapkan (MOTS)</option>
              <option value="C4">C4 — Menganalisis (HOTS)</option>
              <option value="C5">C5 — Mengevaluasi (HOTS)</option>
              <option value="C6">C6 — Mencipta (HOTS)</option>
            </select>
          </label>
        </div>
        <label>Materi <input id="mMateri" placeholder="mis. Ekosistem / Pecahan" value="${esc(state.exam.meta.mapel)}"></label>
        <label>Tujuan Pembelajaran / KD (untuk kisi-kisi) <input id="mTp" placeholder="Peserta didik mampu ..."></label>
        <div id="mFields"></div>
        <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px;">
          <button type="button" class="btn ghost" data-close>Batal</button>
          <button type="submit" class="btn primary">Simpan Soal</button>
        </div>
      </form>
    `);

    const renderFields = () => {
      const t = $('mType').value;
      const box = $('mFields');
      if (t === 'pg') {
        box.innerHTML = `
          <label>Pertanyaan <textarea id="mQ" rows="3" required placeholder="Tulis pertanyaan..."></textarea></label>
          <div class="row2">
            <label>Opsi A <input id="mO0" required></label>
            <label>Opsi B <input id="mO1" required></label>
          </div>
          <div class="row2">
            <label>Opsi C <input id="mO2" required></label>
            <label>Opsi D <input id="mO3" required></label>
          </div>
          <label>Kunci Jawaban
            <select id="mAns"><option value="0">A</option><option value="1">B</option><option value="2">C</option><option value="3">D</option></select>
          </label>`;
      } else if (t === 'bs') {
        box.innerHTML = `
          <label>Pernyataan <textarea id="mQ" rows="3" required></textarea></label>
          <label>Kunci <select id="mAns"><option value="true">Benar</option><option value="false">Salah</option></select></label>`;
      } else if (t === 'jd') {
        box.innerHTML = `
          <label>Pernyataan (Kolom Kiri) <input id="mLeft" required></label>
          <label>Pasangan Benar (Kolom Kanan) <input id="mRight" required></label>`;
      } else {
        box.innerHTML = `
          <label>Pertanyaan <textarea id="mQ" rows="3" required></textarea></label>
          <label>Kunci / Pedoman Jawaban <textarea id="mAns" rows="2" required></textarea></label>`;
      }
    };
    $('mType').onchange = renderFields;
    renderFields();

    $('manualForm').onsubmit = ev => {
      ev.preventDefault();
      const t = $('mType').value;
      const base = {
        id: uid(),
        cog: $('mCog').value,
        materi: $('mMateri').value.trim() || state.exam.meta.mapel,
        tp: $('mTp').value.trim() || `Peserta didik mampu memahami materi ${$('mMateri').value.trim() || state.exam.meta.mapel}.`
      };
      if (t === 'pg') {
        state.exam.pg.push({ ...base, q: $('mQ').value.trim(), opts: [$('mO0').value.trim(), $('mO1').value.trim(), $('mO2').value.trim(), $('mO3').value.trim()], ans: Number($('mAns').value) });
      } else if (t === 'bs') {
        state.exam.bs.push({ ...base, q: $('mQ').value.trim(), ans: $('mAns').value === 'true' });
      } else if (t === 'jd') {
        state.exam.jd.push({ ...base, left: $('mLeft').value.trim(), right: $('mRight').value.trim() });
        state.exam.jdOrder = makeJdOrder(state.exam.jd.length);
      } else if (t === 'isian') {
        state.exam.isian.push({ ...base, q: $('mQ').value.trim(), ans: $('mAns').value.trim() });
      } else {
        state.exam.uraian.push({ ...base, q: $('mQ').value.trim(), ans: $('mAns').value.trim() });
      }
      renderAll(); saveState(); closeModal();
      toast('Soal manual berhasil ditambahkan!');
    };
  }

  /* ---------------- MODAL: RIWAYAT ---------------- */
  function loadHistory() {
    try { return JSON.parse(localStorage.getItem(STORE_HIST) || '[]'); } catch (_) { return []; }
  }
  function saveHistory(list) {
    try { localStorage.setItem(STORE_HIST, JSON.stringify(list.slice(0, 20))); } catch (_) {}
  }
  function pushHistory(ex) {
    const list = loadHistory().filter(x => x.id !== ex.id);
    list.unshift(JSON.parse(JSON.stringify(ex)));
    saveHistory(list);
  }

  function openRiwayatModal() {
    const list = loadHistory();
    if (!list.length) {
      openModal('<h3>🕘 Riwayat Paket Soal</h3><p style="color:#64748b">Belum ada riwayat soal tersimpan.</p>');
      return;
    }
    const items = list.map((ex, i) => {
      const tot = (ex.pg?.length || 0) + (ex.bs?.length || 0) + (ex.jd?.length || 0) + (ex.isian?.length || 0) + (ex.uraian?.length || 0);
      const dt = new Date(ex.createdAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
      return `
        <div class="riwayat-item">
          <div>
            <b>${esc(ex.meta.mapel)} — Kelas ${esc(ex.meta.kelas)} (${esc(ex.meta.jenjang)})</b>
            <small>${esc(ex.meta.jenis)} · ${tot} soal · ${esc(dt)}</small>
          </div>
          <div style="display:flex;gap:5px;flex-shrink:0;">
            <button type="button" class="btn mini primary" data-hopen="${i}">Buka</button>
            <button type="button" class="btn mini ghost" data-hdel="${i}">🗑️</button>
          </div>
        </div>`;
    }).join('');
    openModal(`<h3>🕘 Riwayat Paket Soal</h3>${items}`);

    $('modalBody').onclick = ev => {
      const op = ev.target.closest('[data-hopen]');
      const dl = ev.target.closest('[data-hdel]');
      if (op) {
        state.exam = list[Number(op.dataset.hopen)];
        renderAll(); saveState(); closeModal();
        toast('Paket soal dari riwayat berhasil dibuka.');
      } else if (dl) {
        list.splice(Number(dl.dataset.hdel), 1);
        saveHistory(list);
        openRiwayatModal();
      }
    };
  }

  /* ---------------- PRINT & EXPORT WORD ---------------- */
  function printActive() {
    if (!state.exam) return toast('Buat soal terlebih dahulu!');
    let styleEl = document.getElementById('dynamic-page-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'dynamic-page-style';
      document.head.appendChild(styleEl);
    }
    const orient = state.tab === 'kisi' ? 'A4 landscape' : 'A4 portrait';
    styleEl.textContent = `@page { size: ${orient}; margin: 14mm; }`;
    window.print();
  }

  function cleanHtmlForWord(el) {
    const clone = el.cloneNode(true);
    clone.querySelectorAll('.no-print, .q-tools, .q-acts').forEach(n => n.remove());
    clone.querySelectorAll('[contenteditable]').forEach(n => n.removeAttribute('contenteditable'));
    return clone.innerHTML;
  }

  function downloadWord(mode) {
    if (!state.exam) return;
    const ex = state.exam;
    const safeName = `${ex.meta.jenis}_${ex.meta.mapel}_Kls${ex.meta.kelas}`.replace(/[^\w-]+/g, '_');

    let bodyHtml = '';
    let landscape = false;
    if (mode === 'active') {
      bodyHtml = cleanHtmlForWord($(`paper-${state.tab}`));
      landscape = state.tab === 'kisi';
    } else {
      bodyHtml =
        cleanHtmlForWord($('paper-soal')) +
        '<br clear="all" style="page-break-before:always">' +
        cleanHtmlForWord($('paper-kunci')) +
        '<br clear="all" style="page-break-before:always">' +
        cleanHtmlForWord($('paper-kisi')) +
        '<br clear="all" style="page-break-before:always">' +
        cleanHtmlForWord($('paper-ljk'));
    }

    const doc = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8">
<style>
  @page { size: ${landscape ? '29.7cm 21cm' : '21cm 29.7cm'}; margin: 1.5cm; }
  body { font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.4; color: #000; }
  .kop { text-align: center; border-bottom: 3px double #000; padding-bottom: 6px; margin-bottom: 10px; }
  .kop-logo { width: 58px; height: 58px; }
  .kop-title { font-weight: bold; font-size: 13pt; text-transform: uppercase; }
  .kop-school { font-weight: bold; font-size: 14pt; text-transform: uppercase; }
  .kop-sub { font-size: 11pt; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
  .meta-tbl td { padding: 2px 4px; border: none; font-size: 11pt; }
  .bs-tbl th, .bs-tbl td, .jd-tbl th, .jd-tbl td, .kisi-tbl th, .kisi-tbl td, .kunci-tbl th, .kunci-tbl td { border: 1px solid #000; padding: 4px 6px; vertical-align: top; }
  th { background: #eeeeee; text-align: center; }
  .c { text-align: center; }
  .petunjuk { border: 1px solid #000; padding: 6px 10px; margin-bottom: 10px; font-size: 10.5pt; }
  .sec-title { font-weight: bold; margin: 12px 0 6px; }
  .q-item { margin-bottom: 8px; }
  .q-num { font-weight: bold; float: left; width: 24px; }
  .q-text { white-space: pre-wrap; }
  .opts { list-style: none; margin: 3px 0 0 24px; padding: 0; }
  .uraian-lines div { border-bottom: 1px dotted #555; height: 22px; }
  .kunci-pg-cell { display: inline-block; width: 18%; border: 1px solid #999; padding: 3px 6px; margin: 2px; }
  .rumus-box { border: 1px solid #000; padding: 6px 10px; margin-top: 8px; }
  .ttd-grid { width: 100%; margin-top: 24px; }
  .ttd-box { display: inline-block; width: 48%; text-align: center; vertical-align: top; }
  .ttd-space { height: 55px; }
  .ljk-bub { display: inline-block; border: 1px solid #000; border-radius: 50%; width: 20px; height: 20px; text-align: center; margin-right: 6px; }
</style>
</head>
<body>${bodyHtml}</body></html>`;

    const blob = new Blob(['\ufeff', doc], { type: 'application/msword;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${safeName}_${mode === 'active' ? state.tab : 'LENGKAP'}.doc`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    toast('File Word (.doc) sedang diunduh!');
  }

  function openWordModal() {
    if (!state.exam) return toast('Buat soal terlebih dahulu!');
    const tabNames = { soal: 'Lembar Soal', kunci: 'Kunci & Skor', kisi: 'Kisi-kisi', ljk: 'Lembar Jawaban' };
    openModal(`
      <h3>📄 Unduh Dokumen Microsoft Word (.doc)</h3>
      <p style="color:#475569;margin-top:0">Pilih dokumen yang ingin diunduh. File dapat langsung dibuka dan diedit ulang di Microsoft Word atau WPS Office.</p>
      <div style="display:flex;flex-direction:column;gap:8px;margin-top:12px;">
        <button type="button" class="btn primary" id="dlActive">📄 Unduh Tab Aktif Saja (${tabNames[state.tab]})</button>
        <button type="button" class="btn accent" id="dlAll">📦 Unduh Paket Lengkap (Soal + Kunci + Kisi-kisi + LJK)</button>
      </div>
    `);
    $('dlActive').onclick = () => { downloadWord('active'); closeModal(); };
    $('dlAll').onclick = () => { downloadWord('all'); closeModal(); };
  }

  /* ---------------- PERSISTENCE ---------------- */
  function saveState() {
    try {
      localStorage.setItem(STORE_STATE, JSON.stringify({
        logo: state.logo,
        exam: state.exam
      }));
    } catch (_) {}
  }

  function syncMetaLive() {
    if (!state.exam) return;
    state.exam.meta = readMeta();
    state.exam.bobot = readBobot();
    renderAll();
    saveState();
  }

  /* ---------------- INIT & EVENT BINDING ---------------- */
  function init() {
    // Today date default
    const today = new Date().toISOString().slice(0, 10);
    $('tanggal').value = today;

    // Restore saved API key & auto-save on input
    const savedKey = localStorage.getItem(STORE_KEY);
    if (savedKey) $('apiKey').value = savedKey;
    $('apiKey').addEventListener('input', () => {
      const k = $('apiKey').value.trim();
      if (k) localStorage.setItem(STORE_KEY, k);
      else localStorage.removeItem(STORE_KEY);
    });

    populateJenis(false);
    populateKelas(false);
    populateMapel(false);
    updateTotal();

    // Cascade selects
    $('kurikulum').onchange = () => { populateJenis(true); populateMapel(true); syncMetaLive(); };
    $('jenjang').onchange = () => { populateKelas(false); populateMapel(false); };
    $('kelas').onchange = () => populateMateri();
    $('mapel').onchange = () => toggleMapelLain();

    // Live meta updates (header changes apply immediately to preview)
    ['jenis', 'sekolah', 'tahun', 'waktu', 'tanggal', 'semester', 'tempat', 'guru', 'nipGuru', 'kepsek', 'nipKepsek', 'mapelLain', 'bPg', 'bBs', 'bJd', 'bIsian', 'bUraian']
      .forEach(id => $(id).addEventListener('input', syncMetaLive));

    // Counts live total
    ['nPg', 'nBs', 'nJd', 'nIsian', 'nUraian'].forEach(id => $(id).addEventListener('input', updateTotal));

    // Materi select all / none
    $('mAll').onclick = () => document.querySelectorAll('#materiList input').forEach(c => { c.checked = true; });
    $('mNone').onclick = () => document.querySelectorAll('#materiList input').forEach(c => { c.checked = false; });

    // Sumber radio
    document.querySelectorAll('input[name="sumber"]').forEach(r => {
      r.onchange = () => $('aiBox').classList.toggle('hidden', r.value !== 'ai' || !r.checked);
    });

    // Logo upload
    $('logoFile').onchange = e => {
      const f = e.target.files?.[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => { state.logo = reader.result; syncMetaLive(); toast('Logo sekolah dipasang.'); };
      reader.readAsDataURL(f);
    };
    $('logoHapus').onclick = () => { state.logo = ''; $('logoFile').value = ''; syncMetaLive(); toast('Logo dihapus.'); };

    // Tabs
    const tabHints = {
      soal: '💡 Klik teks soal untuk mengedit langsung · klik label <b>C1–C6</b> untuk ubah level kognitif · arahkan kursor ke soal untuk ganti/gambar/hapus',
      kunci: '💡 Klik kunci isian/uraian untuk mengedit langsung · ubah bobot skor di panel kiri untuk memperbarui rumus nilai otomatis',
      kisi: '💡 Kisi-kisi dibuat otomatis dari soal aktif (format A4 Landscape) · istilah TP/KD otomatis menyesuaikan pilihan Kurikulum Merdeka / K13',
      ljk: '💡 Lembar Jawaban Siswa (LJK) siap cetak mengikuti jumlah dan bentuk soal pada paket aktif'
    };
    document.querySelectorAll('.tab').forEach(t => {
      t.onclick = () => {
        state.tab = t.dataset.tab;
        document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b === t));
        document.querySelectorAll('.paper').forEach(p => p.classList.toggle('hidden', p.dataset.tab !== state.tab));
        $('tabHint').innerHTML = tabHints[state.tab] || '';
      };
    });

    // Main actions
    $('form').onsubmit = handleGenerate;
    $('btnPaket').onclick = nextPaket;
    $('btnManual').onclick = openManualModal;
    $('btnRiwayat').onclick = openRiwayatModal;
    $('btnPrint').onclick = printActive;
    $('btnWord').onclick = openWordModal;

    // Modal close
    $('modal').onclick = e => { if (e.target === $('modal') || e.target.closest('[data-close]')) closeModal(); };
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

    // Restore last exam or auto-generate first sample immediately
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_STATE) || 'null');
      if (saved?.exam) {
        state.logo = saved.logo || '';
        state.exam = saved.exam;
        renderAll();
        setStatus('✅ Paket soal terakhir dimuat otomatis.', 'ok');
        return;
      }
    } catch (_) {}

    // Auto generate initial exam so preview isn't empty on first open!
    handleGenerate();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
