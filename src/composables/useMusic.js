import { ref } from 'vue'

const BPM = 120
const BEAT_INTERVAL = 60000 / BPM

export function useMusic() {
  const isPlaying = ref(false)
  const isMuted = ref(false)

  let audioContext = null
  let beatIntervalId = null
  let beatCount = 0

  const initAudioContext = () => {
    if (!audioContext) {
      try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)()
      } catch (e) {
        console.warn('Web Audio API not supported')
      }
    }
    return audioContext
  }

  const playKick = (time) => {
    if (!audioContext || isMuted.value) return

    const osc = audioContext.createOscillator()
    const gain = audioContext.createGain()

    osc.connect(gain)
    gain.connect(audioContext.destination)

    osc.frequency.setValueAtTime(150, time)
    osc.frequency.exponentialRampToValueAtTime(40, time + 0.15)

    gain.gain.setValueAtTime(0.8, time)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.2)

    osc.start(time)
    osc.stop(time + 0.2)
  }

  const playSnare = (time) => {
    if (!audioContext || isMuted.value) return

    const noiseBuffer = audioContext.createBuffer(1, audioContext.sampleRate * 0.2, audioContext.sampleRate)
    const output = noiseBuffer.getChannelData(0)
    for (let i = 0; i < noiseBuffer.length; i++) {
      output[i] = Math.random() * 2 - 1
    }

    const noise = audioContext.createBufferSource()
    noise.buffer = noiseBuffer

    const noiseFilter = audioContext.createBiquadFilter()
    noiseFilter.type = 'highpass'
    noiseFilter.frequency.value = 1000

    const noiseGain = audioContext.createGain()
    noiseGain.gain.setValueAtTime(0.5, time)
    noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.15)

    noise.connect(noiseFilter)
    noiseFilter.connect(noiseGain)
    noiseGain.connect(audioContext.destination)

    noise.start(time)
    noise.stop(time + 0.15)

    const osc = audioContext.createOscillator()
    const oscGain = audioContext.createGain()

    osc.type = 'triangle'
    osc.connect(oscGain)
    oscGain.connect(audioContext.destination)

    osc.frequency.setValueAtTime(200, time)
    oscGain.gain.setValueAtTime(0.4, time)
    oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.1)

    osc.start(time)
    osc.stop(time + 0.1)
  }

  const playHihat = (time) => {
    if (!audioContext || isMuted.value) return

    const noiseBuffer = audioContext.createBuffer(1, audioContext.sampleRate * 0.05, audioContext.sampleRate)
    const output = noiseBuffer.getChannelData(0)
    for (let i = 0; i < noiseBuffer.length; i++) {
      output[i] = Math.random() * 2 - 1
    }

    const noise = audioContext.createBufferSource()
    noise.buffer = noiseBuffer

    const noiseFilter = audioContext.createBiquadFilter()
    noiseFilter.type = 'highpass'
    noiseFilter.frequency.value = 7000

    const noiseGain = audioContext.createGain()
    noiseGain.gain.setValueAtTime(0.3, time)
    noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.05)

    noise.connect(noiseFilter)
    noiseFilter.connect(noiseGain)
    noiseGain.connect(audioContext.destination)

    noise.start(time)
    noise.stop(time + 0.05)
  }

  const playMelodyNote = (time, frequency, duration = 0.2) => {
    if (!audioContext || isMuted.value) return

    const osc = audioContext.createOscillator()
    const gain = audioContext.createGain()

    osc.type = 'sine'
    osc.frequency.value = frequency

    osc.connect(gain)
    gain.connect(audioContext.destination)

    gain.gain.setValueAtTime(0, time)
    gain.gain.linearRampToValueAtTime(0.25, time + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration)

    osc.start(time)
    osc.stop(time + duration)
  }

  const MELODY = [
    523.25, 0, 659.25, 0,
    587.33, 0, 523.25, 0,
    659.25, 0, 587.33, 0,
    523.25, 659.25, 783.99, 0
  ]

  const playBeat = () => {
    if (!audioContext) return

    const now = audioContext.currentTime
    const beatInBar = beatCount % 4

    if (beatInBar === 0) {
      playKick(now)
    } else if (beatInBar === 2) {
      playSnare(now)
    }

    playHihat(now)

    const melodyIndex = beatCount % MELODY.length
    if (MELODY[melodyIndex] > 0) {
      playMelodyNote(now, MELODY[melodyIndex], 0.3)
    }

    beatCount++
  }

  const startMusic = () => {
    const ctx = initAudioContext()
    if (!ctx) return

    if (ctx.state === 'suspended') {
      ctx.resume()
    }

    beatCount = 0
    isPlaying.value = true

    playBeat()
    beatIntervalId = setInterval(playBeat, BEAT_INTERVAL)
  }

  const stopMusic = () => {
    isPlaying.value = false
    if (beatIntervalId) {
      clearInterval(beatIntervalId)
      beatIntervalId = null
    }
  }

  const toggleMusic = () => {
    isMuted.value = !isMuted.value
    return isMuted.value
  }

  return {
    isPlaying,
    isMuted,
    startMusic,
    stopMusic,
    toggleMusic
  }
}
