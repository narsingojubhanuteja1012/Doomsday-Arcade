export type SoundEffect = 'hit' | 'fire' | 'pick'
const pitch = (note: number) => 440 * 2 ** ((note - 69) / 12)

const jingles = {
  win: {
    tune: [[60, 0, .10], [64, .11, .10], [67, .22, .10], [72, .34, .29]],
    bass: [[48, 0, .19], [55, .22, .10], [48, .34, .29]]
  },
  loss: {
    tune: [[67, 0, .13], [63, .14, .13], [59, .28, .15], [48, .45, .27]],
    bass: [[43, 0, .22], [39, .29, .14], [36, .45, .27]]
  }
}

export function playResultSound(ac: AudioContext, won: boolean) {
  const notes = jingles[won ? 'win' : 'loss']
  const start = ac.currentTime + .025
  const output = ac.createGain()
  output.connect(ac.destination)
  let remaining = notes.tune.length + notes.bass.length
  let disconnected = false
  function silence() {
    if (disconnected) return
    disconnected = true
    output.disconnect()
  }
  function play(track: number[][], type: OscillatorType, volume: number) {
    for (const [note, offset, length] of track) {
      const at = start + offset, end = at + length
      const oscillator = ac.createOscillator(), envelope = ac.createGain()
      oscillator.type = type
      oscillator.frequency.setValueAtTime(pitch(note), at)
      envelope.gain.setValueAtTime(.001, at)
      envelope.gain.linearRampToValueAtTime(volume, at + .006)
      envelope.gain.exponentialRampToValueAtTime(.001, end)
      oscillator.connect(envelope); envelope.connect(output)
      oscillator.onended = () => {
        oscillator.disconnect(); envelope.disconnect()
        if (--remaining === 0) silence()
      }
      oscillator.start(at); oscillator.stop(end)
    }
  }
  play(notes.tune, 'square', .045)
  play(notes.bass, 'triangle', .038)
  return silence
}

