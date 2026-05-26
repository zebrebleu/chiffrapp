# Chiffrapp — Plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Créer un site Next.js 14 statique permettant d'estimer le coût de travaux de rénovation en France, avec wizard multi-étapes et page de résultat.

**Architecture:** Site 100% statique (`output: 'export'`) avec Next.js 14 App Router. Toute la logique de calcul est côté client en TypeScript pur. Les données (prix, coefs régionaux) vivent dans `/data/prix.json`. La navigation wizard → résultat passe par les URL query params, permettant le partage d'une estimation.

**Tech Stack:** Next.js 14, TypeScript, TailwindCSS, Vitest + @testing-library/react pour les tests, déploiement Vercel.

---

## Structure des fichiers

```
chiffrapp/
├── data/
│   └── prix.json                        ← CRÉÉ: données statiques complètes
├── lib/
│   ├── calcul.ts                         ← CRÉÉ: formule de calcul + types
│   ├── regions.ts                        ← CRÉÉ: validation CP + lookup région
│   └── __tests__/
│       ├── calcul.test.ts               ← CRÉÉ: tests unitaires calcul
│       └── regions.test.ts             ← CRÉÉ: tests unitaires regions
├── components/
│   ├── ui/
│   │   ├── Button.tsx                   ← CRÉÉ: bouton réutilisable
│   │   ├── SelectCard.tsx               ← CRÉÉ: carte cliquable sélectionnable
│   │   └── ProgressBar.tsx             ← CRÉÉ: barre de progression
│   └── wizard/
│       ├── WizardShell.tsx             ← CRÉÉ: conteneur + progress
│       ├── Step1CodePostal.tsx         ← CRÉÉ: étape 1
│       ├── Step2TypeTravaux.tsx        ← CRÉÉ: étape 2
│       ├── Step3Surface.tsx            ← CRÉÉ: étape 3
│       └── Step4Gamme.tsx              ← CRÉÉ: étape 4
├── app/
│   ├── layout.tsx                       ← MODIFIÉ: Inter font, metadata, fond
│   ├── globals.css                      ← MODIFIÉ: reset + @media print
│   ├── page.tsx                         ← CRÉÉ: landing page
│   ├── estimer/
│   │   └── page.tsx                    ← CRÉÉ: page wizard (client)
│   └── resultat/
│       └── page.tsx                    ← CRÉÉ: page résultat (client)
├── next.config.ts                       ← MODIFIÉ: output: 'export'
├── tailwind.config.ts                   ← MODIFIÉ: tokens navy/orange/bg
├── vitest.config.ts                     ← CRÉÉ: config Vitest
└── vitest.setup.ts                      ← CRÉÉ: setup jest-dom
```

---

## Task 1: Initialiser le projet Next.js

**Files:**
- Create: tout le scaffolding Next.js 14

- [ ] **Step 1: Créer le projet avec create-next-app**

Depuis `C:\Users\bapti\chiffrapp`, exécuter :
```bash
npx create-next-app@14 . --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*"
```
Si des questions interactives apparaissent, répondre :
- Would you like to use Turbopack? → **No**
- (toutes les autres options sont passées en flags)

- [ ] **Step 2: Installer les dépendances de test**

```bash
npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

- [ ] **Step 3: Vérifier que le projet démarre**

```bash
npm run dev
```
Attendu : `ready - started server on 0.0.0.0:3000`
Ctrl+C pour arrêter.

- [ ] **Step 4: Commit initial**

```bash
git init
git add .
git commit -m "chore: initialisation Next.js 14 avec TypeScript et Tailwind"
```

---

## Task 2: Configurer next.config, Tailwind et Vitest

**Files:**
- Modify: `next.config.ts`
- Modify: `tailwind.config.ts`
- Create: `vitest.config.ts`
- Create: `vitest.setup.ts`

- [ ] **Step 1: Activer l'export statique dans next.config.ts**

Remplacer le contenu de `next.config.ts` par :
```typescript
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
}

export default nextConfig
```

- [ ] **Step 2: Ajouter les tokens de couleur dans tailwind.config.ts**

Remplacer le contenu de `tailwind.config.ts` par :
```typescript
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#1B2B4B',
          light: '#2D4A7A',
        },
        brand: {
          orange: '#F97316',
          bg: '#F8FAFC',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
```

- [ ] **Step 3: Créer vitest.config.ts**

```typescript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './vitest.setup.ts',
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
})
```

- [ ] **Step 4: Créer vitest.setup.ts**

```typescript
import '@testing-library/jest-dom'
```

- [ ] **Step 5: Ajouter le script test dans package.json**

Dans `package.json`, dans la section `"scripts"`, ajouter :
```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 6: Commit**

```bash
git add next.config.ts tailwind.config.ts vitest.config.ts vitest.setup.ts package.json
git commit -m "chore: config export statique, tailwind tokens, vitest"
```

---

## Task 3: Créer data/prix.json

**Files:**
- Create: `data/prix.json`

- [ ] **Step 1: Créer le répertoire et le fichier**

Créer `data/prix.json` avec ce contenu complet :

```json
{
  "metadata": {
    "dateMAJ": "2026-01-01",
    "coefInflation": 1.08,
    "description": "Prix de base en €/unité, hors coefficients régionaux et inflation"
  },
  "coefsRegionaux": {
    "Île-de-France": 1.25,
    "Provence-Alpes-Côte d'Azur": 1.10,
    "Corse": 1.15,
    "Auvergne-Rhône-Alpes": 1.05,
    "Occitanie": 0.95,
    "Nouvelle-Aquitaine": 0.95,
    "Pays de la Loire": 0.92,
    "Centre-Val de Loire": 0.92,
    "Grand Est": 0.92,
    "Bretagne": 0.90,
    "Normandie": 0.90,
    "Hauts-de-France": 0.88,
    "Bourgogne-Franche-Comté": 0.88
  },
  "departements": {
    "75": "Île-de-France",
    "77": "Île-de-France",
    "78": "Île-de-France",
    "91": "Île-de-France",
    "92": "Île-de-France",
    "93": "Île-de-France",
    "94": "Île-de-France",
    "95": "Île-de-France",
    "04": "Provence-Alpes-Côte d'Azur",
    "05": "Provence-Alpes-Côte d'Azur",
    "06": "Provence-Alpes-Côte d'Azur",
    "13": "Provence-Alpes-Côte d'Azur",
    "83": "Provence-Alpes-Côte d'Azur",
    "84": "Provence-Alpes-Côte d'Azur",
    "20": "Corse",
    "2A": "Corse",
    "2B": "Corse",
    "01": "Auvergne-Rhône-Alpes",
    "03": "Auvergne-Rhône-Alpes",
    "07": "Auvergne-Rhône-Alpes",
    "15": "Auvergne-Rhône-Alpes",
    "26": "Auvergne-Rhône-Alpes",
    "38": "Auvergne-Rhône-Alpes",
    "42": "Auvergne-Rhône-Alpes",
    "43": "Auvergne-Rhône-Alpes",
    "63": "Auvergne-Rhône-Alpes",
    "69": "Auvergne-Rhône-Alpes",
    "73": "Auvergne-Rhône-Alpes",
    "74": "Auvergne-Rhône-Alpes",
    "09": "Occitanie",
    "11": "Occitanie",
    "12": "Occitanie",
    "30": "Occitanie",
    "31": "Occitanie",
    "32": "Occitanie",
    "34": "Occitanie",
    "46": "Occitanie",
    "48": "Occitanie",
    "65": "Occitanie",
    "66": "Occitanie",
    "81": "Occitanie",
    "82": "Occitanie",
    "16": "Nouvelle-Aquitaine",
    "17": "Nouvelle-Aquitaine",
    "19": "Nouvelle-Aquitaine",
    "23": "Nouvelle-Aquitaine",
    "24": "Nouvelle-Aquitaine",
    "33": "Nouvelle-Aquitaine",
    "40": "Nouvelle-Aquitaine",
    "47": "Nouvelle-Aquitaine",
    "64": "Nouvelle-Aquitaine",
    "79": "Nouvelle-Aquitaine",
    "86": "Nouvelle-Aquitaine",
    "87": "Nouvelle-Aquitaine",
    "44": "Pays de la Loire",
    "49": "Pays de la Loire",
    "53": "Pays de la Loire",
    "72": "Pays de la Loire",
    "85": "Pays de la Loire",
    "18": "Centre-Val de Loire",
    "28": "Centre-Val de Loire",
    "36": "Centre-Val de Loire",
    "37": "Centre-Val de Loire",
    "41": "Centre-Val de Loire",
    "45": "Centre-Val de Loire",
    "08": "Grand Est",
    "10": "Grand Est",
    "51": "Grand Est",
    "52": "Grand Est",
    "54": "Grand Est",
    "55": "Grand Est",
    "57": "Grand Est",
    "67": "Grand Est",
    "68": "Grand Est",
    "88": "Grand Est",
    "22": "Bretagne",
    "29": "Bretagne",
    "35": "Bretagne",
    "56": "Bretagne",
    "14": "Normandie",
    "27": "Normandie",
    "50": "Normandie",
    "61": "Normandie",
    "76": "Normandie",
    "02": "Hauts-de-France",
    "59": "Hauts-de-France",
    "60": "Hauts-de-France",
    "62": "Hauts-de-France",
    "80": "Hauts-de-France",
    "21": "Bourgogne-Franche-Comté",
    "25": "Bourgogne-Franche-Comté",
    "39": "Bourgogne-Franche-Comté",
    "58": "Bourgogne-Franche-Comté",
    "70": "Bourgogne-Franche-Comté",
    "71": "Bourgogne-Franche-Comté",
    "89": "Bourgogne-Franche-Comté",
    "90": "Bourgogne-Franche-Comté"
  },
  "metiers": {
    "peinture": {
      "nom": "Peinture intérieure",
      "unite": "m²",
      "description": "Peinture murs et plafonds, inclut préparation des surfaces",
      "gammes": {
        "eco": {
          "label": "Éco",
          "description": "Peinture standard, 1 couche de préparation + 1 couche finition",
          "min": 15,
          "moyen": 20,
          "max": 28
        },
        "standard": {
          "label": "Standard",
          "description": "Peinture qualité courante, 2 couches, rebouchage inclus",
          "min": 25,
          "moyen": 35,
          "max": 45
        },
        "premium": {
          "label": "Premium",
          "description": "Peinture haut de gamme, 3 couches, enduit de lissage inclus",
          "min": 45,
          "moyen": 60,
          "max": 80
        }
      }
    },
    "plomberie": {
      "nom": "Plomberie sanitaire",
      "unite": "point",
      "description": "Par point sanitaire (lavabo, évier, WC, douche, baignoire = 1 point chacun)",
      "gammes": {
        "eco": {
          "label": "Éco",
          "description": "Équipements entrée de gamme, robinetterie basique",
          "min": 200,
          "moyen": 320,
          "max": 450
        },
        "standard": {
          "label": "Standard",
          "description": "Équipements milieu de gamme, robinetterie qualité courante",
          "min": 380,
          "moyen": 550,
          "max": 750
        },
        "premium": {
          "label": "Premium",
          "description": "Équipements haut de gamme, robinetterie design, installation soignée",
          "min": 680,
          "moyen": 950,
          "max": 1350
        }
      }
    },
    "electricite": {
      "nom": "Électricité",
      "unite": "point",
      "description": "Par point électrique (prise, interrupteur, luminaire, disjoncteur = 1 point chacun)",
      "gammes": {
        "eco": {
          "label": "Éco",
          "description": "Appareillage basique, câblage apparent possible",
          "min": 80,
          "moyen": 115,
          "max": 155
        },
        "standard": {
          "label": "Standard",
          "description": "Appareillage standard, câblage encastré, mise aux normes NF C 15-100",
          "min": 120,
          "moyen": 170,
          "max": 230
        },
        "premium": {
          "label": "Premium",
          "description": "Appareillage design, domotique compatible, finitions soignées",
          "min": 190,
          "moyen": 270,
          "max": 370
        }
      }
    }
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add data/prix.json
git commit -m "feat: données prix.json avec 3 métiers, 13 régions et mapping départements"
```

---

## Task 4: lib/regions.ts (TDD)

**Files:**
- Create: `lib/__tests__/regions.test.ts`
- Create: `lib/regions.ts`

- [ ] **Step 1: Écrire le test qui échoue**

Créer `lib/__tests__/regions.test.ts` :

```typescript
import { describe, it, expect } from 'vitest'
import { isValidCodePostal, getRegionFromCodePostal } from '../regions'

describe('isValidCodePostal', () => {
  it('accepte un code postal à 5 chiffres', () => {
    expect(isValidCodePostal('75001')).toBe(true)
  })
  it('accepte un code postal commençant par 0', () => {
    expect(isValidCodePostal('01000')).toBe(true)
  })
  it('rejette un code postal trop court', () => {
    expect(isValidCodePostal('7500')).toBe(false)
  })
  it('rejette un code postal trop long', () => {
    expect(isValidCodePostal('750011')).toBe(false)
  })
  it('rejette un code postal avec lettres', () => {
    expect(isValidCodePostal('7500A')).toBe(false)
  })
  it('rejette une chaîne vide', () => {
    expect(isValidCodePostal('')).toBe(false)
  })
})

describe('getRegionFromCodePostal', () => {
  it('retourne Île-de-France pour 75001 (Paris)', () => {
    expect(getRegionFromCodePostal('75001')).toBe('Île-de-France')
  })
  it('retourne Île-de-France pour 92100 (Boulogne)', () => {
    expect(getRegionFromCodePostal('92100')).toBe('Île-de-France')
  })
  it('retourne Bretagne pour 29000 (Quimper)', () => {
    expect(getRegionFromCodePostal('29000')).toBe('Bretagne')
  })
  it("retourne Provence-Alpes-Côte d'Azur pour 13001 (Marseille)", () => {
    expect(getRegionFromCodePostal('13001')).toBe("Provence-Alpes-Côte d'Azur")
  })
  it('retourne Corse pour 20000 (Ajaccio)', () => {
    expect(getRegionFromCodePostal('20000')).toBe('Corse')
  })
  it('retourne null pour un département inconnu (99xxx)', () => {
    expect(getRegionFromCodePostal('99000')).toBeNull()
  })
  it('retourne null pour un code postal invalide', () => {
    expect(getRegionFromCodePostal('7500')).toBeNull()
  })
})
```

- [ ] **Step 2: Vérifier que le test échoue**

```bash
npm test
```
Attendu : FAIL — `Cannot find module '../regions'`

- [ ] **Step 3: Implémenter lib/regions.ts**

Créer `lib/regions.ts` :

```typescript
import prixData from '@/data/prix.json'

export function isValidCodePostal(cp: string): boolean {
  return /^\d{5}$/.test(cp)
}

export function getRegionFromCodePostal(codePostal: string): string | null {
  if (!isValidCodePostal(codePostal)) return null

  const dept = codePostal.startsWith('20') ? '20' : codePostal.slice(0, 2)
  const depts = prixData.departements as Record<string, string>
  return depts[dept] ?? null
}
```

- [ ] **Step 4: Vérifier que les tests passent**

```bash
npm test
```
Attendu : PASS — toutes les assertions de `regions.test.ts`

- [ ] **Step 5: Commit**

```bash
git add lib/regions.ts lib/__tests__/regions.test.ts
git commit -m "feat: lib/regions - validation code postal et lookup région (TDD)"
```

---

## Task 5: lib/calcul.ts (TDD)

**Files:**
- Create: `lib/__tests__/calcul.test.ts`
- Create: `lib/calcul.ts`

- [ ] **Step 1: Écrire le test qui échoue**

Créer `lib/__tests__/calcul.test.ts` :

```typescript
import { describe, it, expect } from 'vitest'
import { calculerEstimation } from '../calcul'

describe('calculerEstimation', () => {
  it('calcule le prix moyen peinture standard en Île-de-France sur 50m²', () => {
    // prix_base_moyen = 35 €/m²
    // × 50 m² = 1750
    // × coef IDF = 1.25 → 2187.5
    // × coef inflation = 1.08 → 2362.5 → arrondi 2363
    const result = calculerEstimation('peinture', 50, 'standard', 'Île-de-France')
    expect(result.moyen).toBe(2363)
  })

  it('retourne min < moyen < max', () => {
    const result = calculerEstimation('peinture', 20, 'eco', 'Bretagne')
    expect(result.min).toBeLessThan(result.moyen)
    expect(result.moyen).toBeLessThan(result.max)
  })

  it('inclut les métadonnées de calcul', () => {
    const result = calculerEstimation('electricite', 10, 'premium', 'Normandie')
    expect(result.coefRegional).toBe(0.90)
    expect(result.coefInflation).toBe(1.08)
    expect(result.region).toBe('Normandie')
    expect(result.unite).toBe('point')
  })

  it('utilise coef 1.0 pour une région inconnue', () => {
    const result = calculerEstimation('peinture', 10, 'standard', 'Région inconnue')
    // 35 × 10 × 1.0 × 1.08 = 378
    expect(result.moyen).toBe(378)
    expect(result.coefRegional).toBe(1.0)
  })

  it('calcule correctement pour plomberie éco en Hauts-de-France, 3 points', () => {
    // prix_base_moyen = 320 €/point
    // × 3 = 960
    // × 0.88 = 844.8
    // × 1.08 = 912.384 → arrondi 912
    const result = calculerEstimation('plomberie', 3, 'eco', 'Hauts-de-France')
    expect(result.moyen).toBe(912)
  })
})
```

- [ ] **Step 2: Vérifier que le test échoue**

```bash
npm test
```
Attendu : FAIL — `Cannot find module '../calcul'`

- [ ] **Step 3: Implémenter lib/calcul.ts**

Créer `lib/calcul.ts` :

```typescript
import prixData from '@/data/prix.json'

export type Gamme = 'eco' | 'standard' | 'premium'
export type Metier = 'peinture' | 'plomberie' | 'electricite'

export interface PrixBase {
  min: number
  moyen: number
  max: number
}

export interface ResultatEstimation {
  min: number
  moyen: number
  max: number
  prixBase: PrixBase
  coefRegional: number
  coefInflation: number
  region: string
  metier: Metier
  unite: string
  nomMetier: string
}

export function calculerEstimation(
  metier: Metier,
  quantite: number,
  gamme: Gamme,
  region: string
): ResultatEstimation {
  const metierData = prixData.metiers[metier as keyof typeof prixData.metiers]
  const gammeData = metierData.gammes[gamme as keyof typeof metierData.gammes]
  const coefsRegionaux = prixData.coefsRegionaux as Record<string, number>
  const coefRegional = coefsRegionaux[region] ?? 1.0
  const coefInflation = prixData.metadata.coefInflation

  const calc = (val: number) =>
    Math.round(val * quantite * coefRegional * coefInflation)

  return {
    min: calc(gammeData.min),
    moyen: calc(gammeData.moyen),
    max: calc(gammeData.max),
    prixBase: {
      min: gammeData.min,
      moyen: gammeData.moyen,
      max: gammeData.max,
    },
    coefRegional,
    coefInflation,
    region,
    metier,
    unite: metierData.unite,
    nomMetier: metierData.nom,
  }
}
```

- [ ] **Step 4: Vérifier que les tests passent**

```bash
npm test
```
Attendu : PASS — toutes les assertions de `calcul.test.ts` et `regions.test.ts`

- [ ] **Step 5: Commit**

```bash
git add lib/calcul.ts lib/__tests__/calcul.test.ts
git commit -m "feat: lib/calcul - formule d'estimation avec coefs régionaux et inflation (TDD)"
```

---

## Task 6: Composants UI de base

**Files:**
- Create: `components/ui/Button.tsx`
- Create: `components/ui/SelectCard.tsx`
- Create: `components/ui/ProgressBar.tsx`

- [ ] **Step 1: Créer Button.tsx**

```tsx
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost'
  children: React.ReactNode
}

export function Button({
  variant = 'primary',
  children,
  className = '',
  ...props
}: ButtonProps) {
  const base =
    'px-6 py-3 rounded-xl font-semibold text-sm transition-all min-h-[44px] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed'
  const variants = {
    primary:
      'bg-brand-orange text-white hover:bg-orange-600 active:bg-orange-700',
    secondary:
      'border-2 border-navy text-navy hover:bg-navy hover:text-white',
    ghost: 'text-navy hover:underline',
  }
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  )
}
```

- [ ] **Step 2: Créer SelectCard.tsx**

```tsx
interface SelectCardProps {
  label: string
  description?: string
  icon?: string
  selected: boolean
  onClick: () => void
}

export function SelectCard({
  label,
  description,
  icon,
  selected,
  onClick,
}: SelectCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left p-4 rounded-xl border-2 transition-all min-h-[44px] ${
        selected
          ? 'border-brand-orange bg-orange-50 shadow-md'
          : 'border-gray-200 bg-white hover:border-navy hover:shadow-sm'
      }`}
    >
      {icon && <span className="text-2xl mb-2 block">{icon}</span>}
      <span className="font-semibold text-navy block">{label}</span>
      {description && (
        <span className="text-sm text-gray-500 mt-1 block">{description}</span>
      )}
    </button>
  )
}
```

- [ ] **Step 3: Créer ProgressBar.tsx**

```tsx
interface ProgressBarProps {
  currentStep: number
  totalSteps: number
  labels: string[]
}

export function ProgressBar({ currentStep, totalSteps, labels }: ProgressBarProps) {
  const percent = (currentStep / totalSteps) * 100

  return (
    <div className="mb-8">
      <div className="flex justify-between mb-2">
        {labels.map((label, i) => (
          <span
            key={i}
            className={`text-xs font-medium ${
              i + 1 <= currentStep ? 'text-navy' : 'text-gray-400'
            }`}
          >
            {label}
          </span>
        ))}
      </div>
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-2 bg-brand-orange rounded-full transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="text-xs text-gray-500 mt-1">
        Étape {currentStep} sur {totalSteps}
      </p>
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add components/ui/
git commit -m "feat: composants UI Button, SelectCard, ProgressBar"
```

---

## Task 7: Layout global et landing page

**Files:**
- Modify: `app/layout.tsx`
- Modify: `app/globals.css`
- Create: `app/page.tsx`

- [ ] **Step 1: Mettre à jour app/layout.tsx**

```tsx
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'Chiffrapp — Estimez le coût de vos travaux',
  description:
    "Obtenez une estimation rapide du coût de vos travaux de rénovation en France, avec prise en compte de votre région et de l'inflation.",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <body className={`${inter.variable} font-sans bg-brand-bg text-navy antialiased`}>
        {children}
      </body>
    </html>
  )
}
```

- [ ] **Step 2: Mettre à jour app/globals.css**

Remplacer le contenu par :
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@media print {
  .no-print {
    display: none !important;
  }
  body {
    background: white;
  }
}
```

- [ ] **Step 3: Créer app/page.tsx**

```tsx
import Link from 'next/link'
import { Button } from '@/components/ui/Button'

export default function HomePage() {
  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="bg-navy text-white py-4 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <span className="text-xl font-bold">
            Chiffr<span className="text-brand-orange">app</span>
          </span>
          <span className="text-sm text-gray-300 hidden sm:block">
            Estimation de travaux en France
          </span>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-navy text-white py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl font-bold mb-6 leading-tight">
            Estimez le coût de vos{' '}
            <span className="text-brand-orange">travaux</span> en quelques clics
          </h1>
          <p className="text-lg text-gray-300 mb-10 max-w-xl mx-auto">
            Peinture, plomberie, électricité — obtenez une estimation adaptée
            à votre région et à l'inflation actuelle. Gratuit et immédiat.
          </p>
          <Link href="/estimer">
            <Button className="text-base px-8 py-4 text-lg">
              Estimer mes travaux →
            </Button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-8">
          {[
            {
              icon: '📍',
              title: 'Adapté à votre région',
              desc: 'Les prix varient selon les régions. Notre outil intègre les coefficients régionaux officiels.',
            },
            {
              icon: '📈',
              title: 'Actualisé avec l'inflation',
              desc: 'Les prix de base sont mis à jour régulièrement pour refléter l'inflation du secteur BTP.',
            },
            {
              icon: '⚡',
              title: 'Résultat immédiat',
              desc: 'Pas d'inscription, pas d'attente. Votre estimation en moins d'une minute.',
            },
          ].map((f) => (
            <div key={f.title} className="bg-white rounded-2xl p-6 shadow-sm">
              <span className="text-3xl mb-4 block">{f.icon}</span>
              <h3 className="font-bold text-navy mb-2">{f.title}</h3>
              <p className="text-sm text-gray-600">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA bas */}
      <section className="bg-navy text-white py-14 px-6 text-center">
        <h2 className="text-2xl font-bold mb-4">Prêt à chiffrer vos travaux ?</h2>
        <Link href="/estimer">
          <Button className="text-base px-8 py-4">
            Démarrer l'estimation
          </Button>
        </Link>
      </section>

      <footer className="text-center text-xs text-gray-400 py-6">
        © 2026 Chiffrapp — Estimations à titre indicatif
      </footer>
    </main>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add app/layout.tsx app/globals.css app/page.tsx
git commit -m "feat: layout global et landing page"
```

---

## Task 8: Wizard — WizardShell + Step1 + Step2

**Files:**
- Create: `components/wizard/WizardShell.tsx`
- Create: `components/wizard/Step1CodePostal.tsx`
- Create: `components/wizard/Step2TypeTravaux.tsx`

- [ ] **Step 1: Créer WizardShell.tsx**

```tsx
import { ProgressBar } from '@/components/ui/ProgressBar'

const STEP_LABELS = ['Localisation', 'Type travaux', 'Quantité', 'Gamme']

interface WizardShellProps {
  currentStep: number
  children: React.ReactNode
}

export function WizardShell({ currentStep, children }: WizardShellProps) {
  return (
    <div className="min-h-screen bg-brand-bg py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Logo */}
        <div className="text-center mb-6">
          <span className="text-xl font-bold text-navy">
            Chiffr<span className="text-brand-orange">app</span>
          </span>
        </div>

        {/* Progress */}
        <ProgressBar
          currentStep={currentStep}
          totalSteps={4}
          labels={STEP_LABELS}
        />

        {/* Step content */}
        <div className="bg-white rounded-2xl shadow-sm p-6 sm:p-8">
          {children}
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Créer Step1CodePostal.tsx**

```tsx
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { isValidCodePostal, getRegionFromCodePostal } from '@/lib/regions'

interface Step1Props {
  codePostal: string
  region: string
  onNext: (codePostal: string, region: string) => void
}

export function Step1CodePostal({ codePostal: initialCP, region: initialRegion, onNext }: Step1Props) {
  const [cp, setCp] = useState(initialCP)
  const [region, setRegion] = useState(initialRegion)
  const [error, setError] = useState('')

  function handleChange(value: string) {
    const clean = value.replace(/\D/g, '').slice(0, 5)
    setCp(clean)
    setError('')

    if (clean.length === 5) {
      if (!isValidCodePostal(clean)) {
        setError('Code postal invalide.')
        setRegion('')
        return
      }
      const found = getRegionFromCodePostal(clean)
      if (!found) {
        setError('Département non reconnu. Vérifiez votre code postal.')
        setRegion('')
      } else {
        setRegion(found)
        setError('')
      }
    } else {
      setRegion('')
    }
  }

  const canProceed = isValidCodePostal(cp) && !!region

  return (
    <div>
      <h2 className="text-2xl font-bold text-navy mb-2">Où se situent vos travaux ?</h2>
      <p className="text-gray-500 mb-6">Votre région influence les prix locaux.</p>

      <label className="block mb-2 font-medium text-navy" htmlFor="cp">
        Code postal
      </label>
      <input
        id="cp"
        type="text"
        inputMode="numeric"
        value={cp}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Ex : 75001"
        className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-lg focus:outline-none focus:border-navy transition-colors"
        maxLength={5}
      />

      {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

      {region && !error && (
        <div className="mt-3 flex items-center gap-2 text-sm font-medium text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
          <span>📍</span>
          <span>Région détectée : <strong>{region}</strong></span>
        </div>
      )}

      <div className="mt-8 flex justify-end">
        <Button onClick={() => onNext(cp, region)} disabled={!canProceed}>
          Suivant →
        </Button>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Créer Step2TypeTravaux.tsx**

```tsx
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { SelectCard } from '@/components/ui/SelectCard'
import type { Metier } from '@/lib/calcul'

const METIERS: { id: Metier; icon: string; label: string; description: string }[] = [
  {
    id: 'peinture',
    icon: '🖌️',
    label: 'Peinture intérieure',
    description: 'Murs, plafonds, préparation des surfaces',
  },
  {
    id: 'plomberie',
    icon: '🔧',
    label: 'Plomberie sanitaire',
    description: 'Lavabo, évier, WC, douche, baignoire',
  },
  {
    id: 'electricite',
    icon: '⚡',
    label: 'Électricité',
    description: 'Prises, interrupteurs, luminaires, tableau',
  },
]

interface Step2Props {
  metier: Metier | ''
  onNext: (metier: Metier) => void
  onBack: () => void
}

export function Step2TypeTravaux({ metier: initialMetier, onNext, onBack }: Step2Props) {
  const [selected, setSelected] = useState<Metier | ''>(initialMetier)

  return (
    <div>
      <h2 className="text-2xl font-bold text-navy mb-2">Quel type de travaux ?</h2>
      <p className="text-gray-500 mb-6">Sélectionnez le corps de métier principal.</p>

      <div className="flex flex-col gap-3">
        {METIERS.map((m) => (
          <SelectCard
            key={m.id}
            icon={m.icon}
            label={m.label}
            description={m.description}
            selected={selected === m.id}
            onClick={() => setSelected(m.id)}
          />
        ))}
      </div>

      <div className="mt-8 flex justify-between">
        <Button variant="secondary" onClick={onBack}>
          ← Précédent
        </Button>
        <Button onClick={() => onNext(selected as Metier)} disabled={!selected}>
          Suivant →
        </Button>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add components/wizard/
git commit -m "feat: WizardShell, Step1CodePostal, Step2TypeTravaux"
```

---

## Task 9: Wizard — Step3, Step4 et page d'assemblage

**Files:**
- Create: `components/wizard/Step3Surface.tsx`
- Create: `components/wizard/Step4Gamme.tsx`
- Create: `app/estimer/page.tsx`

- [ ] **Step 1: Créer Step3Surface.tsx**

```tsx
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import type { Metier } from '@/lib/calcul'
import prixData from '@/data/prix.json'

interface Step3Props {
  metier: Metier
  quantite: number
  onNext: (quantite: number) => void
  onBack: () => void
}

export function Step3Surface({ metier, quantite: initialQuantite, onNext, onBack }: Step3Props) {
  const [quantite, setQuantite] = useState(initialQuantite > 0 ? String(initialQuantite) : '')
  const metierData = prixData.metiers[metier as keyof typeof prixData.metiers]
  const unite = metierData.unite
  const nom = metierData.nom

  const numVal = parseFloat(quantite)
  const isValid = !isNaN(numVal) && numVal > 0

  const placeholder = unite === 'm²' ? 'Ex : 45' : 'Ex : 8'
  const label = unite === 'm²'
    ? `Surface en m² à peindre`
    : `Nombre de points (${nom.toLowerCase()})`

  return (
    <div>
      <h2 className="text-2xl font-bold text-navy mb-2">Quelle quantité ?</h2>
      <p className="text-gray-500 mb-6">{label}</p>

      <div className="relative">
        <input
          type="number"
          min="1"
          value={quantite}
          onChange={(e) => setQuantite(e.target.value)}
          placeholder={placeholder}
          className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-lg focus:outline-none focus:border-navy transition-colors pr-16"
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium">
          {unite}
        </span>
      </div>

      {quantite && !isValid && (
        <p className="text-red-500 text-sm mt-2">Veuillez entrer une valeur supérieure à 0.</p>
      )}

      <div className="mt-8 flex justify-between">
        <Button variant="secondary" onClick={onBack}>
          ← Précédent
        </Button>
        <Button onClick={() => onNext(numVal)} disabled={!isValid}>
          Suivant →
        </Button>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Créer Step4Gamme.tsx**

```tsx
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { SelectCard } from '@/components/ui/SelectCard'
import type { Gamme, Metier } from '@/lib/calcul'
import prixData from '@/data/prix.json'

interface Step4Props {
  metier: Metier
  gamme: Gamme | ''
  onSubmit: (gamme: Gamme) => void
  onBack: () => void
}

export function Step4Gamme({ metier, gamme: initialGamme, onSubmit, onBack }: Step4Props) {
  const [selected, setSelected] = useState<Gamme | ''>(initialGamme)
  const metierData = prixData.metiers[metier as keyof typeof prixData.metiers]

  const gammes: { id: Gamme; icon: string }[] = [
    { id: 'eco', icon: '💚' },
    { id: 'standard', icon: '⭐' },
    { id: 'premium', icon: '✨' },
  ]

  return (
    <div>
      <h2 className="text-2xl font-bold text-navy mb-2">Quelle gamme ?</h2>
      <p className="text-gray-500 mb-6">Le niveau de prestation souhaité.</p>

      <div className="flex flex-col gap-3">
        {gammes.map(({ id, icon }) => {
          const g = metierData.gammes[id]
          return (
            <SelectCard
              key={id}
              icon={icon}
              label={g.label}
              description={`${g.description} — à partir de ${g.min} €/${metierData.unite}`}
              selected={selected === id}
              onClick={() => setSelected(id)}
            />
          )
        })}
      </div>

      <div className="mt-8 flex justify-between">
        <Button variant="secondary" onClick={onBack}>
          ← Précédent
        </Button>
        <Button onClick={() => onSubmit(selected as Gamme)} disabled={!selected}>
          Calculer mon estimation →
        </Button>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Créer app/estimer/page.tsx**

```tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { WizardShell } from '@/components/wizard/WizardShell'
import { Step1CodePostal } from '@/components/wizard/Step1CodePostal'
import { Step2TypeTravaux } from '@/components/wizard/Step2TypeTravaux'
import { Step3Surface } from '@/components/wizard/Step3Surface'
import { Step4Gamme } from '@/components/wizard/Step4Gamme'
import type { Metier, Gamme } from '@/lib/calcul'

interface WizardState {
  codePostal: string
  region: string
  metier: Metier | ''
  quantite: number
  gamme: Gamme | ''
}

const INITIAL_STATE: WizardState = {
  codePostal: '',
  region: '',
  metier: '',
  quantite: 0,
  gamme: '',
}

export default function EstimerPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [state, setState] = useState<WizardState>(INITIAL_STATE)

  function handleStep1(codePostal: string, region: string) {
    setState((s) => ({ ...s, codePostal, region }))
    setStep(2)
  }

  function handleStep2(metier: Metier) {
    setState((s) => ({ ...s, metier, quantite: 0, gamme: '' }))
    setStep(3)
  }

  function handleStep3(quantite: number) {
    setState((s) => ({ ...s, quantite }))
    setStep(4)
  }

  function handleStep4(gamme: Gamme) {
    const params = new URLSearchParams({
      metier: state.metier as string,
      quantite: String(state.quantite),
      gamme,
      region: state.region,
    })
    router.push(`/resultat?${params.toString()}`)
  }

  return (
    <WizardShell currentStep={step}>
      {step === 1 && (
        <Step1CodePostal
          codePostal={state.codePostal}
          region={state.region}
          onNext={handleStep1}
        />
      )}
      {step === 2 && (
        <Step2TypeTravaux
          metier={state.metier}
          onNext={handleStep2}
          onBack={() => setStep(1)}
        />
      )}
      {step === 3 && state.metier && (
        <Step3Surface
          metier={state.metier}
          quantite={state.quantite}
          onNext={handleStep3}
          onBack={() => setStep(2)}
        />
      )}
      {step === 4 && state.metier && (
        <Step4Gamme
          metier={state.metier}
          gamme={state.gamme}
          onSubmit={handleStep4}
          onBack={() => setStep(3)}
        />
      )}
    </WizardShell>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add components/wizard/Step3Surface.tsx components/wizard/Step4Gamme.tsx app/estimer/
git commit -m "feat: Step3Surface, Step4Gamme et page wizard assemblée"
```

---

## Task 10: Page de résultat

**Files:**
- Create: `app/resultat/page.tsx`

- [ ] **Step 1: Créer app/resultat/page.tsx**

```tsx
'use client'

import { Suspense, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { calculerEstimation } from '@/lib/calcul'
import type { Metier, Gamme } from '@/lib/calcul'
import { Button } from '@/components/ui/Button'
import prixData from '@/data/prix.json'

function formatEur(val: number) {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(val)
}

function ResultatContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [detailOpen, setDetailOpen] = useState(false)

  const metier = searchParams.get('metier') as Metier
  const quantite = parseFloat(searchParams.get('quantite') ?? '0')
  const gamme = searchParams.get('gamme') as Gamme
  const region = searchParams.get('region') ?? ''

  if (!metier || !quantite || !gamme || !region) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 mb-4">Paramètres manquants.</p>
          <Link href="/estimer"><Button>Faire une estimation</Button></Link>
        </div>
      </div>
    )
  }

  const result = calculerEstimation(metier, quantite, gamme, region)
  const metierData = prixData.metiers[metier as keyof typeof prixData.metiers]
  const gammeData = metierData.gammes[gamme as keyof typeof metierData.gammes]

  const cartes = [
    { label: 'Estimation basse', value: result.min, color: 'bg-blue-50 border-blue-200', textColor: 'text-blue-700' },
    { label: 'Estimation moyenne', value: result.moyen, color: 'bg-orange-50 border-brand-orange', textColor: 'text-brand-orange', highlight: true },
    { label: 'Estimation haute', value: result.max, color: 'bg-gray-50 border-gray-200', textColor: 'text-gray-700' },
  ]

  return (
    <div className="min-h-screen bg-brand-bg">
      {/* Header */}
      <header className="bg-navy text-white py-4 px-6 no-print">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <span className="text-xl font-bold">
            Chiffr<span className="text-brand-orange">app</span>
          </span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-navy mb-2">Votre estimation</h1>

        {/* Récapitulatif */}
        <div className="bg-white rounded-2xl p-4 shadow-sm mb-6 flex flex-wrap gap-4 text-sm">
          <span className="flex items-center gap-1"><span>📍</span><strong>{region}</strong></span>
          <span className="flex items-center gap-1"><span>🔨</span><strong>{metierData.nom}</strong></span>
          <span className="flex items-center gap-1"><span>📐</span><strong>{quantite} {metierData.unite}</strong></span>
          <span className="flex items-center gap-1"><span>⭐</span><strong>{gammeData.label}</strong></span>
        </div>

        {/* 3 cartes */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          {cartes.map((c) => (
            <div key={c.label} className={`rounded-2xl border-2 p-5 text-center ${c.color} ${c.highlight ? 'shadow-md' : ''}`}>
              <p className="text-sm font-medium text-gray-600 mb-2">{c.label}</p>
              <p className={`text-3xl font-bold ${c.textColor}`}>{formatEur(c.value)}</p>
            </div>
          ))}
        </div>

        {/* Détail du calcul */}
        <div className="bg-white rounded-2xl shadow-sm mb-6 overflow-hidden">
          <button
            className="w-full flex items-center justify-between px-6 py-4 font-semibold text-navy hover:bg-gray-50 transition-colors"
            onClick={() => setDetailOpen((o) => !o)}
          >
            <span>Détail du calcul</span>
            <span>{detailOpen ? '▲' : '▼'}</span>
          </button>
          {detailOpen && (
            <div className="px-6 pb-6 text-sm text-gray-700 space-y-2 border-t border-gray-100 pt-4">
              <div className="flex justify-between">
                <span>Prix de base ({gammeData.label})</span>
                <span>{result.prixBase.moyen} €/{result.unite}</span>
              </div>
              <div className="flex justify-between">
                <span>Quantité</span>
                <span>{quantite} {result.unite}</span>
              </div>
              <div className="flex justify-between">
                <span>Sous-total</span>
                <span>{result.prixBase.moyen * quantite} €</span>
              </div>
              <div className="flex justify-between">
                <span>Coefficient régional ({region})</span>
                <span>× {result.coefRegional.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Coefficient inflation</span>
                <span>× {result.coefInflation.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold border-t border-gray-200 pt-2 mt-2">
                <span>Estimation moyenne</span>
                <span>{formatEur(result.moyen)}</span>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 no-print">
          <Button variant="secondary" onClick={() => window.print()} className="flex-1">
            🖨️ Imprimer / PDF
          </Button>
          <Button onClick={() => router.push('/estimer')} className="flex-1">
            Refaire une estimation
          </Button>
        </div>

        <p className="text-xs text-gray-400 mt-6 text-center">
          Estimation indicative. Les prix réels peuvent varier selon les conditions du chantier et les artisans.
        </p>
      </main>
    </div>
  )
}

export default function ResultatPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-navy font-medium">Calcul en cours...</div>
      </div>
    }>
      <ResultatContent />
    </Suspense>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add app/resultat/
git commit -m "feat: page résultat avec estimation, détail calcul et export PDF"
```

---

## Task 11: Build de vérification et lancement

**Files:** aucun fichier modifié — vérification uniquement

- [ ] **Step 1: Lancer les tests unitaires**

```bash
npm test
```
Attendu : PASS sur tous les fichiers `*.test.ts`

- [ ] **Step 2: Lancer le build statique**

```bash
npm run build
```
Attendu : succès sans erreurs TypeScript ni erreurs de build. Un dossier `out/` doit être créé.

Si erreur TypeScript : corriger les types dans le fichier mentionné dans le message d'erreur.

- [ ] **Step 3: Lancer le serveur de développement**

```bash
npm run dev
```
Attendu : serveur disponible sur `http://localhost:3000`

- [ ] **Step 4: Vérifier manuellement les parcours**

Ouvrir `http://localhost:3000` et vérifier :
1. Landing page s'affiche avec header navy et bouton orange
2. Clic sur "Estimer mes travaux" → `/estimer` avec progress bar
3. Étape 1 : saisir `75001` → région "Île-de-France" apparaît en vert
4. Étape 2 : sélectionner "Peinture intérieure"
5. Étape 3 : saisir `50` m²
6. Étape 4 : sélectionner "Standard" → clic "Calculer"
7. Page résultat : 3 cartes avec montants en euros, détail du calcul ouvre en accordéon
8. Bouton "Imprimer / PDF" déclenche la boîte de dialogue d'impression

- [ ] **Step 5: Commit final**

```bash
git add .
git commit -m "chore: vérification build et tests passants"
```
