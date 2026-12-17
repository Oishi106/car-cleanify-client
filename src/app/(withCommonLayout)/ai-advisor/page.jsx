'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  Bot,
  CarFront,
  CheckCircle2,
  ImagePlus,
  Languages,
  Loader2,
  Mic,
  ShoppingBag,
  Sparkles,
  Square,
  Trash2,
  Wand2
} from 'lucide-react'
import { resolveCatalogImage } from '@/lib/resolveImage'
import { useCart } from '@/context/CartContext'

const VEHICLE_TYPES = [
  'Sedan',
  'SUV / 4x4',
  'Hatchback',
  'Luxury / Sports',
  'Motorbike',
  'Pickup / Truck'
]

const QUICK_ISSUES = [
  'Dull paint & light swirl marks',
  'Rain mud & undercarriage dirt',
  'Leather seat stains & cabin odor',
  'Yellowed / foggy headlights',
  'Dusty engine bay & grease',
  'Quick weekend refresh wash'
]

const URGENCY_BADGES = {
  routine: 'border-sky-200 bg-sky-50 text-sky-700',
  recommended: 'border-amber-200 bg-amber-50 text-amber-800',
  urgent: 'border-rose-200 bg-rose-50 text-rose-700'
}

const AiAdvisorPage = () => {
  const { addToCart } = useCart()
  const fileInputRef = useRef(null)
  const recognitionRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const mediaStreamRef = useRef(null)
  const audioChunksRef = useRef([])
  const baseTextBeforeDictationRef = useRef('')

  const [vehicleType, setVehicleType] = useState('Sedan')
  const [conditionNote, setConditionNote] = useState('')
  const [voiceLang, setVoiceLang] = useState('bn-BD')
  const [listeningMode, setListeningMode] = useState('') // '' | 'speech' | 'recorder'
  const [transcribing, setTranscribing] = useState(false)
  const [imagePreview, setImagePreview] = useState('')
  const [imageMimeType, setImageMimeType] = useState('image/jpeg')
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const backendUrl = useMemo(() => {
    const value = process.env.NEXT_PUBLIC_BACKEND_URL
    return value ? value.replace(/\/$/, '') : ''
  }, [])

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop()
      } catch {
        // Ignore cleanup errors
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop())
      }
    }
  }, [])

  const stopAllDictation = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
    setListeningMode('')
  }

  const startGeminiRecorderDictation = async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Microphone recording is not supported in this browser.')
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      mediaStreamRef.current = stream
      audioChunksRef.current = []

      const recorder = new MediaRecorder(stream)
      mediaRecorderRef.current = recorder

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      recorder.onstop = async () => {
        const chunks = audioChunksRef.current
        const mimeType = recorder.mimeType || 'audio/webm'
        stream.getTracks().forEach((track) => track.stop())
        mediaStreamRef.current = null
        mediaRecorderRef.current = null
        setListeningMode('')

        if (chunks.length === 0) return

        const blob = new Blob(chunks, { type: mimeType })
        setTranscribing(true)
        setError('')

        try {
          const dataUrl = await new Promise((resolve, reject) => {
            const reader = new FileReader()
            reader.onload = () => resolve(reader.result)
            reader.onerror = () => reject(new Error('Could not read audio'))
            reader.readAsDataURL(blob)
          })

          const res = await fetch(`${backendUrl}/api/ai/transcribe`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64: dataUrl,
              mimeType,
              language: voiceLang
            })
          })
          const payload = await res.json().catch(() => null)
          if (!res.ok || !payload?.text) {
            throw new Error(payload?.message || 'Voice transcription failed')
          }

          setConditionNote((prev) =>
            prev.trim() ? `${prev.trim()} ${payload.text}` : payload.text
          )
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Unable to transcribe voice')
        } finally {
          setTranscribing(false)
        }
      }

      setListeningMode('recorder')
      recorder.start(250)
    } catch {
      setListeningMode('')
      setError('Microphone permission denied or unavailable.')
    }
  }

  const toggleVoiceDictation = () => {
    setError('')

    if (listeningMode) {
      stopAllDictation()
      return
    }

    const SpeechRecognition =
      typeof window !== 'undefined' &&
      (window.SpeechRecognition || window.webkitSpeechRecognition)

    if (!SpeechRecognition) {
      startGeminiRecorderDictation()
      return
    }

    try {
      const recognition = new SpeechRecognition()
      recognition.lang = voiceLang
      recognition.interimResults = true
      recognition.continuous = true

      baseTextBeforeDictationRef.current = conditionNote.trim()
      recognitionRef.current = recognition
      setListeningMode('speech')

      recognition.onresult = (event) => {
        let transcript = ''
        for (let i = 0; i < event.results.length; i += 1) {
          transcript += event.results[i][0].transcript
        }
        const prefix = baseTextBeforeDictationRef.current
        const cleanTranscript = transcript.trim()
        setConditionNote(prefix ? `${prefix} ${cleanTranscript}` : cleanTranscript)
      }

      recognition.onerror = (event) => {
        recognitionRef.current = null
        setListeningMode('')
        if (event.error === 'network' || event.error === 'service-not-allowed') {
          startGeminiRecorderDictation()
        } else if (event.error !== 'aborted') {
          setError('Microphone permission denied or no speech detected.')
        }
      }

      recognition.onend = () => {
        recognitionRef.current = null
        setListeningMode('')
      }

      recognition.start()
    } catch {
      startGeminiRecorderDictation()
    }
  }

  const handleImageSelect = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (file.size > 4 * 1024 * 1024) {
      setError('Please pick a photo under 4MB.')
      return
    }

    setError('')
    setImageMimeType(file.type || 'image/jpeg')

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreview(reader.result)
      }
    }
    reader.readAsDataURL(file)
  }

  const toggleQuickIssue = (issue) => {
    setConditionNote((prev) => {
      if (!prev.trim()) return issue
      if (prev.toLowerCase().includes(issue.toLowerCase())) return prev
      return `${prev.trim()}. ${issue}`
    })
  }

  const handleAnalyze = async (event) => {
    event.preventDefault()
    if (listeningMode) stopAllDictation()

    if (!conditionNote.trim() && !imagePreview) {
      setError('Describe your car condition, speak via mic, or upload a photo first.')
      return
    }

    setAnalyzing(true)
    setError('')

    try {
      if (!backendUrl) throw new Error('Backend URL is not configured')

      const res = await fetch(`${backendUrl}/api/ai/recommend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vehicleType,
          conditionNote: conditionNote.trim(),
          imageBase64: imagePreview,
          imageMimeType,
          language: voiceLang.startsWith('bn') ? 'auto' : 'en'
        })
      })

      const payload = await res.json().catch(() => null)
      if (!res.ok) {
        throw new Error(payload?.message || 'Could not analyze vehicle condition')
      }

      setResult(payload?.recommendation || null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI analysis failed')
    } finally {
      setAnalyzing(false)
    }
  }

  const handleAddRecommendedProduct = (item) => {
    const priceValue = Number(item.discountPrice > 0 ? item.discountPrice : item.price || 0)
    addToCart(
      {
        id: String(item._id),
        mongoId: String(item._id),
        name: item.name,
        priceValue,
        priceLabel: `৳${priceValue.toLocaleString()}`,
        image: resolveCatalogImage(item.image, item.name),
        category: 'Recommended Care'
      },
      true
    )
  }

  return (
    <div className='min-h-screen bg-[#f4f6fa] text-slate-900'>
      {/* Signature Dark Hero Band */}
      <div
        className='relative flex min-h-[52vh] items-center bg-cover bg-center pb-14 pt-28'
        style={{
          backgroundImage:
            'url(https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1974&auto=format&fit=crop)'
        }}
      >
        <div className='absolute inset-0 bg-linear-to-r from-[#06070c]/95 via-[#070910]/80 to-[#06070c]/85' />
        <div className='relative z-10 mx-auto w-full max-w-7xl px-6'>
          <span className='mb-4 inline-flex items-center gap-2 rounded-full border border-red-400/30 bg-red-500/15 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.22em] text-red-200 backdrop-blur-md'>
            <Bot size={14} />
            AI Detailing Advisor
          </span>
          <h1 className='max-w-3xl text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl'>
            Smart Vehicle Diagnostics &amp; Care Plan.
          </h1>
          <p className='mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg'>
            Speak in Bangla or English, type symptoms, or upload a photo of your vehicle. Our Gemini AI matches the exact CarCleanify service package and maintenance kit.
          </p>
        </div>
      </div>

      {/* Main Split Interactive Workspace */}
      <section className='py-12'>
        <div className='mx-auto grid max-w-7xl items-start gap-8 px-6 lg:grid-cols-[0.95fr_1.05fr]'>
          {/* Left: Diagnostic Input Card */}
          <form
            onSubmit={handleAnalyze}
            className='space-y-6 rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8'
          >
            <div>
              <p className='text-xs font-bold uppercase tracking-[0.22em] text-red-500'>Step 1 · Vehicle Profile</p>
              <h2 className='mt-1 text-2xl font-black text-slate-950'>Tell or speak what needs care</h2>
            </div>

            {error && (
              <div className='rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700'>
                {error}
              </div>
            )}

            <div>
              <label className='mb-2.5 block text-xs font-bold uppercase tracking-wider text-slate-600'>
                Vehicle Type
              </label>
              <div className='flex flex-wrap gap-2'>
                {VEHICLE_TYPES.map((type) => (
                  <button
                    key={type}
                    type='button'
                    onClick={() => setVehicleType(type)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                      vehicleType === type
                        ? 'border-slate-950 bg-slate-950 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <CarFront size={13} />
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className='mb-2.5 block text-xs font-bold uppercase tracking-wider text-slate-600'>
                Common Symptoms (Quick Fill)
              </label>
              <div className='flex flex-wrap gap-2'>
                {QUICK_ISSUES.map((issue) => (
                  <button
                    key={issue}
                    type='button'
                    onClick={() => toggleQuickIssue(issue)}
                    className='rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600'
                  >
                    + {issue}
                  </button>
                ))}
              </div>
            </div>

            {/* Condition Textarea with ChatGPT-style Voice-to-Text Toolbar */}
            <div>
              <div className='mb-2 flex flex-wrap items-center justify-between gap-2'>
                <label htmlFor='condition-note' className='text-xs font-bold uppercase tracking-wider text-slate-600'>
                  Condition Details (Type or Voice-to-Text)
                </label>

                <div className='flex items-center gap-1.5'>
                  <div className='inline-flex items-center rounded-full border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-bold'>
                    <Languages size={12} className='ml-2 mr-1 text-slate-400' />
                    <button
                      type='button'
                      onClick={() => setVoiceLang('bn-BD')}
                      className={`rounded-full px-2.5 py-0.5 transition ${
                        voiceLang === 'bn-BD' ? 'bg-slate-950 text-white' : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      বাংলা
                    </button>
                    <button
                      type='button'
                      onClick={() => setVoiceLang('en-US')}
                      className={`rounded-full px-2.5 py-0.5 transition ${
                        voiceLang === 'en-US' ? 'bg-slate-950 text-white' : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      English
                    </button>
                  </div>

                  <button
                    type='button'
                    onClick={toggleVoiceDictation}
                    disabled={transcribing}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition ${
                      listeningMode
                        ? 'bg-red-600 text-white shadow-sm animate-pulse'
                        : 'border border-red-200 bg-red-50 text-red-600 hover:bg-red-100'
                    }`}
                  >
                    {transcribing ? (
                      <Loader2 size={13} className='animate-spin' />
                    ) : listeningMode ? (
                      <Square size={12} fill='currentColor' />
                    ) : (
                      <Mic size={13} />
                    )}
                    {transcribing
                      ? 'Transcribing...'
                      : listeningMode
                        ? 'Stop Mic'
                        : 'Speak'}
                  </button>
                </div>
              </div>

              <textarea
                id='condition-note'
                rows={4}
                value={conditionNote}
                onChange={(e) => setConditionNote(e.target.value)}
                placeholder={
                  voiceLang === 'bn-BD'
                    ? 'টাইপ করুন অথবা Speak বাটনে চাপ দিয়ে বাংলায় বলুন (যেমন: গাড়ির সিটে কফির দাগ ও নিচে কাদা জমেছে)...'
                    : 'Type or tap Speak to dictate (e.g. Black sedan with swirl marks on hood and coffee stain on leather seat)...'
                }
                className={`w-full rounded-2xl border bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:bg-white ${
                  listeningMode ? 'border-red-400 ring-2 ring-red-500/15' : 'border-slate-200 focus:border-red-500'
                }`}
              />

              {listeningMode && (
                <p className='mt-1.5 text-[11px] font-semibold text-red-600'>
                  {listeningMode === 'speech'
                    ? `Listening live (${voiceLang === 'bn-BD' ? 'বাংলা' : 'English'}) — your words will appear automatically as you speak.`
                    : `Recording voice (${voiceLang === 'bn-BD' ? 'বাংলা' : 'English'}) — click Stop Mic when finished to convert to text.`}
                </p>
              )}
            </div>

            {/* Optional Photo Upload for Gemini Vision */}
            <div>
              <label className='mb-2 block text-xs font-bold uppercase tracking-wider text-slate-600'>
                Optional Vehicle Photo (Gemini Vision)
              </label>
              <input
                ref={fileInputRef}
                type='file'
                accept='image/jpeg,image/png,image/webp'
                onChange={handleImageSelect}
                className='hidden'
              />

              {imagePreview ? (
                <div className='relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-2'>
                  <img
                    src={imagePreview}
                    alt='Vehicle preview'
                    className='h-44 w-full rounded-xl object-cover'
                  />
                  <button
                    type='button'
                    onClick={() => setImagePreview('')}
                    className='absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-slate-950/85 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-red-600'
                  >
                    <Trash2 size={13} />
                    Remove
                  </button>
                </div>
              ) : (
                <button
                  type='button'
                  onClick={() => fileInputRef.current?.click()}
                  className='flex w-full items-center justify-center gap-2.5 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-xs font-semibold text-slate-600 transition hover:border-red-400 hover:bg-red-50/40 hover:text-red-600'
                >
                  <ImagePlus size={18} />
                  <span>Upload a photo of scratches, seats, or mud (JPG/PNG/WebP, max 4MB)</span>
                </button>
              )}
            </div>

            <button
              type='submit'
              disabled={analyzing || transcribing}
              className='inline-flex w-full items-center justify-center gap-2 rounded-full bg-linear-to-r from-red-600 to-orange-500 px-8 py-4 text-sm font-bold text-white shadow-lg shadow-red-500/20 transition hover:opacity-95 disabled:opacity-60'
            >
              {analyzing ? <Loader2 size={17} className='animate-spin' /> : <Wand2 size={17} />}
              {analyzing ? 'Analyzing Vehicle Condition...' : 'Analyze & Recommend Plan'}
            </button>
          </form>

          {/* Right: Live AI Diagnostic Results */}
          <div className='space-y-6'>
            {!result ? (
              <div className='rounded-[32px] border border-slate-200 bg-white p-10 text-center shadow-sm'>
                <div className='mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-linear-to-br from-red-50 to-orange-50 text-red-500'>
                  <Sparkles size={30} />
                </div>
                <h2 className='mt-5 text-2xl font-black text-slate-950'>Ready to Diagnose</h2>
                <p className='mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600'>
                  Speak in বাংলা or English, type symptoms, or upload a car photo on the left to get a Gemini AI plan with 1-click booking.
                </p>
              </div>
            ) : (
              <>
                {/* Diagnosis Summary Card */}
                <div className='rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8'>
                  <div className='flex flex-wrap items-center justify-between gap-3'>
                    <span className='inline-flex items-center gap-1.5 rounded-full bg-slate-950 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-400'>
                      <Bot size={13} />
                      {result.source?.startsWith('gemini')
                        ? `Live ${result.source}`
                        : 'Smart Catalog Diagnostic'}
                    </span>
                    <span
                      className={`rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                        URGENCY_BADGES[result.urgency] || URGENCY_BADGES.recommended
                      }`}
                    >
                      Priority: {result.urgency}
                    </span>
                  </div>

                  <h2 className='mt-4 text-xl font-black text-slate-950'>Expert Assessment</h2>
                  <p className='mt-2 text-sm leading-relaxed text-slate-700'>{result.diagnosis}</p>

                  {Array.isArray(result.carePlan) && result.carePlan.length > 0 && (
                    <div className='mt-5 space-y-2.5 border-t border-slate-100 pt-4'>
                      <p className='text-xs font-bold uppercase tracking-wider text-slate-500'>
                        Recommended 3-Step Studio Process
                      </p>
                      {result.carePlan.map((step, idx) => (
                        <div key={idx} className='flex items-start gap-2.5 text-sm text-slate-700'>
                          <CheckCircle2 size={16} className='mt-0.5 shrink-0 text-emerald-500' />
                          <span>{step}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {result.tip && (
                    <div className='mt-5 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs font-semibold text-amber-900'>
                      Pro Tip: {result.tip}
                    </div>
                  )}
                </div>

                {/* Matched Studio Services */}
                {result.recommendedServices?.length > 0 && (
                  <div className='rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm'>
                    <p className='text-xs font-bold uppercase tracking-[0.22em] text-red-500'>
                      Matched Studio Packages
                    </p>
                    <div className='mt-4 grid gap-4 sm:grid-cols-2'>
                      {result.recommendedServices.map((srv) => {
                        const price = srv.discountPrice > 0 ? srv.discountPrice : srv.price
                        return (
                          <div key={srv._id} className='flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/70'>
                            <img
                              src={resolveCatalogImage(srv.image, srv.name)}
                              alt={srv.name}
                              className='h-36 w-full object-cover'
                            />
                            <div className='flex flex-1 flex-col p-4'>
                              <div className='flex items-center justify-between text-xs text-slate-500'>
                                <span>{srv.duration}</span>
                                <span className='font-black text-slate-950'>৳{Number(price || 0).toLocaleString()}</span>
                              </div>
                              <h3 className='mt-1.5 text-base font-black text-slate-950'>{srv.name}</h3>
                              <p className='mt-1 line-clamp-2 text-xs text-slate-600'>{srv.description}</p>
                              <Link
                                href={`/services/booking?service=${srv._id}`}
                                className='mt-4 inline-flex items-center justify-center gap-1.5 rounded-full bg-slate-950 px-4 py-2 text-xs font-bold text-white transition hover:bg-red-600'
                              >
                                Book Package
                                <ArrowRight size={13} />
                              </Link>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Matched Shop Products */}
                {result.recommendedProducts?.length > 0 && (
                  <div className='rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm'>
                    <p className='text-xs font-bold uppercase tracking-[0.22em] text-red-500'>
                      Recommended Maintenance Products
                    </p>
                    <div className='mt-4 grid gap-4 sm:grid-cols-2'>
                      {result.recommendedProducts.map((prod) => {
                        const price = prod.discountPrice > 0 ? prod.discountPrice : prod.price
                        return (
                          <div key={prod._id} className='flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-3'>
                            <img
                              src={resolveCatalogImage(prod.image, prod.name)}
                              alt={prod.name}
                              className='h-16 w-16 shrink-0 rounded-xl object-cover'
                            />
                            <div className='min-w-0 flex-1'>
                              <h3 className='truncate text-sm font-black text-slate-950'>{prod.name}</h3>
                              <p className='text-xs font-bold text-red-600'>৳{Number(price || 0).toLocaleString()}</p>
                              <button
                                type='button'
                                onClick={() => handleAddRecommendedProduct(prod)}
                                className='mt-2 inline-flex items-center gap-1 rounded-full bg-slate-950 px-3 py-1 text-[11px] font-bold text-white transition hover:bg-red-600'
                              >
                                <ShoppingBag size={11} />
                                Add to Cart
                              </button>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

export default AiAdvisorPage
