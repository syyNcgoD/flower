# Atena's Universe 2.0 — دنیای فقط برای آتنا

An expansive, interactive 3D and illustrated digital botanical universe crafted exclusively for Atena in Persian (RTL), preserving 100% of the original 7-chapter 3D Secret Garden while adding 9 new interactive realms, four seasons, mood adaptation, a virtual florist studio, a growing greenhouse, a magical music box, Open-When letters, an interactive starry sky, a wishing fountain, a memory tree, a virtual companion, 6 relaxing mini-games, daily surprises, a personal scrapbook collection, and PWA support.

---

## 1. Local Development & Build Commands

Requires **Node.js 18+** and **npm 9+**.

```bash
npm install      # Install dependencies
npm run dev      # Start local dev server at http://localhost:5173
npm run build    # Run tsc -b && vite build -> outputs static site into dist/
npm run preview  # Preview the production dist/ bundle locally
```

## 2. World Architecture (10 Interactive Realms)

1. **باغ اصلی (`main-garden`)**: The full 7-chapter WebGL/Three.js procedural 3D botanical garden, interactive bloom wishes, couture bouquet, `ATENA` floral sculpture, wax-sealed letter, 3-style PNG postcard studio, and Golden Key #1.
2. **گل‌فروشی آتنا (`flower-shop`)**: Virtual florist with 16 flower varieties, color swatches, 6 wrapping papers, 6 silk ribbons, 6 accessories, personal message card, collection saving, PNG export, and Golden Key #2.
3. **خانه نامه‌ها (`letter-house`)**: 10 sealed "Open When" envelopes with realistic flap-opening animations and heartfelt Persian letters.
4. **دریاچه ماه (`moon-lake`)**: 6 relaxing botanical mini-games with collectible rewards and Golden Key #3.
5. **چشمه آرزوها (`wishing-fountain`)**: Animated ripple fountain turning private local wishes into glowing butterflies.
6. **درخت خاطرات (`memory-tree`)**: Interactive glowing memory blossoms with photos, dates, captions, and Golden Key #4.
7. **آسمان ستاره‌ها (`atena-sky`)**: Interactive Canvas night sky with 24 message stars, custom constellation builder, animated `ATENA` starlight constellation, shooting star wishes, and Golden Key #5.
8. **گلخانه جادویی (`magic-greenhouse`)**: Seed planting, watering, 4 growth stages, rare flower discoveries, and customizable decorations (flowers never die).
9. **خانه حیوان کوچولو (`pet-house`)**: Expressive animated virtual companion (white bunny, kitten, or magical fox) with naming, feeding, petting, playing, resting, and accessories.
10. **اتاق مخفی (`secret-room`)**: Unlockable 2,000-particle luminous rose chamber unlocked once all 5 golden keys are found.

## 3. Customizing Messages, Dates & Memories

- **All Universe copy, 16 flowers, 10 letters, 120 daily surprises, stars, and special occasions:** `src/config/universe.ts` (including `SPECIAL_OCCASIONS_CONFIG.atenaBirthday` and `personalDates`).
- **Original 3D Main Garden messages & palette:** `src/config/experience.ts`.

## 4. Vercel Hobby Deployment

1. Push the repository to GitHub.
2. Import into Vercel (`Vite` preset, Build Command `npm run build`, Output Directory `dist`, zero environment variables required).
3. Deploy — fully static with zero backend or paid dependencies.
