# Chiffrapp — Design Spec

**Date :** 2026-05-26  
**Statut :** Approuvé  
**Stack :** Next.js 14 App Router · TypeScript · TailwindCSS · Déploiement Vercel

---

## 1. Objectif

Chiffrapp est un site web statique permettant d'estimer le coût de travaux de rénovation en France. Il prend en compte la localisation (région via code postal) et l'inflation.

**Utilisateurs cibles :**
- Particuliers souhaitant une estimation rapide
- Artisans voulant chiffrer un devis rapidement

**V1 périmètre :** 3 métiers (peinture, plomberie, électricité), données 100% statiques, pas de base de données.

---

## 2. Architecture

Site Next.js 14 avec `output: 'export'` (statique), toute la logique de calcul côté client.

```
chiffrapp/
├── app/
│   ├── layout.tsx              ← Layout global (Inter, metadata)
│   ├── page.tsx                ← Landing page
│   ├── estimer/
│   │   └── page.tsx            ← Wizard multi-step
│   └── resultat/
│       └── page.tsx            ← Page de résultat
├── components/
│   ├── wizard/
│   │   ├── WizardShell.tsx     ← Conteneur + barre de progression
│   │   ├── Step1CodePostal.tsx
│   │   ├── Step2TypeTravaux.tsx
│   │   ├── Step3Surface.tsx
│   │   └── Step4Gamme.tsx
│   └── ui/
│       ├── Button.tsx
│       ├── Card.tsx
│       └── ProgressBar.tsx
├── data/
│   └── prix.json               ← Données statiques (prix, coefs)
└── lib/
    ├── calcul.ts               ← Logique de calcul
    └── regions.ts              ← Mapping département → région
```

---

## 3. Données — prix.json

Structure du fichier `/data/prix.json` :

```json
{
  "metadata": {
    "dateMAJ": "2026-01-01",
    "coefInflation": 1.08
  },
  "coefsRegionaux": {
    "Île-de-France": 1.25,
    "Provence-Alpes-Côte d'Azur": 1.10,
    ...
  },
  "departements": {
    "75": "Île-de-France",
    "13": "Provence-Alpes-Côte d'Azur",
    ...
  },
  "metiers": {
    "peinture": {
      "nom": "Peinture intérieure",
      "unite": "m²",
      "gammes": {
        "eco":      { "min": 15, "moyen": 20, "max": 28 },
        "standard": { "min": 25, "moyen": 35, "max": 45 },
        "premium":  { "min": 45, "moyen": 60, "max": 80 }
      }
    },
    "plomberie": { ... },
    "electricite": { ... }
  }
}
```

Les prix sont en €/m² (ou €/point pour l'électricité), hors coefs.

---

## 4. Flux de données

### État du wizard
Géré avec `useState` dans `estimer/page.tsx` :

```ts
type WizardState = {
  codePostal: string
  region: string
  metier: 'peinture' | 'plomberie' | 'electricite'
  surface: number
  gamme: 'eco' | 'standard' | 'premium'
}
```

### Passage vers la page résultat
Via query string (URL params) au moment de la soumission finale :
```
/resultat?metier=peinture&surface=45&gamme=standard&region=Île-de-France
```
Cela permet de partager ou bookmarker un résultat.

### Formule de calcul
```
prix_final = prix_base(gamme) × coef_régional × coef_inflation
```
Calculée pour les 3 valeurs (min, moyen, max) → affichage de la fourchette.

---

## 5. Wizard — Étapes

| # | Composant | Champ | Validation |
|---|-----------|-------|-----------|
| 1 | Step1CodePostal | Code postal (input 5 chiffres) → région auto-détectée | Format valide + département connu |
| 2 | Step2TypeTravaux | Cartes cliquables : Peinture / Plomberie / Électricité | 1 sélection requise |
| 3 | Step3Surface | Input numérique avec label contextuel (m² ou points) | Valeur > 0 |
| 4 | Step4Gamme | 3 cartes : Éco / Standard / Premium avec description | 1 sélection requise |

Navigation : boutons "Précédent" et "Suivant/Calculer", barre de progression 4 étapes en haut.

---

## 6. Page de résultat

**Sections :**
1. **Récapitulatif** : région, type de travaux, surface, gamme sélectionnée
2. **3 cartes d'estimation** : Estimation basse / Estimation moyenne / Estimation haute (en €)
3. **Détail du calcul** (accordéon) : prix de base × coef régional × coef inflation, avec valeurs numériques
4. **Actions** :
   - "Imprimer / Exporter PDF" → `window.print()` + CSS `@media print`
   - "Refaire une estimation" → retour `/estimer`

---

## 7. Design System

| Token | Valeur |
|-------|--------|
| `navy` | `#1B2B4B` |
| `orange` | `#F97316` (Tailwind `orange-500`) |
| `background` | `#F8FAFC` |
| Police | Inter (Google Fonts) |
| Radius | `rounded-xl` (12px) |
| Shadow | `shadow-sm` par défaut, `shadow-md` au hover |

**Approche mobile-first :** layouts 1 colonne sur mobile, 2 colonnes sur `lg:` (1024px+). Composants touch-friendly (hauteur min 44px pour les boutons et cartes cliquables).

---

## 8. Ce qui est hors scope (V1)

- Authentification / sauvegarde d'estimations
- Base de données ou API externe
- Plus de 3 métiers
- Comparaison devis artisan
- Devis PDF avec en-tête personnalisé (juste `window.print()`)
