/**
 * Mapa: nome do time (conforme openfootball) → código ISO 2 letras (flagcdn.com)
 * Cobre todos os 48 países da Copa 2026.
 */
export const FLAG_CODES: Record<string, string> = {
  // Grupo A
  'Mexico': 'mx',
  'South Africa': 'za',
  'South Korea': 'kr',
  'Czech Republic': 'cz',
  // Grupo B
  'Canada': 'ca',
  'Bosnia & Herzegovina': 'ba',
  'Bosnia and Herzegovina': 'ba',
  'Qatar': 'qa',
  'Switzerland': 'ch',
  // Grupo C
  'Brazil': 'br',
  'Morocco': 'ma',
  'Haiti': 'ht',
  'Scotland': 'gb-sct',
  // Grupo D
  'USA': 'us',
  'United States': 'us',
  'Paraguay': 'py',
  'Australia': 'au',
  'Turkey': 'tr',
  'Türkiye': 'tr',
  // Grupo E
  'Germany': 'de',
  'Curaçao': 'cw',
  'Curacao': 'cw',
  'Ivory Coast': 'ci',
  "Côte d'Ivoire": 'ci',
  'Ecuador': 'ec',
  // Grupo F
  'Netherlands': 'nl',
  'Japan': 'jp',
  'Sweden': 'se',
  'Tunisia': 'tn',
  // Grupo G
  'Belgium': 'be',
  'Egypt': 'eg',
  'Iran': 'ir',
  'New Zealand': 'nz',
  // Grupo H
  'Spain': 'es',
  'Cape Verde': 'cv',
  'Saudi Arabia': 'sa',
  'Uruguay': 'uy',
  // Grupo I
  'France': 'fr',
  'Senegal': 'sn',
  'Iraq': 'iq',
  'Norway': 'no',
  // Grupo J
  'Argentina': 'ar',
  'Algeria': 'dz',
  'Austria': 'at',
  'Jordan': 'jo',
  // Grupo K
  'Portugal': 'pt',
  'DR Congo': 'cd',
  'Uzbekistan': 'uz',
  'Colombia': 'co',
  // Grupo L
  'England': 'gb-eng',
  'Croatia': 'hr',
  'Ghana': 'gh',
  'Panama': 'pa',
}

/** Gera a URL da bandeira via flagcdn.com (80px de largura). */
export function flagUrl(teamName: string): string {
  const code = FLAG_CODES[teamName]
  if (!code) return ''
  return `https://flagcdn.com/w80/${code}.png`
}

/** Converte nome para sigla de 3 letras. */
export function toSigla(teamName: string): string {
  const overrides: Record<string, string> = {
    'Bosnia & Herzegovina': 'BIH',
    'Bosnia and Herzegovina': 'BIH',
    'Czech Republic': 'CZE',
    'South Korea': 'KOR',
    'South Africa': 'RSA',
    'Saudi Arabia': 'KSA',
    'Ivory Coast': 'CIV',
    "Côte d'Ivoire": 'CIV',
    'DR Congo': 'COD',
    'New Zealand': 'NZL',
    'Cape Verde': 'CPV',
    'Curaçao': 'CUW',
    'Curacao': 'CUW',
    'USA': 'USA',
    'United States': 'USA',
    'England': 'ENG',
    'Scotland': 'SCO',
    'Turkey': 'TUR',
    'Türkiye': 'TUR',
  }
  if (overrides[teamName]) return overrides[teamName]
  // Padrão: 3 primeiras letras em maiúsculo
  return teamName.replace(/[^a-zA-Z ]/g, '').trim().toUpperCase().slice(0, 3)
}
