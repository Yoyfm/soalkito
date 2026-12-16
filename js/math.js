/* ==========================================================
   GENERATOR SOAL MATEMATIKA SD–SMP (acak, tak terbatas)
   Item: { k:[kelas], m:'materi', c:'C3', s:true(cerita), g: L => {...} }
   g(L) -> { q, a, d?, pre?, suf?, ex? }   L = 1 (mudah) .. 3 (sulit)
   ========================================================== */
(function () {
  const R = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const P = arr => arr[Math.floor(Math.random() * arr.length)];
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const lcm = (a, b) => (a * b) / gcd(a, b);
  const N = n => n.toLocaleString('id-ID', { maximumFractionDigits: 3 });
  const neg = n => (n < 0 ? `(${N(n)})` : N(n));
  const shuf = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const frac = (n, d) => {
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d) || 1; n /= g; d /= g;
    if (d === 1) return String(n);
    if (Math.abs(n) > d) { const s = n < 0 ? '−' : ''; n = Math.abs(n); const w = Math.floor(n / d); return `${s}${w} ${n - w * d}/${d}`; }
    return `${n < 0 ? '−' : ''}${Math.abs(n)}/${d}`;
  };
  const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻' };
  const sup = n => String(n).split('').map(c => SUP[c] || c).join('');
  // suku aljabar: term(3,'x') -> "3x", term(-1,'y') -> "− y"
  const term = (c, v, first) => {
    if (c === 0) return '';
    const s = c < 0 ? '−' : '+', a = Math.abs(c), body = (a === 1 && v ? '' : a) + v;
    return first ? (c < 0 ? '−' : '') + body : ` ${s} ${body}`;
  };
  const expr = parts => { let out = '', first = true; parts.forEach(([c, v]) => { const t = term(c, v, first); if (t) { out += t; first = false; } }); return out || '0'; };
  const NM = ['Andi', 'Siti', 'Budi', 'Rina', 'Dodi', 'Ayu', 'Rahmat', 'Putri', 'Fajar', 'Nisa', 'Lina', 'Hendra'];

  const MATH = [
    /* ---------------- KELAS 1 ---------------- */
    { k: [1], m: 'Penjumlahan', c: 'C3', g: L => { const a = R(1, 9 + L), b = R(1, Math.min(10, 20 - a)); return { q: `${a} + ${b} = ....`, a: a + b }; } },
    { k: [1], m: 'Penjumlahan', c: 'C3', g: L => { const a = R(2, 9), b = R(2, 9), c = R(1, 5); return { q: `${a} + ${b} + ${c} = ....`, a: a + b + c }; } },
    { k: [1], m: 'Pengurangan', c: 'C3', g: L => { const a = R(8, 20), b = R(1, a - 1); return { q: `${a} − ${b} = ....`, a: a - b }; } },
    { k: [1], m: 'Bilangan sampai 100', c: 'C1', g: L => { const n = R(5, 30 * L); return { q: `Bilangan sesudah ${n} adalah ....`, a: n + 1, d: [n - 1, n + 2, n + 10] }; } },
    { k: [1], m: 'Bilangan sampai 100', c: 'C1', g: L => { const n = R(5, 30 * L); return { q: `Bilangan sebelum ${n} adalah ....`, a: n - 1, d: [n + 1, n - 2, n - 10] }; } },
    { k: [1], m: 'Bilangan sampai 100', c: 'C2', g: L => { const t = R(2, 9), s = R(1, 9); return { q: `${t} puluhan dan ${s} satuan adalah bilangan ....`, a: t * 10 + s, d: [s * 10 + t, t + s, t * 10] }; } },
    { k: [1], m: 'Penjumlahan', c: 'C3', s: 1, g: L => { const nm = P(NM), a = R(3, 10), b = R(2, 9); return { q: `${nm} mempunyai ${a} permen. Ibu memberi ${b} permen lagi. Jumlah permen ${nm} sekarang adalah ....`, a: a + b, suf: ' permen', ex: `${a} + ${b} = ${a + b}. Jadi, permen ${nm} sekarang ada ${a + b}.` }; } },
    { k: [1], m: 'Pengurangan', c: 'C3', s: 1, g: L => { const a = R(10, 20), b = R(2, 9); return { q: `Di atas pohon ada ${a} ekor burung. Sebanyak ${b} ekor burung terbang. Burung yang masih di pohon ada ....`, a: a - b, suf: ' ekor', ex: `${a} − ${b} = ${a - b}. Jadi, burung yang masih di pohon ada ${a - b} ekor.` }; } },
    { k: [1], m: 'Penjumlahan', c: 'C3', s: 1, g: L => { const nm = P(NM), a = R(4, 9), b = R(3, 9); return { q: `${nm} memetik ${a} buah jambu, lalu memetik lagi ${b} buah. Banyak jambu yang dipetik ${nm} adalah ....`, a: a + b, suf: ' buah', ex: `${a} + ${b} = ${a + b}. Jadi, jambu yang dipetik ada ${a + b} buah.` }; } },

    /* ---------------- KELAS 2 ---------------- */
    { k: [2], m: 'Penjumlahan & Pengurangan', c: 'C3', g: L => { const a = R(11, 40 + L * 10), b = R(10, 39); return { q: `${a} + ${b} = ....`, a: a + b }; } },
    { k: [2], m: 'Penjumlahan & Pengurangan', c: 'C3', g: L => { const a = R(40, 99), b = R(11, a - 5); return { q: `${a} − ${b} = ....`, a: a - b }; } },
    { k: [2], m: 'Perkalian', c: 'C3', g: L => { const a = R(2, 5), b = R(2, 10); return { q: `${a} × ${b} = ....`, a: a * b, d: [a + b, a * b + a, a * b - b] }; } },
    { k: [2], m: 'Nilai Tempat', c: 'C2', g: L => { let n; do { n = R(12, 98); } while (n % 10 === Math.floor(n / 10) || n % 10 === 0); const t = Math.floor(n / 10), s = n % 10, askT = Math.random() < 0.5; return { q: `Nilai tempat angka ${askT ? t : s} pada bilangan ${n} adalah ....`, a: askT ? 'puluhan' : 'satuan', d: [askT ? 'satuan' : 'puluhan', 'ratusan', 'ribuan'] }; } },
    { k: [2], m: 'Membandingkan Bilangan', c: 'C2', g: L => { const a = R(20, 99); let b; do { b = R(20, 99); } while (b === a); return { q: `Tanda yang tepat untuk mengisi ${a} .... ${b} adalah ....`, a: a > b ? '>' : '<', d: [a > b ? '<' : '>', '=', '+'] }; } },
    { k: [2], m: 'Perkalian', c: 'C3', s: 1, g: L => { const a = R(3, 5), b = R(4, 10); return { q: `Ibu membeli ${a} kotak kue. Setiap kotak berisi ${b} kue. Jumlah semua kue adalah ....`, a: a * b, suf: ' kue', d: [a + b, a * b + b], ex: `${a} × ${b} = ${a * b}. Jadi, jumlah semua kue ada ${a * b}.` }; } },
    { k: [2], m: 'Penjumlahan & Pengurangan', c: 'C3', s: 1, g: L => { const nm = P(NM), a = R(25, 60), b = R(10, 24); return { q: `${nm} mempunyai ${a} kelereng. Sebanyak ${b} kelereng diberikan kepada adiknya. Sisa kelereng ${nm} adalah ....`, a: a - b, suf: ' kelereng', ex: `${a} − ${b} = ${a - b}. Jadi, sisa kelereng ${nm} ada ${a - b}.` }; } },
    { k: [2], m: 'Penjumlahan & Pengurangan', c: 'C3', s: 1, g: L => { const a = R(20, 50), b = R(15, 45); return { q: `Di perpustakaan ada ${a} buku cerita dan ${b} buku pelajaran. Jumlah seluruh buku adalah ....`, a: a + b, suf: ' buku', ex: `${a} + ${b} = ${a + b}. Jadi, jumlah seluruh buku ada ${a + b}.` }; } },

    /* ---------------- KELAS 3 ---------------- */
    { k: [3], m: 'Perkalian & Pembagian', c: 'C3', g: L => { const a = R(2, 10), b = R(2, 10); return { q: `${a} × ${b} = ....`, a: a * b, d: [a + b, (a + 1) * b, a * (b - 1)] }; } },
    { k: [3], m: 'Perkalian & Pembagian', c: 'C3', g: L => { const b = R(2, 10), c = R(2, 10); return { q: `${b * c} : ${b} = ....`, a: c }; } },
    { k: [3], m: 'Bilangan sampai 1.000', c: 'C3', g: L => { const a = R(100, 500), b = R(100, 450); return { q: `${a} + ${b} = ....`, a: a + b }; } },
    { k: [3], m: 'Bilangan sampai 1.000', c: 'C3', g: L => { const a = R(400, 999), b = R(100, a - 50); return { q: `${a} − ${b} = ....`, a: a - b }; } },
    { k: [3], m: 'Keliling Bangun Datar', c: 'C3', g: L => { const s = R(5, 15); return { q: `Keliling persegi dengan panjang sisi ${s} cm adalah ....`, a: 4 * s, suf: ' cm', d: [s * s, 2 * s, 3 * s] }; } },
    { k: [3], m: 'Pengukuran Panjang', c: 'C2', g: L => { const m = R(2, 9); return { q: `${m} meter = .... cm`, a: m * 100, d: [m * 10, m * 1000, m + 100] }; } },
    { k: [3], m: 'Perkalian & Pembagian', c: 'C3', s: 1, g: L => { const b = R(3, 8), c = R(3, 9); return { q: `Sebanyak ${b * c} buku dibagikan sama banyak kepada ${b} siswa. Setiap siswa mendapat ....`, a: c, suf: ' buku', ex: `${b * c} : ${b} = ${c}. Jadi, setiap siswa mendapat ${c} buku.` }; } },
    { k: [3], m: 'Perkalian & Pembagian', c: 'C3', s: 1, g: L => { const a = R(4, 9), b = R(6, 12); return { q: `Sebuah kelas memiliki ${a} baris meja. Setiap baris ada ${b} meja. Jumlah seluruh meja adalah ....`, a: a * b, suf: ' meja', d: [a + b], ex: `${a} × ${b} = ${a * b}. Jadi, jumlah seluruh meja ada ${a * b}.` }; } },
    { k: [3], m: 'Uang', c: 'C3', s: 1, g: L => { const nm = P(NM), p = R(2, 9) * 500, n = R(2, 5); return { q: `${nm} membeli ${n} pensil. Harga satu pensil Rp${N(p)}. Uang yang harus dibayar ${nm} adalah ....`, a: p * n, pre: 'Rp', ex: `${n} × Rp${N(p)} = Rp${N(p * n)}. Jadi, uang yang harus dibayar Rp${N(p * n)}.` }; } },
    { k: [3], m: 'Uang', c: 'C4', s: 1, g: L => { const nm = P(NM), uang = P([10000, 20000]), a = R(3, 8) * 500, b = R(2, 6) * 500; return { q: `${nm} membawa uang Rp${N(uang)}. Ia membeli buku tulis seharga Rp${N(a)} dan pulpen seharga Rp${N(b)}. Sisa uang ${nm} adalah ....`, a: uang - a - b, pre: 'Rp', d: [a + b, uang - a, uang - b], ex: `Belanja = Rp${N(a)} + Rp${N(b)} = Rp${N(a + b)}. Sisa = Rp${N(uang)} − Rp${N(a + b)} = Rp${N(uang - a - b)}.` }; } },

    /* ---------------- KELAS 4 ---------------- */
    { k: [4], m: 'Pecahan', c: 'C3', g: L => { const den = R(5, 12), a = R(1, den - 3), b = R(1, den - 1 - a); return { q: `${a}/${den} + ${b}/${den} = ....`, a: `${a + b}/${den}`, d: [`${a + b}/${den * 2}`, `${a * b}/${den}`, `${a + b + 1}/${den}`, `${a + b}/${den + 1}`] }; } },
    { k: [4], m: 'Pecahan', c: 'C3', g: L => { const den = R(5, 12), a = R(3, den - 1), b = R(1, a - 1); return { q: `${a}/${den} − ${b}/${den} = ....`, a: `${a - b}/${den}`, d: [`${a + b}/${den}`, `${a - b}/${den * 2}`, `${a - b + 1}/${den}`, `${a - b}/${den - 1}`] }; } },
    { k: [4], m: 'KPK & FPB', c: 'C3', g: L => { const a = P([2, 3, 4, 5, 6, 8, 9, 10, 12]); let b; do { b = P([3, 4, 5, 6, 8, 9, 10, 12, 15]); } while (b === a); const k = lcm(a, b); return { q: `KPK dari ${a} dan ${b} adalah ....`, a: k, d: [a * b, gcd(a, b), k * 2, k + a] }; } },
    { k: [4], m: 'KPK & FPB', c: 'C3', g: L => { const g = R(2, 9), [m, n] = P([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 7], [4, 7]]); return { q: `FPB dari ${g * m} dan ${g * n} adalah ....`, a: g, d: [g * m * n, g * 2, m * n, g + 1] }; } },
    { k: [4], m: 'Luas & Keliling', c: 'C3', g: L => { const p = R(6, 20), l = R(3, p - 1); return { q: `Luas persegi panjang dengan panjang ${p} cm dan lebar ${l} cm adalah ....`, a: p * l, suf: ' cm²', d: [2 * (p + l), p + l, p * l + p] }; } },
    { k: [4], m: 'Pembulatan', c: 'C3', g: L => { const n = R(101, 999); return { q: `Hasil pembulatan ${n} ke puluhan terdekat adalah ....`, a: Math.round(n / 10) * 10, d: [Math.floor(n / 10) * 10, Math.ceil(n / 10) * 10 + 10, Math.round(n / 100) * 100, Math.floor(n / 10) * 10 - 10] }; } },
    { k: [4], m: 'Perkalian', c: 'C3', g: L => { const a = R(12, 99), b = R(3, 9); return { q: `${a} × ${b} = ....`, a: a * b }; } },
    { k: [4], m: 'Faktor & Kelipatan', c: 'C2', g: L => { const [n, ans, ...d] = P([[12, '1, 2, 3, 4, 6, 12', '1, 2, 4, 6, 12', '1, 2, 3, 12', '2, 3, 4, 6'], [18, '1, 2, 3, 6, 9, 18', '1, 2, 6, 9, 18', '1, 3, 6, 18', '2, 3, 6, 9'], [20, '1, 2, 4, 5, 10, 20', '1, 2, 5, 10, 20', '1, 4, 5, 20', '2, 4, 5, 10']]); return { q: `Faktor dari ${n} adalah ....`, a: ans, d }; } },
    { k: [4], m: 'Uang', c: 'C3', s: 1, g: L => { const nm = P(NM), kg = R(2, 5), p = R(10, 15) * 1000; return { q: `Ibu ${nm} membeli ${kg} kg beras dengan harga Rp${N(p)} per kg. Uang yang harus dibayar adalah ....`, a: kg * p, pre: 'Rp', ex: `${kg} × Rp${N(p)} = Rp${N(kg * p)}. Jadi, uang yang harus dibayar Rp${N(kg * p)}.` }; } },
    { k: [4], m: 'KPK & FPB', c: 'C4', s: 1, g: L => { const a = P([4, 6, 8]); let b; do { b = P([6, 9, 10, 12]); } while (b === a); const k = lcm(a, b); return { q: `Lampu merah menyala setiap ${a} detik dan lampu hijau menyala setiap ${b} detik. Jika keduanya menyala bersamaan, keduanya akan menyala bersamaan lagi setelah ....`, a: k, suf: ' detik', d: [a * b === k ? k * 2 : a * b, a + b], ex: `Dicari KPK dari ${a} dan ${b} = ${k}. Jadi, kedua lampu menyala bersamaan lagi setelah ${k} detik.` }; } },
    { k: [4], m: 'KPK & FPB', c: 'C4', s: 1, g: L => { const g = P([4, 5, 6, 8]), a = g * P([2, 3]), b = g * P([5, 7]); return { q: `Bu guru mempunyai ${a} buku dan ${b} pensil yang akan dibagikan sama banyak kepada beberapa siswa. Banyak siswa paling banyak yang dapat menerima adalah ....`, a: gcd(a, b), suf: ' siswa', d: [lcm(a, b), a + b, gcd(a, b) * 2], ex: `Dicari FPB dari ${a} dan ${b} = ${gcd(a, b)}. Jadi, paling banyak ${gcd(a, b)} siswa.` }; } },
    { k: [4], m: 'Luas & Keliling', c: 'C3', s: 1, g: L => { const p = R(8, 20), l = R(5, p - 1); return { q: `Sebuah kebun berbentuk persegi panjang dengan panjang ${p} m dan lebar ${l} m. Keliling kebun tersebut adalah ....`, a: 2 * (p + l), suf: ' m', d: [p * l, p + l, 2 * p + l], ex: `K = 2 × (p + l) = 2 × (${p} + ${l}) = ${2 * (p + l)} m.` }; } },

    /* ---------------- KELAS 5 ---------------- */
    { k: [5], m: 'Bilangan Desimal', c: 'C3', g: L => { const a = R(11, 99) / 10, b = R(11, 99) / 10; return { q: `${N(a)} + ${N(b)} = ....`, a: Math.round((a + b) * 10) / 10 }; } },
    { k: [5], m: 'Volume Kubus & Balok', c: 'C3', g: L => { const s = R(3, 12); return { q: `Volume kubus dengan panjang rusuk ${s} cm adalah ....`, a: s ** 3, suf: ' cm³', d: [6 * s * s, s * s, 12 * s] }; } },
    { k: [5], m: 'Volume Kubus & Balok', c: 'C3', g: L => { const p = R(5, 15), l = R(3, 10), t = R(2, 10); return { q: `Volume balok dengan panjang ${p} cm, lebar ${l} cm, dan tinggi ${t} cm adalah ....`, a: p * l * t, suf: ' cm³', d: [p + l + t, 2 * (p * l + p * t + l * t), p * l] }; } },
    { k: [5], m: 'Pecahan', c: 'C3', g: L => { const a = P([2, 3, 4, 5, 6]); let c; do { c = P([2, 3, 4, 5, 6, 8]); } while (c === a); const n1 = R(1, a - 1), n2 = R(1, c - 1), num = n1 * c + n2 * a, den = a * c; return { q: `${n1}/${a} + ${n2}/${c} = ....`, a: frac(num, den), d: [`${n1 + n2}/${a + c}`, `${n1 + n2}/${a * c}`, frac(num + 1, den), frac(n1 * n2, den)] }; } },
    { k: [5], m: 'Persen & Desimal', c: 'C2', g: L => { const p = P([5, 12, 15, 25, 35, 40, 45, 60, 75, 80]); return { q: `${p}% jika diubah ke bentuk pecahan desimal adalah ....`, a: p / 100, d: [p / 10, p, p / 1000] }; } },
    { k: [5], m: 'Pangkat Dua', c: 'C3', g: L => { const a = R(2, 9), b = R(2, 9); return { q: `${a}² + ${b}² = ....`, a: a * a + b * b, d: [(a + b) ** 2, 2 * a + 2 * b] }; } },
    { k: [5], m: 'Kecepatan, Jarak & Waktu', c: 'C3', s: 1, g: L => { const v = R(4, 12) * 10, t = R(2, 5); return { q: `Sebuah mobil melaju dengan kecepatan rata-rata ${v} km/jam selama ${t} jam. Jarak yang ditempuh mobil adalah ....`, a: v * t, suf: ' km', d: [v + t, v * (t + 1)], ex: `Jarak = kecepatan × waktu = ${v} × ${t} = ${v * t} km.` }; } },
    { k: [5], m: 'Volume Kubus & Balok', c: 'C3', s: 1, g: L => { const s = R(4, 10); return { q: `Sebuah bak mandi berbentuk kubus dengan panjang rusuk ${s} dm diisi air sampai penuh. Volume air dalam bak adalah ....`, a: s ** 3, suf: ' liter', d: [6 * s * s, s * s, s * 3], ex: `V = s × s × s = ${s} × ${s} × ${s} = ${s ** 3} dm³ = ${s ** 3} liter.` }; } },
    { k: [5], m: 'Kecepatan, Jarak & Waktu', c: 'C3', s: 1, g: L => { const t = R(2, 4), v = P([40, 50, 60]), j = v * t; return { q: `Jarak kota A ke kota B adalah ${j} km. Sebuah bus berangkat dengan kecepatan rata-rata ${v} km/jam. Waktu tempuh bus adalah ....`, a: t, suf: ' jam', ex: `Waktu = jarak : kecepatan = ${j} : ${v} = ${t} jam.` }; } },
    { k: [5], m: 'Kecepatan, Jarak & Waktu', c: 'C4', s: 1, g: L => { const t = R(2, 3), v = P([40, 50, 60]), j = v * t, h = R(6, 9); return { q: `Pak Rudi berangkat dari kota A pukul 0${h}.00 menuju kota B yang berjarak ${j} km dengan kecepatan rata-rata ${v} km/jam. Pak Rudi tiba di kota B pukul ....`, a: `${String(h + t).padStart(2, '0')}.00`, d: [`${String(h + t + 1).padStart(2, '0')}.00`, `${String(h + t - 1).padStart(2, '0')}.00`, `${String(h + t).padStart(2, '0')}.30`], ex: `Waktu tempuh = ${j} : ${v} = ${t} jam. Tiba = 0${h}.00 + ${t} jam = ${String(h + t).padStart(2, '0')}.00.` }; } },

    /* ---------------- KELAS 6 ---------------- */
    { k: [6, 7], m: 'Bilangan Bulat', c: 'C3', g: L => { const a = R(-20, 20) || 5, b = R(-20, 20) || -3; return { q: `${N(a)} + ${neg(b)} = ....`, a: a + b, d: [a - b, -(a + b), a + b + 2] }; } },
    { k: [6, 7], m: 'Bilangan Bulat', c: 'C3', g: L => { const a = R(-15, 15) || 7, b = R(-15, 15) || -4; return { q: `${N(a)} − ${neg(b)} = ....`, a: a - b, d: [a + b, b - a, a - b - 2] }; } },
    { k: [6, 7], m: 'Bilangan Bulat', c: 'C3', g: L => { const a = R(-9, 9) || -6, b = R(2, 9) * (Math.random() < 0.5 ? -1 : 1); return { q: `${N(a)} × ${neg(b)} = ....`, a: a * b, d: [-a * b, a + b, a * b + b] }; } },
    { k: [6], m: 'Lingkaran', c: 'C3', g: L => { const r = 7 * R(1, 3); return { q: `Luas lingkaran dengan jari-jari ${r} cm adalah .... (π = 22/7)`, a: (22 * r * r) / 7, suf: ' cm²', d: [(44 * r) / 7, (88 * r * r) / 7, (11 * r * r) / 7] }; } },
    { k: [6], m: 'Lingkaran', c: 'C3', g: L => { const dm = 14 * R(1, 3); return { q: `Keliling lingkaran dengan diameter ${dm} cm adalah .... (π = 22/7)`, a: (22 * dm) / 7, suf: ' cm', d: [(22 * dm * dm) / 28, (44 * dm) / 7, (11 * dm) / 7] }; } },
    { k: [6], m: 'Persen', c: 'C3', g: L => { const p = P([10, 20, 25, 50, 75]), n = R(2, 20) * 20; return { q: `${p}% dari ${n} adalah ....`, a: (p * n) / 100, d: [(p * n) / 10, n - (p * n) / 100, p + n] }; } },
    { k: [6], m: 'Akar & Pangkat Tiga', c: 'C3', g: L => { const n = R(4, 15); return { q: `Hasil dari √${n * n} adalah ....`, a: n, d: [2 * n, n + 1, n - 1] }; } },
    { k: [6], m: 'Akar & Pangkat Tiga', c: 'C3', g: L => { const n = R(2, 9); return { q: `${n}³ = ....`, a: n ** 3, d: [3 * n, n * n, n ** 3 + n] }; } },
    { k: [6, 8], m: 'Statistika (Rata-rata)', c: 'C3', s: 1, g: L => { const m = R(70, 85), x = R(2, 8), y = R(1, 6), vals = shuf([m - x, m + x, m - y, m + y, m]); return { q: `Nilai ulangan Matematika 5 siswa adalah ${vals.join(', ')}. Rata-rata nilai mereka adalah ....`, a: m, d: [m + 1, m - 1, m + 2, Math.max(...vals)], ex: `Rata-rata = (${vals.join(' + ')}) : 5 = ${5 * m} : 5 = ${m}.` }; } },
    { k: [6, 9], m: 'Volume Tabung', c: 'C3', s: 1, g: L => { const t = R(5, 20); return { q: `Sebuah tabung memiliki jari-jari alas 7 cm dan tinggi ${t} cm. Volume tabung tersebut adalah .... (π = 22/7)`, a: 154 * t, suf: ' cm³', d: [44 * t, 308 * t, 154 + t], ex: `V = π × r × r × t = 22/7 × 7 × 7 × ${t} = ${N(154 * t)} cm³.` }; } },
    { k: [6, 7], m: 'Persen & Diskon', c: 'C4', s: 1, g: L => { const h = R(5, 20) * 10000, p = P([10, 20, 25]), dsk = (h * p) / 100; return { q: `Harga sebuah tas Rp${N(h)}. Tas tersebut mendapat diskon ${p}%. Harga tas setelah diskon adalah ....`, a: h - dsk, pre: 'Rp', d: [dsk, h - p, h], ex: `Diskon = ${p}% × Rp${N(h)} = Rp${N(dsk)}. Harga setelah diskon = Rp${N(h)} − Rp${N(dsk)} = Rp${N(h - dsk)}.` }; } },
    { k: [6, 7], m: 'Bilangan Bulat', c: 'C3', s: 1, g: L => { const a = R(2, 8), b = R(5, 15); return { q: `Suhu di puncak gunung pada pagi hari −${a}°C. Pada siang hari suhu naik ${b}°C. Suhu pada siang hari adalah ....`, a: b - a, suf: '°C', d: [-(a + b), a + b, a - b], ex: `−${a} + ${b} = ${b - a}. Jadi, suhu pada siang hari ${b - a}°C.` }; } },

    /* ---------------- KELAS 7 ---------------- */
    { k: [7], m: 'Bilangan Bulat', c: 'C3', g: L => { const a = R(-10, 10) || 4, b = R(-9, 9) || -5, c = R(2, 6); return { q: `Hasil dari ${N(a)} + ${neg(b)} × ${c} adalah ....`, a: a + b * c, d: [(a + b) * c, a + b + c, a - b * c] }; } },
    { k: [7], m: 'Pecahan', c: 'C3', g: L => { const a = R(1, 4), b = R(a + 1, 7), c = R(1, 5), d = R(c + 1, 9); return { q: `Hasil dari ${a}/${b} × ${c}/${d} adalah ....`, a: frac(a * c, b * d), d: [frac(a * d, b * c), frac(a + c, b + d), `${a * c}/${b + d}`] }; } },
    { k: [7], m: 'Bentuk Aljabar', c: 'C2', g: L => { const a = R(3, 9), b = R(2, 8), c = R(1, a - 1), e = R(1, 6); const ans = expr([[a - c, 'x'], [b + e, 'y']]); return { q: `Bentuk sederhana dari ${a}x + ${b}y − ${c}x + ${e}y adalah ....`, a: ans, d: [expr([[a + c, 'x'], [b + e, 'y']]), expr([[a - c, 'x'], [b - e, 'y']]), expr([[a + c, 'x'], [b - e, 'y']])] }; } },
    { k: [7], m: 'Bentuk Aljabar', c: 'C3', g: L => { const a = R(2, 5), b = R(1, 9), c = R(2, 4); return { q: `Hasil dari ${c}(${a}x + ${b}) adalah ....`, a: expr([[a * c, 'x'], [b * c, '']]), d: [expr([[a * c, 'x'], [b, '']]), expr([[a + c, 'x'], [b * c, '']]), expr([[a * c, 'x'], [b + c, '']])] }; } },
    { k: [7], m: 'Persamaan Linear Satu Variabel', c: 'C3', g: L => { const x = R(2, 12), a = R(2, 6), b = R(1, 20); return { q: `Jika ${a}x + ${b} = ${a * x + b}, nilai x adalah ....`, a: x, d: [x + 1, x - 1, x + 2, a * x] }; } },
    { k: [7], m: 'Persamaan Linear Satu Variabel', c: 'C3', g: L => { const x = R(2, 10), a = R(3, 7), b = R(1, a - 1), c = R(1, 15); return { q: `Penyelesaian dari ${a}x − ${c} = ${b}x + ${(a - b) * x - c} adalah ....`, a: `x = ${x}`, d: [`x = ${x + 2}`, `x = ${x - 1}`, `x = ${-x}`] }; } },
    { k: [7], m: 'Perbandingan', c: 'C3', s: 1, g: L => { const nm1 = P(NM); let nm2; do { nm2 = P(NM); } while (nm2 === nm1); const p = R(2, 5), q = R(p + 1, 8), k = R(3, 9), tot = (p + q) * k; return { q: `Perbandingan kelereng ${nm1} dan ${nm2} adalah ${p} : ${q}. Jika jumlah kelereng mereka ${tot} butir, banyak kelereng ${nm2} adalah ....`, a: q * k, suf: ' butir', d: [p * k, tot - p, q * k + p], ex: `Kelereng ${nm2} = ${q}/${p + q} × ${tot} = ${q * k} butir.` }; } },
    { k: [7], m: 'Aritmetika Sosial', c: 'C4', s: 1, g: L => { const beli = R(5, 20) * 10000, p = P([10, 15, 20, 25]), jual = (beli * (100 + p)) / 100; return { q: `Seorang pedagang membeli sebuah kipas angin seharga Rp${N(beli)} dan menjualnya seharga Rp${N(jual)}. Persentase keuntungan pedagang tersebut adalah ....`, a: p, suf: '%', d: [p + 5, p - 5, (jual - beli) / 1000], ex: `Untung = Rp${N(jual)} − Rp${N(beli)} = Rp${N(jual - beli)}. Persentase = ${N(jual - beli)}/${N(beli)} × 100% = ${p}%.` }; } },
    { k: [7], m: 'Bangun Datar Segi Empat', c: 'C3', g: L => { const a = R(3, 8) * 2, b = a + R(1, 4) * 2, t = R(3, 10); return { q: `Luas trapesium dengan panjang sisi sejajar ${a} cm dan ${b} cm serta tinggi ${t} cm adalah ....`, a: ((a + b) * t) / 2, suf: ' cm²', d: [(a + b) * t, a * b, a + b + t] }; } },

    /* ---------------- KELAS 8 ---------------- */
    { k: [8], m: 'Teorema Pythagoras', c: 'C3', g: L => { const [a, b, c] = P([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [7, 24, 25], [9, 12, 15], [12, 16, 20]]); return { q: `Sebuah segitiga siku-siku memiliki panjang sisi tegak ${a} cm dan ${b} cm. Panjang sisi miringnya adalah ....`, a: c, suf: ' cm', d: [a + b, c + 1, c + 2] }; } },
    { k: [8], m: 'Teorema Pythagoras', c: 'C4', s: 1, g: L => { const [a, b, c] = P([[5, 12, 13], [6, 8, 10], [9, 12, 15], [8, 15, 17]]); return { q: `Sebuah tangga sepanjang ${c} m disandarkan pada tembok. Jarak kaki tangga ke tembok ${a} m. Tinggi tembok yang dapat dicapai ujung tangga adalah ....`, a: b, suf: ' m', d: [c - a, c + a, b + 1], ex: `t = √(${c}² − ${a}²) = √(${c * c} − ${a * a}) = √${b * b} = ${b} m.` }; } },
    { k: [8], m: 'Pola Bilangan', c: 'C3', g: L => { const a = R(1, 9), d = R(2, 7), n = R(10, 25); return { q: `Diketahui barisan bilangan ${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d}, .... Suku ke-${n} barisan tersebut adalah ....`, a: a + (n - 1) * d, d: [a + n * d, a + (n - 2) * d, n * d] }; } },
    { k: [8], m: 'Relasi & Fungsi', c: 'C3', g: L => { const a = R(2, 6) * (Math.random() < 0.7 ? 1 : -1), b = R(-9, 9), c = R(-5, 8); return { q: `Diketahui fungsi f(x) = ${expr([[a, 'x'], [b, '']])}. Nilai f(${c}) adalah ....`, a: a * c + b, d: [a * c - b, a + c + b, a * (c + 1) + b] }; } },
    { k: [8], m: 'Persamaan Garis Lurus', c: 'C3', g: L => { const m = (R(1, 4)) * (Math.random() < 0.5 ? -1 : 1), x1 = R(-3, 4), y1 = R(-4, 5), dx = R(1, 4), x2 = x1 + dx, y2 = y1 + m * dx; return { q: `Gradien garis yang melalui titik (${x1}, ${y1}) dan (${x2}, ${y2}) adalah ....`, a: m, d: [-m, m + 1, m * 2] }; } },
    { k: [8], m: 'Sistem Persamaan Linear Dua Variabel', c: 'C3', g: L => { const x = R(1, 9), y = R(1, 9); return { q: `Penyelesaian dari sistem persamaan x + y = ${x + y} dan x − y = ${x - y} adalah ....`, a: `x = ${x}, y = ${y}`, d: [`x = ${y}, y = ${x}`, `x = ${x + 1}, y = ${y - 1}`, `x = ${-x}, y = ${-y}`] }; } },
    { k: [8], m: 'Sistem Persamaan Linear Dua Variabel', c: 'C4', s: 1, g: L => { const b = R(3, 8) * 1000, p = R(1, 4) * 1000, T1 = 2 * b + 3 * p, T2 = b + p; return { q: `Harga 2 buku dan 3 pensil adalah Rp${N(T1)}, sedangkan harga 1 buku dan 1 pensil adalah Rp${N(T2)}. Harga 1 buku adalah ....`, a: b, pre: 'Rp', d: [p, T2 - b + p, T1 - T2], ex: `Misal buku = b, pensil = p. b + p = ${N(T2)} → b = ${N(T2)} − p. Substitusi: 2(${N(T2)} − p) + 3p = ${N(T1)} → p = ${N(p)}. Jadi b = ${N(T2)} − ${N(p)} = Rp${N(b)}.` }; } },
    { k: [8], m: 'Statistika', c: 'C3', g: L => { const vals = Array.from({ length: 7 }, () => R(5, 10)); const s = [...vals].sort((a, b) => a - b); return { q: `Median dari data ${vals.join(', ')} adalah ....`, a: s[3], d: [vals[3], s[3] + 1, s[3] - 1] }; } },
    { k: [8], m: 'Peluang', c: 'C3', g: L => { const [ev, ans] = P([['bilangan prima', '1/2'], ['bilangan genap', '1/2'], ['lebih dari 4', '1/3'], ['faktor dari 6', '2/3'], ['kelipatan 3', '1/3'], ['angka 5', '1/6']]); return { q: `Sebuah dadu dilempar satu kali. Peluang muncul mata dadu ${ev} adalah ....`, a: ans, d: ['1/6', '1/3', '1/2', '2/3', '5/6'].filter(x => x !== ans) }; } },

    /* ---------------- KELAS 9 ---------------- */
    { k: [9], m: 'Bilangan Berpangkat', c: 'C3', g: L => { const a = R(2, 7), m = R(2, 6), n = R(2, 5); return { q: `Bentuk sederhana dari ${a}${sup(m)} × ${a}${sup(n)} adalah ....`, a: `${a}${sup(m + n)}`, d: [`${a}${sup(m * n)}`, `${a * a}${sup(m + n)}`, `${a}${sup(Math.abs(m - n) || 1)}`] }; } },
    { k: [9], m: 'Bilangan Berpangkat', c: 'C3', g: L => { const a = P([2, 3, 5]), n = a === 2 ? R(3, 7) : R(2, 4); return { q: `Nilai dari ${a}${sup(n)} adalah ....`, a: a ** n, d: [a * n, a ** (n - 1), a ** n + a] }; } },
    { k: [9], m: 'Bentuk Akar', c: 'C3', g: L => { const a = R(2, 6), b = P([2, 3, 5, 6, 7]); return { q: `Bentuk sederhana dari √${a * a * b} adalah ....`, a: `${a}√${b}`, d: [`${b}√${a}`, `${a * a}√${b}`, `${a}√${b * 2}`] }; } },
    { k: [9], m: 'Persamaan Kuadrat', c: 'C3', g: L => { let p, q; do { p = R(-6, 7); q = R(-6, 7); } while (p === q || p === 0 || q === 0 || p === -q); const lo = Math.min(p, q), hi = Math.max(p, q); return { q: `Akar-akar persamaan ${expr([[1, 'x²'], [-(p + q), 'x'], [p * q, '']])} = 0 adalah ....`, a: `x = ${lo} atau x = ${hi}`, d: [`x = ${-hi} atau x = ${-lo}`, `x = ${lo} atau x = ${-hi}`, `x = ${-lo} atau x = ${hi}`] }; } },
    { k: [9], m: 'Transformasi Geometri', c: 'C3', g: L => { const x = R(-6, 6), y = R(-6, 6), a = R(-5, 5) || 3, b = R(-5, 5) || -2; return { q: `Titik A(${x}, ${y}) ditranslasikan oleh T(${a}, ${b}). Bayangan titik A adalah ....`, a: `A'(${x + a}, ${y + b})`, d: [`A'(${x - a}, ${y - b})`, `A'(${x + b}, ${y + a})`, `A'(${x + a}, ${y - b})`] }; } },
    { k: [9], m: 'Transformasi Geometri', c: 'C3', g: L => { const x = R(-6, 6) || 2, y = R(-6, 6) || -3; return { q: `Bayangan titik P(${x}, ${y}) jika dicerminkan terhadap sumbu X adalah ....`, a: `P'(${x}, ${-y})`, d: [`P'(${-x}, ${y})`, `P'(${-x}, ${-y})`, `P'(${y}, ${x})`] }; } },
    { k: [9], m: 'Bangun Ruang Sisi Lengkung', c: 'C3', g: L => { const t = R(2, 8) * 3; return { q: `Volume kerucut dengan jari-jari alas 7 cm dan tinggi ${t} cm adalah .... (π = 22/7)`, a: (154 * t) / 3, suf: ' cm³', d: [154 * t, (44 * t) / 3, 154 * t * 2] }; } },
    { k: [9], m: 'Bangun Ruang Sisi Lengkung', c: 'C3', g: L => { const r = 7 * R(1, 2); return { q: `Luas permukaan bola dengan jari-jari ${r} cm adalah .... (π = 22/7)`, a: (4 * 22 * r * r) / 7, suf: ' cm²', d: [(22 * r * r) / 7, (4 * 22 * r * r * r) / 21, (2 * 22 * r * r) / 7] }; } },
    { k: [9], m: 'Kesebangunan', c: 'C4', s: 1, g: L => { const t1 = R(1, 3), b1 = t1 + R(1, 2), k = R(3, 6); return { q: `Pada siang hari, sebuah tongkat setinggi ${t1} m memiliki bayangan ${b1} m. Pada saat yang sama, bayangan sebuah tiang bendera adalah ${b1 * k} m. Tinggi tiang bendera adalah ....`, a: t1 * k, suf: ' m', d: [b1 * k, t1 * k + 1, b1 * k - t1], ex: `Tinggi tiang/${b1 * k} = ${t1}/${b1} → tinggi tiang = ${t1} × ${b1 * k} : ${b1} = ${t1 * k} m.` }; } },
  ];

  window.MATH = MATH;
})();
