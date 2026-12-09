import { Blocks, BookOpen, Ear, Languages, Mic, PenLine, Puzzle, Star, Volume2, type LucideIcon } from 'lucide-react'
import type { MicroKind } from '@/lib/microPath'

export const KIND_ICON: Record<MicroKind, LucideIcon> = {
  read: BookOpen, grammar: Puzzle, words: Languages, sound: Volume2, build: Blocks, ear: Ear, mouth: Mic, pen: PenLine, star: Star,
}
