import { createFileRoute } from '@tanstack/react-router'
import React, { useEffect, useLayoutEffect, useState, useRef } from 'react'
import * as Tone from 'tone'

export const Route = createFileRoute('/')({
  component: Studio,
})

const STEPS = 16
const DRUMS = ['kick', 'snare', 'hihat', 'clap'] as const
const NOTES = ['C4', 'E4', 'G4', 'B4']

function Studio() {
  const [patterns, setPatterns] = useState<Record<string, boolean[]>>({
    kick: Array(STEPS).fill(false),
    snare: Array(STEPS).fill(false),
    hihat: Array(STEPS).fill(false),
    clap: Array(STEPS).fill(false),
    synth: Array(STEPS).fill(false),
  })
  const [playing, setPlaying] = useState(false)
  const [bpm, setBpm] = useState(120)
  const [currentStep, setCurrentStep] = useState(0)
  const [started, setStarted] = useState(false)
  const [starting, setStarting] = useState(false)
  const [audioError, setAudioError] = useState(false)
  const latestPatterns = useRef(patterns)
  const startingAttempt = useRef<symbol | null>(null)

  // The Tone callback outlives a render. Publish only committed React state.
  useLayoutEffect(() => {
    latestPatterns.current = patterns
  }, [patterns])

  const drumSynth = useRef<Tone.MembraneSynth | null>(null)
  const snareSynth = useRef<Tone.NoiseSynth | null>(null)
  const hatSynth = useRef<Tone.MetalSynth | null>(null)
  const clapSynth = useRef<Tone.NoiseSynth | null>(null)
  const leadSynth = useRef<Tone.PolySynth | null>(null)
  const sequence = useRef<Tone.Sequence | null>(null)

  useEffect(() => {
    drumSynth.current = new Tone.MembraneSynth().toDestination()
    snareSynth.current = new Tone.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.001, decay: 0.2, sustain: 0 } }).toDestination()
    hatSynth.current = new Tone.MetalSynth({ envelope: { attack: 0.001, decay: 0.1, release: 0.01 }, harmonicity: 5.1, modulationIndex: 32, resonance: 4000, octaves: 1.5 }).toDestination()
    clapSynth.current = new Tone.NoiseSynth({ noise: { type: 'pink' }, envelope: { attack: 0.001, decay: 0.15, sustain: 0 } }).toDestination()
    leadSynth.current = new Tone.PolySynth(Tone.Synth).toDestination()

    Tone.getTransport().bpm.value = bpm

    return () => {
      startingAttempt.current = null
      if (sequence.current) {
        Tone.getTransport().stop()
        sequence.current.dispose()
        sequence.current = null
      }
      drumSynth.current?.dispose()
      snareSynth.current?.dispose()
      hatSynth.current?.dispose()
      clapSynth.current?.dispose()
      leadSynth.current?.dispose()
    }
  }, [])

  useEffect(() => {
    Tone.getTransport().bpm.value = bpm
  }, [bpm])

  const togglePlay = async () => {
    if (sequence.current) {
      Tone.getTransport().stop()
      sequence.current.dispose()
      sequence.current = null
      setPlaying(false)
      return
    }

    if (startingAttempt.current) return
    const attempt = Symbol()
    startingAttempt.current = attempt
    setStarting(true)
    setAudioError(false)
    try {
      await Tone.start()
      if (startingAttempt.current !== attempt) return
      setStarted(true)

      sequence.current = new Tone.Sequence(
        (time, step) => {
          const live = latestPatterns.current
          setCurrentStep(step)
          if (live.kick[step]) drumSynth.current?.triggerAttackRelease('C1', '8n', time)
          if (live.snare[step]) snareSynth.current?.triggerAttackRelease('8n', time)
          if (live.hihat[step]) hatSynth.current?.triggerAttackRelease(400, '16n', time)
          if (live.clap[step]) clapSynth.current?.triggerAttackRelease('8n', time)
          if (live.synth[step]) leadSynth.current?.triggerAttackRelease(NOTES[step % NOTES.length], '8n', time)
        },
        [...Array(STEPS).keys()],
        '16n'
      )

      sequence.current.start(0)
      Tone.getTransport().start()
      setPlaying(true)
    } catch {
      if (startingAttempt.current === attempt) {
        sequence.current?.dispose()
        sequence.current = null
        setAudioError(true)
      }
    } finally {
      if (startingAttempt.current === attempt) {
        startingAttempt.current = null
        setStarting(false)
      }
    }
  }

  const toggleStep = (track: string, step: number) => {
    setPatterns(prev => ({
      ...prev,
      [track]: prev[track].map((v, i) => i === step ? !v : v)
    }))
  }

  const clear = () => {
    setPatterns({
      kick: Array(STEPS).fill(false),
      snare: Array(STEPS).fill(false),
      hihat: Array(STEPS).fill(false),
      clap: Array(STEPS).fill(false),
      synth: Array(STEPS).fill(false),
    })
  }

  return (
    <div className="studio">
      <div className="transport">
        <button onClick={togglePlay} disabled={starting}>{playing ? 'Stop' : 'Play'}</button>
        {audioError && <span role="alert">Audio could not start. Try Play again.</span>}
        <button onClick={clear}>Clear</button>
        <label>
          BPM: {bpm}
          <input type="range" min="60" max="180" value={bpm} onChange={e => setBpm(+e.target.value)} />
        </label>
        {!started && <span style={{ opacity: 0.7 }}>(Click Play to enable audio)</span>}
      </div>

      {DRUMS.map(track => (
        <div key={track} style={{ display: 'grid', gridTemplateColumns: '80px 1fr', alignItems: 'center', marginBottom: '0.5rem' }}>
          <div className="track-label">{track}</div>
          <div className="grid" style={{ gridTemplateColumns: `repeat(${STEPS}, 1fr)` }}>
            {patterns[track].map((on, i) => (
              <button
                key={i}
                aria-label={`${track} step ${i + 1}`}
                aria-pressed={on}
                className={`step ${on ? 'on' : ''} ${currentStep === i && playing ? 'current' : ''}`}
                onClick={() => toggleStep(track, i)}
              />
            ))}
          </div>
        </div>
      ))}

      <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', alignItems: 'center', marginTop: '1rem' }}>
        <div className="track-label">synth</div>
        <div className="grid" style={{ gridTemplateColumns: `repeat(${STEPS}, 1fr)` }}>
          {patterns.synth.map((on, i) => (
            <button
              key={i}
              aria-label={`synth step ${i + 1}`}
              aria-pressed={on}
              className={`step ${on ? 'on' : ''} ${currentStep === i && playing ? 'current' : ''}`}
              onClick={() => toggleStep('synth', i)}
            />
          ))}
        </div>
      </div>

      <p style={{ marginTop: '2rem', opacity: 0.7, fontSize: '0.9rem' }}>
        Proper music studio starter: 4 drum tracks + synth track, 16-step sequencer, Tone.js engine, adaptive current-step highlight.
        Expand with more instruments, effects, piano roll, export, or genre mutations next.
      </p>
    </div>
  )
}
