import Link from 'next/link'
import { FiUsers, FiExternalLink } from 'react-icons/fi'

export default function HomePage() {
  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-6">
            <h1 className="text-5xl md:text-6xl font-bold">
              <span className="text-white">Bienvenue chez</span>
              <br />
              <span className="gradient-text">NotSoBad</span>
            </h1>
            <p className="text-gray-300 text-lg">
              Une faction dynamique présente sur Paladium, rassemblant des
              joueurs passionnés et motivés pour l'aventure !
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/presentation" className="btn-primary flex items-center space-x-2">
                <FiUsers className="w-5 h-5" />
                <span>Découvrir l'équipe !</span>
              </Link>
            </div>
          </div>

          {/* Right Graphic */}
          <div className="hidden md:block">
            <div className="relative w-full h-96">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-64 h-64 bg-primary/20 rounded-2xl rotate-12 blur-3xl"></div>
                <div className="absolute w-48 h-48 bg-primary/30 rounded-xl -rotate-12 blur-2xl"></div>
                <div className="absolute w-32 h-32 bg-primary/40 rounded-lg rotate-45 blur-xl"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Paladium Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="card">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-6">
              <h2 className="text-4xl font-bold">
                <span className="text-white">C'est quoi </span>
                <span className="gradient-text">Paladium ?</span>
              </h2>
              <p className="text-gray-300">
                Paladium est un serveur Minecraft francophone unique, connu
                pour ses mécaniques originales et sa communauté active.
              </p>
              <p className="text-gray-300">
                Communauté Paladium - Passion, entraide et fun !
              </p>
              <a
                href="https://paladium-pvp.fr"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
              >
                <FiExternalLink className="w-5 h-5" />
                <span>Site Officiel de Paladium</span>
              </a>
            </div>

            {/* Right Stats */}
            <div className="grid grid-cols-2 gap-8">
              <div className="text-center">
                <div className="text-5xl font-bold gradient-text mb-2">150k</div>
                <div className="text-gray-300">Joueurs uniques</div>
              </div>
              <div className="text-center">
                <div className="text-5xl font-bold gradient-text mb-2">4000</div>
                <div className="text-gray-300">Joueurs journaliers</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

