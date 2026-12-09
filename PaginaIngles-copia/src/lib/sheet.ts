import { create } from 'zustand'

/** Hoja global con la definición de una palabra. */
interface SheetState {
  word?: string
  open: (w: string) => void
  close: () => void
}

export const useSheet = create<SheetState>((set) => ({
  open: (word) => set({ word }),
  close: () => set({ word: undefined }),
}))
