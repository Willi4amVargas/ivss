import { EnumSearchMode } from '#/const/searchModes'

interface ISearchParams {
  q?: string
  searchMode?: EnumSearchMode
}

export const validateSearch = (
  search: Record<string, unknown>,
): ISearchParams => {
  return {
    q: (search.q as string) || '',
    searchMode:
      (search.searchMode as EnumSearchMode) || EnumSearchMode.byDescription,
  }
}
