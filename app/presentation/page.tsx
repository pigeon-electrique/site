"use client"

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { FiUsers, FiAward, FiShield, FiZap } from 'react-icons/fi'

function JoinButton() {
  const { data: session } = useSession()
  const router = useRouter()

  const handleClick = (e: any) => {
    e.preventDefault()
    if (session) {
      router.push('/recrutement')
    } else {
      router.push('/register')
    }
  }

  return (
    <button onClick={handleClick} className="btn-primary inline-flex items-center space-x-2">
      <FiUsers className="w-5 h-5" />
      <span>Nous rejoindre</span>
    </button>
  )
}

export default function PresentationPage() {
  return (
    <main className="min-h-screen py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <section className="text-center mb-20">
          <h1 className="text-5xl md:text-6xl font-bold mb-6">
            <span className="text-white">Découvrez</span>
            <br />
            <span className="gradient-text">NotSoBad</span>
          </h1>
          <p className="text-gray-300 text-lg max-w-3xl mx-auto">
            Plus qu'une simple faction, nous sommes une famille unie par la
            passion du jeu et l'esprit d'équipe sur Paladium.
          </p>
        </section>

        {/* Stats */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20">
          <div className="text-center">
            <div className="text-4xl font-bold gradient-text mb-2">50+</div>
            <div className="text-gray-300">Membres</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold gradient-text mb-2">2+</div>
            <div className="text-gray-300">Années</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold gradient-text mb-2">Top 5</div>
            <div className="text-gray-300">Classement</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold gradient-text mb-2">24/7</div>
            <div className="text-gray-300">Actif</div>
          </div>
        </section>

        {/* Main Content */}
        <section className="card">
          <div className="grid md:grid-cols-2 gap-12">
            {/* Left - History */}
              <div className="space-y-6">
              <h2 className="text-4xl font-bold">
                <span className="text-white">Notre </span>
                <span className="gradient-text">Histoire</span>
              </h2>
              <p className="text-gray-300 leading-relaxed">
                Fondée en 2023 par une poignée de joueurs passionnés, NotSoBad
                est née de la volonté de créer une faction différente sur
                Paladium. Nous avons grandi ensemble, développé nos compétences
                et créé des liens durables. Aujourd'hui, nous sommes fiers
                d'être l'une des factions les plus respectées du serveur.
              </p>
              {
                // Button redirects to /register if visitor, or to /recrutement if authenticated
              }
              <JoinButton />
            </div>

            {/* Right - Features Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="card p-6">
                <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center mb-4">
                  <FiAward className="w-6 h-6 text-yellow-500" />
                </div>
                <h3 className="text-white font-semibold mb-2">Top 5 Faction</h3>
                <p className="text-gray-400 text-sm">
                  Classement mensuel sur Paladium
                </p>
              </div>

              <div className="card p-6">
                <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mb-4">
                  <FiShield className="w-6 h-6 text-blue-500" />
                </div>
                <h3 className="text-white font-semibold mb-2">Base Légendaire</h3>
                <p className="text-gray-400 text-sm">
                  Architecture remarquable reconnue
                </p>
              </div>

              <div className="card p-6">
                <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mb-4">
                  <FiUsers className="w-6 h-6 text-green-500" />
                </div>
                <h3 className="text-white font-semibold mb-2">Communauté Active</h3>
                <p className="text-gray-400 text-sm">
                  Plus de 50 membres actifs
                </p>
              </div>

              <div className="card p-6">
                <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center mb-4">
                  <FiZap className="w-6 h-6 text-red-500" />
                </div>
                <h3 className="text-white font-semibold mb-2">Maîtrise PvP</h3>
                <p className="text-gray-400 text-sm">
                  Victoires en combat faction
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}

