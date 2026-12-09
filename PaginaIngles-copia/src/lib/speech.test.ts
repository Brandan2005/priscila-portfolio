import { describe, expect, it } from 'vitest'
import { chooseVoice, forSpeech, type VoiceInfo } from './speech'

const v = (name: string, lang = 'en-GB'): VoiceInfo => ({ id: name, name, lang })
const mac = [v('Daniel'), v('Eddy (inglés (Reino Unido))'), v('Flo (inglés (Reino Unido))'), v('Grandma (inglés (Reino Unido))'), v('Google UK English Female'), v('Google UK English Male'), v('Fred', 'en-US')]

describe('voces', () => {
  it('usa Google mujer u hombre', () => {
    expect(chooseVoice(mac, 'female')?.name).toBe('Google UK English Female')
    expect(chooseVoice(mac, 'male')?.name).toBe('Google UK English Male')
  })
  it('reconoce las voces de Google en Android', () => {
    const android = [v('en-gb-x-gba-local', 'en_GB'), v('en-gb-x-gbb-local', 'en_GB'), v('en-us-x-iol-local', 'en-US')]
    expect(chooseVoice(android, 'female')?.name).toBe('en-gb-x-gba-local')
    expect(chooseVoice(android, 'male')?.name).toBe('en-gb-x-gbb-local')
  })
  it('sin Google, usa la más clara y nunca una robótica si hay otra', () => {
    const ios = [v('Fred', 'en-US'), v('Samantha', 'en-US'), v('Daniel'), v('Ava (Premium)', 'en-US')]
    expect(chooseVoice(ios, 'female')?.name).toBe('Ava (Premium)')
    expect(chooseVoice(ios, 'male')?.name).toBe('Daniel')
  })
  it('ayuda a pronunciar nombres en español sin tocar el resto', () => {
    expect(forSpeech('Are you Marcos?')).toBe('Are you Markoss?')
    expect(forSpeech('Hi, Lucía.')).toBe('Hi, Loo see ah.')
    expect(forSpeech('Nice to meet you.')).toBe('Nice to meet you.')
  })
})
