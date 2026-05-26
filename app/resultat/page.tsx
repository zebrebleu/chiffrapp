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
