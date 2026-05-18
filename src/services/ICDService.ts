import { formatICDURI } from '#/lib/ICDUtils'

enum EnumPropertiesToBeSearched {
  Title = 'Title',
  Synonym = 'Synonym',
  NarrowerTerm = 'NarrowerTerm',
  FullySpecifiedName = 'FullySpecifiedName',
  Definition = 'Definition',
  Exclusion = 'Exclusion',
}

enum EnumReleaseId {
  '2026-01' = '2026-01',
  '2025-01' = '2025-01',
  '2024-01' = '2024-01',
  '2023-01' = '2023-01',
  '2022-02' = '2022-02',
  '2021-05' = '2021-05',
  '2020-09' = '2020-09',
  '2019-04' = '2019-04',
  'v2018' = '2018',
}

export interface IEntitySearchParams {
  q: string
  subtreesFilter?: string
  chapterFilter?: string
  useFlexisearch?: boolean
  flatResults?: boolean
  propertiesToBeSearched?: EnumPropertiesToBeSearched[]
  releaseId?: EnumReleaseId
  highlightingEnabled?: boolean
}

interface ISimplePropertyValue {
  propertyId: string
  label: string
  important: boolean
  // (0) Real: An index info from a linearization entity
  // (1) UnderShoreLine: An index entity from an entity under the shoreline
  // (2) UnderShoreLineLogicallyDefined: An index entity from an entity under the shoreline and has a logical definition
  // (3) PostCoordinationCombination: Virtual index entity created by following post-coordination combinations
  propertyValueType: 0 | 1 | 2 | 3
}

export interface ISimpleEntity {
  id: string
  title: string
  matchingPVs?: ISimplePropertyValue[]
  propertiesTruncate: boolean
  theCode?: string
  // (0) Real: real entity in the linearization / foundation
  // (1) UnderShoreLineLogicallyDefined: Entity in the foundation that can be represented as a post-coordination combination in the linearization
  // (2) PostCoordinationCombination: does not exist in the foundation but can be represented as post-coordination combination
  entityType: 0 | 1 | 2
  important: boolean
}

interface IEntitySearchResult {
  destinationEntities: ISimpleEntity[]
  error: boolean
  errorMessage?: string
  resultChopped: boolean
  wordSuggestionsChopped: boolean
  guessType: 1 | 2 | 3
  uniqueSearchId: string
  words?: string
}

interface ILanguageSpecificText {
  '@value': string
  '@language': string
}

interface ITerm {
  label: ILanguageSpecificText
}

interface IFoundationEntity {
  title: ILanguageSpecificText
  definition: ILanguageSpecificText
  longDefinition: ILanguageSpecificText
  fullySpecifiedName: ILanguageSpecificText
  diagnosticCriteria: ILanguageSpecificText
  child?: string[]
  parent?: string[]
  synonym: ITerm[]
}

export class ICDService {
  private constructor(
    private APIVersion: string,
    private AcceptLanguage: string,
  ) {}

  public static createICDService = (
    APIVersion: string,
    AcceptLanguage: string,
  ): ICDService => {
    return new ICDService(APIVersion, AcceptLanguage)
  }

  entitySearch = async (
    params: IEntitySearchParams,
  ): Promise<IEntitySearchResult> => {
    const url = new URL('/icd/entity/search', import.meta.env.VITE_ICD_API_URL)

    const options = {
      headers: {
        'API-Version': this.APIVersion,
        'Accept-Language': this.AcceptLanguage,
      },
    }

    const useFlexisearch = params.useFlexisearch || false
    const flatResults = params.flatResults || false
    const releaseId = params.releaseId || EnumReleaseId['2026-01']
    const highlightingEnabled = params.highlightingEnabled || true

    url.searchParams.append('q', params.q)
    if (params.subtreesFilter)
      url.searchParams.append('subtreesFilter', params.subtreesFilter)

    if (params.chapterFilter)
      url.searchParams.append('chapterFilter', params.chapterFilter)

    url.searchParams.append('useFlexisearch', useFlexisearch.toString())
    url.searchParams.append('flatResults', flatResults.toString())
    if (params.propertiesToBeSearched)
      url.searchParams.append(
        'propertiesToBeSearched',
        params.propertiesToBeSearched.join(','),
      )
    url.searchParams.append('releaseId', releaseId.toString())
    url.searchParams.append(
      'highlightingEnabled',
      highlightingEnabled.toString(),
    )

    try {
      const response = await fetch(url, options)
      const data = await response.json()
      return data
    } catch (error: any) {
      if (error.message) {
        throw new Error(error.message)
      }
      throw new Error('Error consultando ICD API')
    }
  }

  entityFoundationById = async (id: string): Promise<IFoundationEntity> => {
    const url = new URL('/icd/entity/', import.meta.env.VITE_ICD_API_URL)
    const idFormated = formatICDURI(id)
    url.pathname += idFormated
    const options = {
      headers: {
        'API-Version': this.APIVersion,
        'Accept-Language': this.AcceptLanguage,
      },
    }

    try {
      const response = await fetch(url, options)
      const data = await response.json()
      return data
    } catch (error: any) {
      if (error.message) {
        throw new Error(error.message)
      }
      throw new Error('Error consultando ICD API')
    }
  }
}

export const icdService = ICDService.createICDService('v2', 'es')
