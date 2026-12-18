# PRESSRUN funnel — bukti, bukan checklist

Bismillah. Dibangun 18 Des 2026 dari referensi AI Dani 16:10 WIB
(8 sheet, boleh digunakan penuh) + spec Dani 15:20. Dani menyetujui screenshot 18:15 WIB 18 Des ("PRESSRUN udh keren lanjut submit") dan memberi go-ahead menamai repo ini. Fee campaign sudah dibayar sekali,
tidak bayar lagi. R3 cutoff 01:00 WIB 19 Des, final 19:00 WIB 19 Des.
Antigravity 429 (nol billing, tanpa verdict — dicatat jujur).

## Asset pipeline (provenance)
`tools/cut_assets.py`: 38 sprite dipotong dari sheet (pemain 4 pose,
guard 4 pose, anjing 4 pose, kapten/spotter/editor/kamera, prop cover
rolls/desk/press/valve/crates/pillar, VFX plate/exit/gold/cloud/?/!,
jebakan pallet/gate/ink/breaker/bomb/key/vent/lamp), alpha-key
flood-fill connected-components (seragam navy tidak bolong — diverifikasi
contact sheet 2 iterasi), kuantisasi PNG. Background: 6 variasi
grade/flip/crop dari hall percetakan. Menu PRESSRUN asli jadi cover.
Total aset 1,7MB, game 1,9MB.

## Mekanik nyata (harness 26/26 PASS, `node harness.js`)
Reachability 6 level; cone raycast terpotong cover; steam memotong LOS
+ mask noise 152→0; press roar mask langkah; AI noise→suspicious,
cone→detection naik, sembunyi→drain (recoverable); anjing scent +
ink smoke memutus scent; decoy; gate terkunci→kunci emas→terbuka;
breaker; vent; Ghost rank; sim patrol 30 detik × 6 level finite.
Console headless Chrome bersih (0 error) di 9 staging screenshot.

## Visual proof (§19)
Screenshot di `~/workspace/goals/make-fun-campaign-work/files/pressrun/`:
0-menu, 1-cover-steam-cone, 2-dog-scent, 3-camera-gate,
4-press-roar-masked, 5-pause-hud, 6-stage-clear-ghost, 7-levels,
8-how-to-play, cover-thumb-384, cover-grayscale,
side-by-side-v5-pressrun.
Iterasi visual 3 putaran dengan mata sendiri: (1) guard ketutup desk,
label HUD kepotong → pindah staging + font; (2) gate ketutup pilar,
kamera ketutup HUD → pilar dikecilkan, kamera digeser; (3) hotbar
error `label is not defined` ketahuan dari console → diperbaiki,
screenshot ulang 9/9 bersih. Side-by-side vs TIPTOE TOWN v5: sprite
ilustrasi chibi + hall isometrik + steam/cone vs vektor flat ruangan —
beda kelas, bukan polish. Thumbnail 384: awan steam, gulungan kertas,
plat perak terbaca <1 detik.

## Yang belum / risiko jujur
- Belum playtest manusia penuh 6 level (harness + staging saja);
  kesulitan patrol belum dituning dari tangan pemain.
- Sprite menghadap depan/samping; flip horizontal saja (tanpa pose
  belakang) — bob/squash menutupi sebagian.
- Bundle/kit-check dijalankan main agent saat resubmit.
