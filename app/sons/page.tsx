'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState, useRef } from 'react'
import { FiMusic, FiPlay, FiPause, FiSkipBack, FiSkipForward, FiVolume2 } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { formatDate, formatDuration } from '@/lib/utils'

export default function SonsPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [musics, setMusics] = useState<any[]>([])
  const [currentMusic, setCurrentMusic] = useState<any>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [volume, setVolume] = useState(1)
  const audioRef = useRef<HTMLAudioElement>(null)

  useEffect(() => {
    if (!session) {
      router.push('/login')
      return
    }

    const role = session.user?.role
    if (!['member', 'admin', 'owner'].includes(role || '')) {
      router.push('/')
      return
    }

    fetchMusics()
  }, [session, router])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const updateTime = () => setCurrentTime(audio.currentTime)
    const handleEnded = () => {
      setIsPlaying(false)
      setCurrentTime(0)
    }

    audio.addEventListener('timeupdate', updateTime)
    audio.addEventListener('ended', handleEnded)

    return () => {
      audio.removeEventListener('timeupdate', updateTime)
      audio.removeEventListener('ended', handleEnded)
    }
  }, [currentMusic])

  // Ensure the audio element volume is kept in sync with the state
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume
    }
  }, [volume, currentMusic])

  const fetchMusics = async () => {
    try {
      const response = await fetch('/api/musics')
      const data = await response.json()

      if (response.ok) {
        setMusics(data.musics || [])
      }
    } catch (error) {
      toast.error('Erreur lors du chargement des musiques')
    }
  }

  const handlePlay = (music: any) => {
    if (currentMusic?._id === music._id) {
      if (isPlaying) {
        audioRef.current?.pause()
        setIsPlaying(false)
      } else {
        audioRef.current?.play()
        setIsPlaying(true)
      }
    } else {
      setCurrentMusic(music)
      setIsPlaying(true)
      setTimeout(() => {
        audioRef.current?.play()
      }, 100)
    }
  }

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value)
    setCurrentTime(time)
    if (audioRef.current) {
      audioRef.current.currentTime = time
    }
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value)
    setVolume(vol)
    if (audioRef.current) {
      audioRef.current.volume = vol
    }
  }

  const handlePrevious = () => {
    if (!currentMusic) return
    const currentIndex = musics.findIndex((m) => m._id === currentMusic._id)
    const previousIndex = currentIndex > 0 ? currentIndex - 1 : musics.length - 1
    handlePlay(musics[previousIndex])
  }

  const handleNext = () => {
    if (!currentMusic) return
    const currentIndex = musics.findIndex((m) => m._id === currentMusic._id)
    const nextIndex = currentIndex < musics.length - 1 ? currentIndex + 1 : 0
    handlePlay(musics[nextIndex])
  }

  const totalMinutes = musics.reduce((acc, m) => acc + (m.duration || 0), 0) / 60

  if (!session) {
    return null
  }

  return (
    <main className="min-h-screen py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="mx-auto w-20 h-20 bg-gradient-orange rounded-xl flex items-center justify-center mb-6">
            <FiMusic className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="text-white">Nos</span>
            <br />
            <span className="gradient-text">Sons</span>
          </h1>
          <p className="text-gray-300 text-lg max-w-2xl mx-auto">
            Découvrez la playlist exclusive de la NotSoBad ! Ces sons
            accompagnent nos aventures et nos moments de gloire sur Paladium.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-6 mb-12">
          <div className="text-center">
            <div className="text-4xl font-bold gradient-text mb-2">
              {musics.length}
            </div>
            <div className="text-gray-300">Sons disponibles</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold gradient-text mb-2">
              {Math.round(totalMinutes)}
            </div>
            <div className="text-gray-300">Minutes de musique</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold gradient-text mb-2">
              {new Set(musics.map((m) => m.contributorId)).size}
            </div>
            <div className="text-gray-300">Contributeurs</div>
          </div>
        </div>

        {/* Music List */}
        <div className="space-y-4">
          {musics.map((music) => (
            <div key={music._id} className="card">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h3 className="text-white font-semibold text-lg mb-1">
                    {music.title}
                  </h3>
                  <p className="text-gray-400 text-sm mb-2">
                    {music.artist}
                  </p>
                    <p className="text-primary text-sm">
                      {formatDate(music.createdAt)}
                    </p>
                </div>

                {/* Player Controls */}
                <div className="flex items-center space-x-4">
                  <button
                    onClick={handlePrevious}
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    <FiSkipBack className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handlePlay(music)}
                    className="w-12 h-12 bg-primary rounded-full flex items-center justify-center hover:bg-primary-dark transition-colors"
                  >
                    {currentMusic?._id === music._id && isPlaying ? (
                      <FiPause className="w-6 h-6 text-white" />
                    ) : (
                      <FiPlay className="w-6 h-6 text-white ml-1" />
                    )}
                  </button>
                  <button
                    onClick={handleNext}
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    <FiSkipForward className="w-5 h-5" />
                  </button>

                  {/* Progress Bar */}
                  {currentMusic?._id === music._id && (
                    <>
                      <div className="flex items-center space-x-2 w-64">
                        <input
                          type="range"
                          min="0"
                          max={music.duration || 0}
                          value={currentTime}
                          onChange={handleTimeChange}
                          className="flex-1 h-2 bg-dark-lighter rounded-lg appearance-none cursor-pointer accent-primary"
                        />
                        <span className="text-gray-400 text-sm w-20">
                          {formatDuration(currentTime)} / {formatDuration(music.duration || 0)}
                        </span>
                      </div>

                      <div className="flex items-center space-x-2">
                        <FiVolume2 className="w-5 h-5 text-gray-400" />
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.01"
                          value={volume}
                          onChange={handleVolumeChange}
                          className="w-20 h-2 bg-dark-lighter rounded-lg appearance-none cursor-pointer accent-primary"
                        />
                      </div>
                    </>
                  )}
                </div>

                {/* Music Icon */}
                <div className="w-16 h-16 bg-gradient-orange rounded-lg flex items-center justify-center ml-4">
                  <FiMusic className="w-8 h-8 text-white" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Audio Element */}
        {currentMusic && (
          <audio
            ref={audioRef}
            src={currentMusic.url.startsWith('/uploads/') ? `/api/musics/file?path=${encodeURIComponent(currentMusic.url)}` : currentMusic.url}
          />
        )}
      </div>
    </main>
  )
}

