import { useMemo } from 'react'
import { useMatches } from './useMatches'

/** Deriva a lista de seleções únicas a partir dos jogos cadastrados em `matches`. */
export function useTeams(): { teams: string[]; isLoading: boolean } {
  const { matches, isLoading } = useMatches()

  const teams = useMemo(() => {
    const set = new Set<string>()
    matches.forEach((m) => {
      set.add(m.timeCasa.nome)
      set.add(m.timeFora.nome)
    })
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'))
  }, [matches])

  return { teams, isLoading }
}
