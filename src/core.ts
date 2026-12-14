import type { SoundEffect } from './audio'

export type Action = 'left' | 'right' | 'up' | 'down' | 'fire' | 'use' | 'map' | 'duck'
export interface Input { down(action: Action): boolean; pressed(action: Action): boolean }
export interface Result { won: boolean; title: string; details: string[]; score?: number }
export interface GameAPI { input: Input; finish(result: Result): void; sound(kind: SoundEffect): void; reduced: boolean }
export interface Game {
  step(dt: number): void
  draw(ctx: CanvasRenderingContext2D, defeatProgress?: number): void
  hud(): string
}
export interface GameInfo {
  slug: string; title: string; genre: string; perk: string; description: string; objective: string; controls: string
  guide: { touch: string; steps: string[] }
  actions: [Action, string][]; width: number; height: number
  create(api: GameAPI, option: number): Game
  preview?(ctx: CanvasRenderingContext2D): void
  options?: string[]
  record?: 'points'
  recordId?: string
}
export const rect = (c: CanvasRenderingContext2D, color: string, x: number, y: number, w: number, h: number) => {
  c.fillStyle = color
  c.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h))
}
export function label(c: CanvasRenderingContext2D, value: string, x: number, y: number, color = '#cee4d8', size = 11, align: CanvasTextAlign = 'left') {
  c.fillStyle = color
  c.font = 'bold ' + size + 'px monospace'
  c.textAlign = align
  c.fillText(value, x, y)
}
export const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n))
export function clock(seconds: number) {
  const centiseconds = Math.round(seconds * 100)
  return Math.floor(centiseconds / 6000) + ':' + ((centiseconds % 6000) / 100).toFixed(2).padStart(5, '0')
}
export const hearts = (n: number) => '<span class="hearts" aria-label="' + n + ' hearts">' + '♥'.repeat(n) + '♡'.repeat(3-n) + '</span>'
export const meter = (n: number, title: string) => '<span class="meter" role="meter" aria-label="' + title + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(clamp(n,0,1)*100) + '"><i style="width:' + clamp(n*100,0,100) + '%"></i></span>'
export function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export function getBest(slug: string) {
  const saved = Number(readStore('best:' + slug))
  return saved > 0 && Number.isFinite(saved) ? saved : null
}
export function readStore(key: string) {
  try { return localStorage.getItem('doomsday:' + key) } catch { return null }
}
export function saveStore(key: string, value: string) {
  try { localStorage.setItem('doomsday:' + key, value) } catch { /* Storage may be blocked. */ }
}

