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
            à votre région et à l&apos;inflation actuelle. Gratuit et immédiat.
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
              desc: "Les prix varient selon les régions. Notre outil intègre les coefficients régionaux officiels.",
            },
            {
              icon: '📈',
              title: "Actualisé avec l'inflation",
              desc: "Les prix de base sont mis à jour régulièrement pour refléter l'inflation du secteur BTP.",
            },
            {
              icon: '⚡',
              title: 'Résultat immédiat',
              desc: "Pas d'inscription, pas d'attente. Votre estimation en moins d'une minute.",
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
            Démarrer l&apos;estimation
          </Button>
        </Link>
      </section>

      <footer className="text-center text-xs text-gray-400 py-6">
        © 2026 Chiffrapp — Estimations à titre indicatif
      </footer>
    </main>
  )
}
