import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/about')({
  component: () => (
    <div className="studio">
      <h2>About the Studio</h2>
      <p>Browser-based music studio built on the Rhythmic Foundation idea.</p>
      <ul style={{ marginTop: '1rem', lineHeight: 1.8 }}>
        <li>Tone.js for scheduling and synthesis</li>
        <li>Multi-track step sequencer (drums + melodic)</li>
        <li>Transport controls + BPM</li>
        <li>Adaptive UI ready for user preferences</li>
        <li>TanStack Router for navigation</li>
      </ul>
      <p style={{ marginTop: '1rem' }}>Next: sample loading, effects chain, piano roll, MIDI export, collaborative sessions, generative patterns.</p>
    </div>
  ),
})
