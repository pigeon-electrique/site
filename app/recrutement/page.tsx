'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { FiUsers } from 'react-icons/fi'
import toast from 'react-hot-toast'

const applicationSchema = z.object({
  age: z.string().min(1, 'L\'âge est requis').max(10),
  paladiumExperience: z.string().min(1, 'Ce champ est requis').max(500),
  playtime: z.string().min(1, 'Ce champ est requis').max(200),
  whyJoin: z.string().min(30, 'Veuillez expliquer pourquoi vous souhaitez nous rejoindre').max(700),
  qualities: z.string().min(1, 'Ce champ est requis').max(200),
  firstJob: z.string().max(200).optional(),
  discovery: z.string().min(5, 'Ce champ est requis').max(500),
  previousFactions: z.string().min(10, 'Ce champ est requis').max(300),
  micro: z.string().min(1, 'Ce champ est requis').max(50),
  money: z.string().max(70).optional(),
  discord: z.string().min(1, 'Votre discord est requis').max(70),
})

type ApplicationForm = z.infer<typeof applicationSchema>

const questions = [
  { id: 'age', label: 'Quel âge as-tu ?', required: true },
  { id: 'paladiumExperience', label: 'Depuis combien de temps joue tu as Paladium ?', required: true, placeholder: 'Ex: 2 ans, depuis 2023...' },
  { id: 'playtime', label: 'Combien de temps joue tu par semaine ?', required: true, placeholder: 'Ex : 20h/10h...' },
  { id: 'whyJoin', label: 'Pourquoi souhaite tu rejoindre la NotSoBad ?', required: true, textarea: true },
  { id: 'qualities', label: 'Quels sont tes qualités ?', required: true, placeholder: 'Ex : J\'ai un bon sens de l\'humour' },
  { id: 'firstJob', label: 'Quels metier farm tu en premier ?', required: true, placeholder: 'Ex: Farmer/Hunter...' },
  { id: 'discovery', label: 'Comment as tu découvert/e notre faction ?', required: true, placeholder: 'Ex: Sur internet/Drop2BC...' },
  { id: 'previousFactions', label: 'Quelles-sont tes anciennes factions ?', required: true },
  { id: 'micro', label: 'As tu un micro fonctionnel ?', required: true },
  { id: 'money', label: 'Combien de money possède tu en jeu ?', required: true, placeholder: 'Ex : 10k/300k/1million...' },
  { id: 'discord', label: 'Votre Discord', required: true, placeholder: 'Ex: Pseudo#1234' },
]

export default function RecrutementPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ApplicationForm>({
    resolver: zodResolver(applicationSchema),
  })

  useEffect(() => {
    if (!session) {
      router.push('/login')
    }
  }, [session, router])

  const onSubmit = async (data: ApplicationForm) => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/recrutement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (!response.ok) {
        toast.error(result.error || 'Une erreur est survenue')
        return
      }

      toast.success('Candidature envoyée avec succès !')
      router.push('/tickets')
    } catch (error) {
      toast.error('Une erreur est survenue')
    } finally {
      setIsLoading(false)
    }
  }

  if (!session) {
    return null
  }

  return (
    <main className="min-h-screen py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="mx-auto w-20 h-20 bg-gradient-orange rounded-xl flex items-center justify-center mb-6">
            <FiUsers className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="text-white">Rejoignez</span>
            <br />
            <span className="gradient-text">NotSoBad</span>
          </h1>
          <p className="text-gray-300 text-lg">
            Vous souhaitez faire partie de notre faction ? Remplissez ce
            formulaire de candidature et montrez-nous pourquoi vous devriez nous
            rejoindre !
          </p>
        </div>

        {/* Prerequisites */}
        <div className="card mb-8">
          <h2 className="text-xl font-semibold text-white mb-4">Pré-requis</h2>
          <ul className="space-y-2">
            <li className="flex items-center space-x-2 text-gray-300">
              <span className="text-primary">•</span>
              <span>Âge minimum: 13 ans</span>
            </li>
            <li className="flex items-center space-x-2 text-gray-300">
              <span className="text-primary">•</span>
              <span>Activité régulière</span>
            </li>
            <li className="flex items-center space-x-2 text-gray-300">
              <span className="text-primary">•</span>
              <span>Discord obligatoire</span>
            </li>
            <li className="flex items-center space-x-2 text-gray-300">
              <span className="text-primary">•</span>
              <span>Esprit d'équipe</span>
            </li>
          </ul>
        </div>

        {/* Application Form */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <FiUsers className="w-6 h-6 text-primary" />
              <h2 className="text-xl font-semibold text-white">
                Formulaire de candidature
              </h2>
            </div>
            <div className="px-4 py-2 bg-primary/20 rounded-lg">
              <span className="text-primary font-semibold">AdminNSB</span>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {questions.map((question, index) => (
              <div key={question.id}>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  {index + 1}. {question.label}
                  {question.required && <span className="text-primary ml-1">*</span>}
                </label>
                {question.textarea ? (
                  <textarea
                    {...register(question.id as keyof ApplicationForm)}
                    rows={4}
                    className="input-field w-full resize-none"
                    placeholder={question.placeholder}
                  />
                ) : (
                  <input
                    {...register(question.id as keyof ApplicationForm)}
                    type="text"
                    className="input-field w-full"
                    placeholder={question.placeholder}
                  />
                )}
                {errors[question.id as keyof ApplicationForm] && (
                  <p className="mt-1 text-sm text-red-400">
                    {errors[question.id as keyof ApplicationForm]?.message}
                  </p>
                )}
              </div>
            ))}

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full"
            >
              {isLoading ? 'Envoi en cours...' : 'Envoyer la candidature'}
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}

