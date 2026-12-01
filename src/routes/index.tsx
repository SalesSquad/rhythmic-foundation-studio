import { createFileRoute } from '@tanstack/react-router'
import React, { useEffect, useState, useRef } from 'react'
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
      sequence.current?.dispose()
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

  const startAudio = async () => {
    if (!started) {
      await Tone.start()
      setStarted(true)
    }
  }

  const togglePlay = async () => {
    await startAudio()
    if (playing) {
      Tone.getTransport().stop()
      sequence.current?.stop()
      setPlaying(false)
    } else {
      if (sequence.current) sequence.current.dispose()

      sequence.current = new Tone.Sequence(
        (time, step) => {
          setCurrentStep(step)
          if (patterns.kick[step]) drumSynth.current?.triggerAttackRelease('C1', '8n', time)
          if (patterns.snare[step]) snareSynth.current?.triggerAttackRelease('8n', time)
          if (patterns.hihat[step]) hatSynth.current?.triggerAttackRelease('16n', time)
          if (patterns.clap[step]) clapSynth.current?.triggerAttackRelease('8n', time)
          if (patterns.synth[step]) leadSynth.current?.triggerAttackRelease(NOTES[step % NOTES.length], '8n', time)
        },
        [...Array(STEPS).keys()],
        '16n'
      )

      sequence.current.start(0)
      Tone.getTransport().start()
      setPlaying(true)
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
        <button onClick={togglePlay}>{playing ? 'Stop' : 'Play'}</button>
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
