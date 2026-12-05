import { expect, test } from '@playwright/test'

test('built studio plays a live pattern and clear silences later loops without a restart', async ({ page }) => {
  const pageErrors = []
  page.on('pageerror', error => pageErrors.push(error.message))
  await page.addInitScript(() => {
    // Capture only synthetic output already connected to the native destination.
    // No microphone, external recordings, or mocks of Tone's scheduler.
    let analyser
    const connect = AudioNode.prototype.connect
    AudioNode.prototype.connect = function (destination, ...rest) {
      const result = connect.call(this, destination, ...rest)
      if (!analyser && destination instanceof AudioDestinationNode) {
        analyser = this.context.createAnalyser()
        analyser.fftSize = 4096
        connect.call(this, analyser)
      }
      return result
    }
    const waveform = new Float32Array(4096)
    window.studioPeak = () => {
      if (!analyser) return 0
      analyser.getFloatTimeDomainData(waveform)
      return waveform.reduce((peak, sample) => Math.max(peak, Math.abs(sample)), 0)
    }
  })
  const peak = () => page.evaluate(() => window.studioPeak())
  await page.goto('/')
  const play = page.getByRole('button', { name: 'Play', exact: true })
  const stop = page.getByRole('button', { name: 'Stop', exact: true })
  const steps = page.locator('.step')
  await expect(steps).toHaveCount(80)
  await page.locator('input[type=range]').fill('180')
  await expect(page.getByText('BPM: 180')).toBeVisible()
  await play.click()
  await expect(stop).toBeVisible()
  await expect(page.locator('.step.current')).toHaveCount(5)
  await expect.poll(peak).toBeLessThan(0.001)

  // Every track uses a synthesized hit; enabling them after Play catches stale state.
  for (const track of ['kick', 'snare', 'hihat', 'clap', 'synth']) {
    await page.getByRole('button', { name: track + ' step 1', exact: true }).click()
  }
  await expect(page.locator('.step[aria-pressed=true]')).toHaveCount(5)
  await expect.poll(peak, { timeout: 5000, intervals: [40] }).toBeGreaterThan(0.005)

  await page.getByRole('button', { name: 'Clear', exact: true }).click()
  await expect(page.locator('.step[aria-pressed=true]')).toHaveCount(0)
  await expect(stop).toBeVisible()
  // Sample past a whole 180 BPM loop to reject a stale pattern that only
  // goes quiet between hits. The grace period lets scheduled notes decay.
  const maxOverNextLoop = await page.evaluate(async () => {
    await new Promise(resolve => setTimeout(resolve, 2200))
    const until = performance.now() + 1600
    let peak = 0
    do {
      peak = Math.max(peak, window.studioPeak())
      await new Promise(resolve => setTimeout(resolve, 25))
    } while (performance.now() < until)
    return peak
  })
  expect(maxOverNextLoop).toBeLessThan(0.001)
  await stop.click()
  await expect(play).toBeVisible()
  await expect(page.locator('.step.current')).toHaveCount(0)
  await play.click()
  await expect(stop).toBeVisible()
  await page.getByRole('link', { name: 'About' }).click()
  await expect(page.getByRole('heading', { name: 'About the Studio' })).toBeVisible()
  await page.getByRole('link', { name: 'Studio', exact: true }).click()
  await play.click()
  await expect(stop).toBeVisible()
  await expect.poll(peak).toBeLessThan(0.001)
  expect(pageErrors).toEqual([])
})
