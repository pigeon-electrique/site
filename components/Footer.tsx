import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-dark-light text-gray-300 border-t border-dark-lighter mt-12">
      <div className="max-w-7xl mx-auto px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h4 className="text-white font-semibold mb-2">À propos</h4>
            <p className="text-sm">NotSoBad — faction active sur le serveur Paladium. Communauté, recrutement et support.</p>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-2">Liens utiles</h4>
            <ul className="space-y-1 text-sm">
              <li>
                <Link href="https://paladium-pvp.fr" className="hover:text-primary">Site officiel Paladium</Link>
              </li>
              <li>
                <Link href="https://discord.gg/YjrWHjtqz2" className="hover:text-primary">Discord</Link>
              </li>
            </ul>
          </div>

          <div className="text-sm">
            <h4 className="text-white font-semibold mb-2">© 2025 Notsobad | Paladium</h4>
            <p>© 2025 Notsobad | Paladium . Tous droits réservés.</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
