# Design System — Cagar Budaya GPIB

Identitas visual aplikasi berpusat pada tema **arsip editorial**: permukaan gelap seperti obsidian atau kertas arsip, aksen emas, tipografi serif untuk judul, sans-serif untuk narasi, dan monospace untuk metadata.

## Sumber acuan

- `src/lib/design-tokens/theme.css` adalah sumber warna, radius, bayangan, skala tipografi, tema terang/gelap, dan kelas komponen.
- `src/lib/design-tokens/colors.ts` menyediakan nama token warna untuk TypeScript dan warna semantik status.
- `src/lib/design-tokens/typography.ts` menyediakan preset kelas tipografi untuk digunakan di komponen.
- `src/app/globals.css` mengimpor tema dan berisi gaya global serta dekorasi non-komponen.
- `src/app/layout.tsx` memuat font Fraunces, Plus Jakarta Sans, dan IBM Plex Mono.

## Penggunaan

Gunakan nama semantik Tailwind yang dipetakan pada `@theme`, bukan nilai warna literal:

```tsx
<section className="border border-outline bg-surface text-ink">
  <h2 className={typography.styles.sectionTitle}>Koleksi</h2>
  <p className={typography.styles.narrative}>Narasi koleksi.</p>
</section>
```

Token permukaan utama meliputi `canvas`, `surface`, `surface-raised`, `surface-hover`, `outline`, `ink`, `ink-secondary`, dan `ink-muted`. Aksen, status, serta bahaya menggunakan nama `accent-*`, `status-*`, dan `danger-*`. Kelas `ui-button-*`, `ui-icon-button`, `ui-card`, `ui-field`, dan preset `ui-*` menyediakan pola komponen bersama.

Tema diubah melalui kelas `light-theme` pada elemen `<html>`. Definisi token terang dan gelap berada bersama di `theme.css`; komponen tidak perlu menambahkan override warna sendiri.

## Aturan kontribusi

1. Jangan menambahkan warna hex, RGB, atau warna palet Tailwind langsung di JSX/TSX.
2. Hindari kelas arbitrary seperti `bg-[#...]`; tambahkan token semantik ke `theme.css` bila palet belum mencukupi.
3. Gunakan preset `typography.styles` untuk judul, narasi, eyebrow, dan metadata; hindari mengulang kombinasi font, ukuran, dan warna.
4. Status penetapan menggunakan token kategori `national`, `provincial`, `city`, dan `district` melalui `getStatusBadgeClass` atau `getStatusColor`.
5. `browserChromeColor` di `colors.ts` adalah pengecualian platform untuk `theme-color` dan web manifest, yang memerlukan nilai warna konkret. Selaraskan nilainya dengan warna canvas tema gelap.

Validasi perubahan visual dengan `npm run build`, lalu periksa tampilan terang/gelap, publik/admin, dan ukuran layar utama.
