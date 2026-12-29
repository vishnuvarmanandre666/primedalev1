# Primedale Properties website

Next.js, GSAP (ScrollTrigger), Lenis, React Three Fiber and React Bits.

    npm install
    npm run dev      # http://localhost:3000
    npm run build && npm start

- Projects, prices, plans, steps and questions: `lib/data.ts`
- 3D scene: `components/TowerScene.tsx` (camera path is `PATH`, sky, water) and `components/scene/` (tower, city, materials)
- Opening scroll story: `components/Hero.tsx`
- Colours and layout: `app/globals.css`
- React Bits components: `components/reactbits/`
- First plain HTML version: `static-version/`

Before launch: replace the sample projects, check the contact details (`office` in `lib/data.ts`), add the social links and WhatsApp number (`social` in the same file), decide whether the form in
`components/Contact.tsx` should send directly through an email service (today it opens the visitor's email app), add licence and permit numbers to the footer (currently not shown), and remove
`robots: { index: false }` in `app/layout.tsx`.
# primedalev1
