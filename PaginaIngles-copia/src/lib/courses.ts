import { useEffect, useState } from 'react'
import { create } from 'zustand'
import { setGlossaryCourses } from '@/content/glossary'
import { paths, pathId } from '@/content/path'
import type { Course, Lesson, Unit } from '@/content/types'
import { getLinks, listBooks, listCourses, listStories, type BookMeta, type Story } from './db'
import { microSteps } from './microPath'
import { useApp } from './store'

interface Library {
  courses: Course[]
  books: BookMeta[]
  stories: Story[]
  links: Record<string, { sb?: string; wb?: string }>
  ready: boolean
  refresh: () => Promise<void>
}

export const useLibrary = create<Library>((set) => ({
  courses: paths,
  books: [],
  stories: [],
  links: {},
  ready: false,
  refresh: async () => {
    const [imported, books, stories, links] = await Promise.all([listCourses(), listBooks(), listStories(), getLinks()])
    // El curso del libro no entra en la versión pública: ni siquiera se incluye en el paquete.
    const personal = import.meta.env.VITE_PERSONAL === '1' ? [(await import('@/content/efb')).efb] : []
    setGlossaryCourses([...personal, ...imported])
    set({ courses: [...paths, ...personal, ...imported], books, stories, links, ready: true })
  },
}))

export function useBoot() {
  const refresh = useLibrary((s) => s.refresh)
  const [done, setDone] = useState(false)
  useEffect(() => {
    refresh().finally(() => setDone(true))
  }, [refresh])
  return done
}

export function useCourse(): Course {
  const id = useApp((s) => s.activeCourse)
  const courses = useLibrary((s) => s.courses)
  const level = useApp((s) => s.profile.level)
  const group = useApp((s) => s.profile.group)
  return courses.find((c) => c.id === id) ?? courses.find((c) => c.id === pathId(level, group)) ?? courses[0]!
}

/** Lo que ve cada persona: su camino por edad, y los cursos de sus libros. */
export function useMyCourses(): Course[] {
  const courses = useLibrary((s) => s.courses)
  const group = useApp((s) => s.profile.group)
  const books = useApp((s) => s.profile.books)
  return courses.filter((c) => (c.id.startsWith('path-') ? c.id.endsWith(group) : c.id !== 'efb' || books))
}

export function useSkipped(courseId: string): string[] {
  return useApp((s) => s.skipped[courseId]) ?? EMPTY
}
const EMPTY: string[] = []

export const courseForLevel = pathId

export const allLessons = (c: Course): Lesson[] => c.units.flatMap((u) => u.lessons)

export function findLesson(c: Course, id: string): { lesson: Lesson; unit: Unit } | undefined {
  for (const unit of c.units) {
    const lesson = unit.lessons.find((l) => l.id === id)
    if (lesson) return { lesson, unit }
  }
  return undefined
}

export function lessonSteps(l: Lesson): string[] {
  return microSteps(l).map((m) => m.key)
}

export function lessonDone(l: Lesson, p?: { steps: Partial<Record<string, number>> }): number {
  const steps = lessonSteps(l)
  if (!steps.length) return 0
  const n = steps.filter((s) => (p?.steps[s] ?? 0) > 0).length
  return n / steps.length
}
