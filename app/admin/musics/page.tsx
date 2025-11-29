'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState, useRef } from 'react'
import AdminSidebar from '@/components/AdminSidebar'
import { FiMusic, FiPlus, FiTrash2, FiEdit, FiUpload, FiX } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { formatDate } from '@/lib/utils'

export default function MusicsPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [musics, setMusics] = useState<any[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingMusic, setEditingMusic] = useState<any>(null)
  const [formData, setFormData] = useState({
    title: '',
  })
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [fileDuration, setFileDuration] = useState<number | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!session || session.user?.role !== 'owner') {
      router.push('/admin')
      return
    }

    fetchMusics()
  }, [session, router])

  const fetchMusics = async () => {
    try {
      const response = await fetch('/api/admin/musics')
      const data = await response.json()

      if (response.ok) {
        setMusics(data.musics || [])
      }
    } catch (error) {
      toast.error('Erreur lors du chargement des musiques')
    }
  }

  const handleFileSelect = (file: File) => {
    if (file.type !== 'audio/mpeg' && !file.name.toLowerCase().endsWith('.mp3')) {
      toast.error('Le fichier doit être au format MP3')
      return
    }

    if (file.size > 50 * 1024 * 1024) {
      toast.error('Le fichier ne doit pas dépasser 50MB')
      return
    }

    setSelectedFile(file)

    // Calculer automatiquement la durée depuis le fichier MP3
    const audio = new Audio()
    const objectUrl = URL.createObjectURL(file)
    audio.src = objectUrl

    audio.addEventListener('loadedmetadata', () => {
      const duration = Math.round(audio.duration)
      setFileDuration(duration)
      URL.revokeObjectURL(objectUrl)
    })

    audio.addEventListener('error', () => {
      toast.error('Impossible de lire le fichier audio')
      setFileDuration(null)
      URL.revokeObjectURL(objectUrl)
    })
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    const file = e.dataTransfer.files[0]
    if (file) {
      handleFileSelect(file)
    }
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileSelect(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!selectedFile && !editingMusic) {
      toast.error('Veuillez sélectionner un fichier MP3')
      return
    }

    setIsLoading(true)

    try {
      if (editingMusic) {
        // Modification : on garde l'ancien fichier
        const response = await fetch(`/api/admin/musics/${editingMusic._id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: formData.title,
          }),
        })

        const data = await response.json()

        if (response.ok) {
          toast.success('Musique mise à jour')
          setIsModalOpen(false)
          setEditingMusic(null)
          setFormData({ title: '' })
          setSelectedFile(null)
          setFileDuration(null)
          await fetchMusics()
        } else {
          toast.error(data.error || 'Erreur')
        }
      } else {
        if (!fileDuration) {
          toast.error('Impossible de déterminer la durée du fichier')
          return
        }

        // Nouvelle musique : upload du fichier d'abord
        const uploadFormData = new FormData()
        uploadFormData.append('file', selectedFile!)
        uploadFormData.append('title', formData.title)

        const uploadResponse = await fetch('/api/admin/musics/upload', {
          method: 'POST',
          body: uploadFormData,
        })

        const uploadData = await uploadResponse.json()

        if (!uploadResponse.ok) {
          toast.error(uploadData.error || 'Erreur lors de l\'upload')
          return
        }

        // Ensuite créer la musique avec le chemin du fichier et la durée calculée
        const response = await fetch('/api/admin/musics', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: formData.title,
            filePath: uploadData.filePath,
            duration: fileDuration,
          }),
        })

        const data = await response.json()

        if (response.ok) {
          toast.success('Musique ajoutée')
          setIsModalOpen(false)
          setFormData({ title: '' })
          setSelectedFile(null)
          setFileDuration(null)
          await fetchMusics()
        } else {
          toast.error(data.error || 'Erreur')
        }
      }
    } catch (error) {
      toast.error('Erreur')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (musicId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette musique ?')) {
      return
    }

    setIsLoading(true)
    try {
      const response = await fetch(`/api/admin/musics/${musicId}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (response.ok) {
        toast.success('Musique supprimée')
        await fetchMusics()
      } else {
        toast.error(data.error || 'Erreur')
      }
    } catch (error) {
      toast.error('Erreur')
    } finally {
      setIsLoading(false)
    }
  }

  const handleEdit = (music: any) => {
    setEditingMusic(music)
    setFormData({
      title: music.title,
    })
    setSelectedFile(null)
    setFileDuration(null)
    setIsModalOpen(true)
  }

  if (!session || session.user?.role !== 'owner') {
    return null
  }

  return (
    <div className="flex min-h-screen">
      <AdminSidebar />
      <main className="flex-1 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-4xl font-bold text-white">Gestion des Musiques</h1>
            <button
              onClick={() => {
                setEditingMusic(null)
                setFormData({ title: '' })
                setSelectedFile(null)
                setFileDuration(null)
                setIsModalOpen(true)
              }}
              className="btn-primary flex items-center space-x-2"
            >
              <FiPlus className="w-5 h-5" />
              <span>Ajouter une musique</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {musics.map((music) => (
              <div key={music._id} className="card">
                <div className="w-full h-48 bg-gradient-orange rounded-lg flex items-center justify-center mb-4">
                  <FiMusic className="w-16 h-16 text-white" />
                </div>
                <h3 className="text-white font-semibold text-lg mb-2">
                  {music.title}
                </h3>
                <p className="text-gray-400 text-sm mb-2">{music.artist}</p>
                  <p className="text-primary text-sm mb-4">
                    {formatDate(music.createdAt)}
                  </p>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEdit(music)}
                    className="flex-1 btn-secondary flex items-center justify-center space-x-2"
                  >
                    <FiEdit className="w-4 h-4" />
                    <span>Modifier</span>
                  </button>
                  <button
                    onClick={() => handleDelete(music._id)}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg flex items-center justify-center"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="card max-w-md w-full mx-4">
              <h2 className="text-2xl font-bold text-white mb-6">
                {editingMusic ? 'Modifier la musique' : 'Ajouter une musique'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Titre
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    className="input-field w-full"
                    required
                  />
                </div>

                {!editingMusic && (
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Fichier MP3
                    </label>
                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                        isDragging
                          ? 'border-primary bg-primary/10'
                          : 'border-dark-lighter hover:border-primary/50'
                      }`}
                    >
                      {selectedFile ? (
                        <div className="space-y-2">
                          <div className="flex items-center justify-center space-x-2">
                            <FiMusic className="w-6 h-6 text-primary" />
                            <span className="text-white font-medium">
                              {selectedFile.name}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                setSelectedFile(null)
                                setFileDuration(null)
                                if (fileInputRef.current) {
                                  fileInputRef.current.value = ''
                                }
                              }}
                              className="ml-2 text-red-400 hover:text-red-300"
                            >
                              <FiX className="w-5 h-5" />
                            </button>
                          </div>
                          <p className="text-gray-400 text-sm">
                            {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <FiUpload className="w-12 h-12 text-gray-400 mx-auto" />
                          <p className="text-gray-300">
                            Glissez-déposez un fichier MP3 ici
                          </p>
                          <p className="text-gray-400 text-sm">ou</p>
                          <p className="text-primary text-sm font-medium">
                            Cliquez pour sélectionner un fichier
                          </p>
                          <p className="text-gray-500 text-xs mt-2">
                            Format MP3 uniquement • Max 50MB
                          </p>
                        </div>
                      )}
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="audio/mpeg,.mp3"
                        onChange={handleFileInputChange}
                        className="hidden"
                      />
                    </div>
                  </div>
                )}

                {!editingMusic && selectedFile && fileDuration && (
                  <div className="text-sm text-gray-400">
                    Durée détectée : {Math.floor(fileDuration / 60)}:{(fileDuration % 60).toString().padStart(2, '0')}
                  </div>
                )}

                <div className="flex space-x-4">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="btn-primary flex-1"
                  >
                    {isLoading
                      ? 'Enregistrement...'
                      : editingMusic
                      ? 'Modifier'
                      : 'Ajouter'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsModalOpen(false)
                      setEditingMusic(null)
                      setFormData({ title: '' })
                      setSelectedFile(null)
                      setFileDuration(null)
                    }}
                    className="btn-secondary flex-1"
                  >
                    Annuler
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

