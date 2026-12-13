export interface MetadatiDispatching {
  nextPage?: string,
  previousPage?: string,
  title?: string
}

export interface ArticleRoute {
  title: string;
  name: string;
  subLink: Array<ArticleRoute>
}

export interface ArticleDispatching {
  categoryTitle: string,
  categoryName: string,
  articles: Array<ArticleRoute>
}

export interface CatalogVideo {
  id: number
  title: string
  durationSec: number
  hookMultiplier: number
  healthDelta: number
  tier: 1 | 2 | 3
  engagementBoost?: number // 1.0 = neutro, > 1.0 = cattura l'attenzione di suo (anche fuori tema)
  themeAffinity?: 0 | 1 | 2 // 0 = fuori tema, 1 = attinente, 2 = tocca punti sensibili
}