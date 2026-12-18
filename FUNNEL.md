# LAST TRAIN TO DAWN v6 — stealth gerbong kereta tidur (draft di luar bot/)

Bismillah. Dani 11:55 WIB 18 Des 2026: TIPTOE TOWN rank 181 terendah,
buat yang lebih baik — tema, gameplay, karakter, asset tidak sederhana.
Campaign best-stealth-game-20261216-1200, fee sudah terbayar (live
12:0x WIB: paid=true due=false, kuota hari ini 10, total sisa 18),
R3 cutoff 01:00 WIB 19 Des, final 19:00 WIB 19 Des, pot live $221.64,
485 submission, 212 pembayar. Antigravity 1 tes = 429 RESOURCE_EXHAUSTED
reset ~84 jam — TANPA verdict, tidak diklaim.

## Diagnosis: kenapa TIPTOE (181/192) kalah dari SIESTA (72/137)
Dilihat dari screenshot final keduanya + kriteria judge (contact sheet +
outline source; kriteria 1 = stealth lengkap terbaca: level, guard +
vision cone, cover, exit):
1. Cone TIPTOE nyaris tak terlihat: garis merah tipis di cover, kerucut
   kuning pucat di rumah baker. Kriteria 1 gagal di thumbnail — judge
   melihat interior lucu, bukan ancaman stealth. SIESTA cone kuning besar
   + zona naungan teal + heat meter langsung terbaca.
2. Karakter TIPTOE front-facing statis ~70px, tidak menunjukkan arah
   patroli/gerak; guard dan hero sama-sama "berdiri menghadap kamera".
3. Ruangan top-down datar, layout 3 rumah mirip (furnitur recolor),
   depth nol, exit kecil di tepi. Tema burglar-rumah generik di medan
   yang jenuh heist/museum/noir (judul live: heist 77, shadow 71,
   lantern 43, velvet 41, museum 27 dari 485 submission; lawan iterasi
   v3–v4.4 dengan klaim sistem padat: guard kinds, gadgets, districts).
4. Sistem TIPTOE sebenarnya ada (alarm, distraksi, bintang) tapi tidak
   TERLIHAT di screenshot: HUD generik, tidak ada meter deteksi yang
   menonjol, tidak ada momen near-miss yang terkomposisi.
Kesimpulan: bukan kurang lucu — kurang legibilitas stealth + kurang
kedalaman yang terlihat + tema tidak membedakan. V6 memperbaiki tepat
tiga itu, bukan poles TIPTOE.

## Pelajaran leader/medan (board blind — jujur)
Board publik hidden (metrics withheld), rank leader tidak bisa dilihat
siapa pun; yang bisa dipelajari: 485 judul + pola iterasi. Lawan
menonjolkan: banyak guard kinds, tools/gadgets, districts/levels,
poster cover, cone yang terpotong cover, scent hounds, alarm tiers.
V6 menjawab dengan sistem yang benar-benar ada DAN terlihat: 4 gerbong,
5 jenis penjaga (inspector lentera, conductor pendengar, waiter,
porter, anjing pencium + kucing tidur), cone terpotong cover, lempar
koin, asap, padamkan lampu, permukaan berisik, penumpang tidur yang
bisa terbangun, bintang Ghost.

## G1 Visual contract (sebelum build)
- Konsep satu kalimat: Pip, kurir rubah kecil, menyelinap 4 gerbong
  kereta tidur sebelum fajar mengantar surat emas ke gerbong observasi
  tanpa membangunkan penumpang atau tertangkap inspector.
- Visual terukur: side-view diorama storybook, karakter besar ~150px
  profil samping berpose gerak, outline tinta cokelat gelap 3–4px,
  palette dusk teal-navy + amber lampu brass + coral scarf hero,
  depth 4 lapis (lanskap fajar di jendela → dinding gerbong berpanel →
  ruang main → foreground siluet kursi/tali gantung), cone amber jenuh
  bertepi jelas terpotong cover, exit pintu bercahaya fajar.
- Palette: night teal #17384a, deep navy #10222f, dawn peach #ffb37a,
  brass #e8a94c, lamp amber #ffd166, cone rgba(255,190,80,.34) tepi
  #ffbe50, danger #ff5a4d, hero fox #e87a3d + cream #fff1d6 + coat teal
  #177e7a + scarf coral #ff6b4a, wood #7a4a2b/#96633a, upholstery
  burgundy #8e3b46 / emerald #2e6e5e per gerbong.
- Cahaya: satu sumber dominan lampu brass hangat dari atas + cahaya
  fajar dingin dari jendela kanan; bayangan kontak jatuh kiri-bawah
  konsisten; zona lampu = lebih mudah terlihat (deteksi lebih cepat),
  bayangan kursi/koper = aman. Grayscale: hero oranye terang vs latar
  teal gelap tetap pisah nilai.
- Cover (focal 1 detik): gerbong makan — Pip crouch di belakang kursi
  beludru tengah frame, cone lentera inspector menyapu tepat di atas
  telinganya, koin distraksi melengkung di udara, waiter + nampan di
  kiri, pintu exit bercahaya fajar kanan, surat emas berkilau.
- Ambient >=3 per gerbong: lanskap + tiang telegraf lewat di jendela,
  tali gantung bergoyang, debu di cahaya lampu, uap teko, kucing
  bernapas + Zzz, penumpang bernapas, chandelier bergoyang, gorden
  bergerak, badan kereta bob halus + bunyi clack.

## Mekanik (semua nyata, bukan klaim)
4 gerbong (Sleeping, Dining, Mail & Luggage, Observation), A/D gerak
easing + squash, W/Space lompat ke rak/meja, S/Shift crouch-sneak
(senyap, profil kecil, bersembunyi di belakang cover), klik mouse
lempar koin distraksi (guard investigasi), Q asap (putus deteksi),
F padamkan lampu terdekat (zona gelap), E ambil surat / masuk pintu,
permukaan: karpet senyap, papan kayu berderit, plat logam berisik —
noise ring + penumpang/kucing bisa terbangun, anjing mencium radius
(scent ring), deteksi bertahap ?/! per guard + meter mata HUD, alarm
tier (guard lebih cepat, cone lebih panjang), 3 alarm = gagal gerbong,
koin opsional, bintang Ghost/koin/waktu, peta rute kereta, layar
menang fajar, pause/restart/mute, WebAudio synth (clack kereta,
langkah per permukaan, koin, bel alarm, dengkur).
Source terpisah per tugas (outline judge): config-palette,
levels-carriages, guards-patrols, vision-cones-detection,
noise-hiding-distractions, render-train-interiors, render-characters,
ambient-particles, audio-synth, hud-screens, main-game.

## Status
- Iterasi visual, harness, Verifier, grader-sim, submit: dicatat di
  bawah setelah bukti nyata. NO-SHIP bila screenshot tidak beda kelas
  dari TIPTOE (§19) — entry TIPTOE tidak ditimpa versi sama-kelas.

## Iterasi visual (dilihat mata sendiri, Chrome headless asli 1280x720)
- Iter1: interior gerbong langsung kaya (jendela fajar berlapis,
  karakter besar profil), TAPI hero tertutup kursi (cuma kepala),
  cone berduri garis radial, foreground blob hitam besar, penumpang
  tak terlihat, lampu seperti jamur, chandelier seperti senyum,
  bulan identik 4 jendela, teks kontrol terpotong.
- Iter2: hero staging di samping cover (badan+ekor+scarf terbaca),
  cone fill jenuh + tepi boundary saja, foreground dikecilkan,
  lampu trapezoid brass, chandelier ring, bulan bervariasi,
  penumpang dinaikkan, hint bar bersih. Sisa: key tertutup booth,
  inspector kanan cuma kepala, cone inspector spike panjang.
- Iter3 (final draft): key di meja terlihat berkilau, inspector di
  antara cover dengan cone lentera menghadap hero (cross-cone
  near-miss), cone inspector/porter dipendekkan, label HIDDEN
  bersih. Cover thumbnail 384px: hero, dua cone, kursi cover, key,
  pintu exit terbaca; grayscale: hero terang pisah dari latar teal.
  Screenshot entry 1280x720 JPEG 66–143KB (<=256KiB):
  1-cover, 2-sleeping-car, 3-mail-car, 4-dawn-win + title/map untuk
  laporan di goals/make-fun-campaign-work/files/stealth-v6/.
- Harness mekanik (node VM, stub canvas, source asli): 21/21 PASS —
  patroli 90dtk bounded, gerak/crouch/lompat, deteksi di cone,
  crouch di belakang booth aman, membelakangi guard aman, koin
  distraksi -> investigasi, asap, padam lampu, permukaan noise,
  objective+exit clear, exit terkunci tanpa objective, anjing
  scent -> alarm, 3 alarm game over, gerbong 4 -> win, semua layar
  render. Harness: goals/.../hidden_files/stealth-v6-harness.js.
- Ambient >=3 terbukti screenshot: lanskap+tiang lewat jendela,
  tali gantung, debu cahaya lampu, uap teko, kucing Zzz, penumpang
  bernapas, chandelier, gorden, bob kereta.
- Antigravity: 429 reset ~84 jam, TANPA verdict.
