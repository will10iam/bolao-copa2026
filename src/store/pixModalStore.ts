import { create } from 'zustand'

interface PixModalState {
  isOpen: boolean
  open: () => void
  close: () => void
}

export const usePixModalStore = create<PixModalState>((set) => ({
  isOpen: false,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
}))
