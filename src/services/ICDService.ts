import { formatICDURI } from '#/lib/ICDUtils'

enum EnumPropertiesToBeSearched {
  Title = 'Title',
  Synonym = 'Synonym',
  NarrowerTerm = 'NarrowerTerm',
  FullySpecifiedName = 'FullySpecifiedName',
  Definition = 'Definition',
  Exclusion = 'Exclusion',
}

enum EnumPropertiesToBeSearchedLinearization {
  Title = 'Title',
  FullySpecifiedName = 'FullySpecifiedName',
  Definition = 'Definition',
  Exclusion = 'Exclusion',
  IndexTerm = 'IndexTerm',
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

export interface ISearchParams {
  q?: string
  subtreesFilter?: string[]
  chapterFilter?: string[]
  useFlexisearch?: boolean
  flatResults?: boolean
  propertiesToBeSearched?: EnumPropertiesToBeSearched[]
  releaseId?: EnumReleaseId
  highlightingEnabled?: boolean
}

export interface ISearchParamsLinearization extends Omit<
  ISearchParams,
  'propertiesToBeSearched'
> {
  linearizationname?: string
  subtreeFilterUsesFoundationDescendants?: boolean
  includeKeywordResult?: boolean
  medicalCodingMode?: boolean
  propertiesToBeSearched?: EnumPropertiesToBeSearchedLinearization[]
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

export interface ISearchResult {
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

export interface IFoundationEntity {
  '@id': string
  title: ILanguageSpecificText
  definition: ILanguageSpecificText
  longDefinition: ILanguageSpecificText
  fullySpecifiedName: ILanguageSpecificText
  diagnosticCriteria: ILanguageSpecificText
  child?: string[]
  parent?: string[]
  synonym: ITerm[]
}

export interface ILinearizationEntity {
  '@id': string
  code?: string
  title: ILanguageSpecificText
  definition: ILanguageSpecificText
  longDefinition: ILanguageSpecificText
  fullySpecifiedName: ILanguageSpecificText
  diagnosticCriteria: ILanguageSpecificText
  source?: string
  child?: string[]
  parent?: string[]
  ancestor?: string[]
}

interface IPostcoordinationSet {
  code?: string
  linearizationUri?: string
  foundationUri?: string
  label?: string
}

export class ICDService {
  private options: RequestInit
  private constructor(
    private APIVersion: string,
    private AcceptLanguage: string,
  ) {
    this.options = {
      headers: {
        'Accept-Language': this.AcceptLanguage,
        'API-Version': this.APIVersion,
      },
    }
  }

  public static createICDService = (
    APIVersion: string,
    AcceptLanguage: string,
  ): ICDService => {
    return new ICDService(APIVersion, AcceptLanguage)
  }

  entitySearchFoundation = async (
    params: ISearchParams,
  ): Promise<ISearchResult> => {
    if (!params.q) {
      return {
        destinationEntities: [],
        error: true,
        errorMessage: 'Not value are passed to search',
        resultChopped: false,
        wordSuggestionsChopped: false,
        guessType: 1,
        uniqueSearchId: '',
      }
    }
    const url = new URL('/icd/entity/search', import.meta.env.VITE_ICD_API_URL)

    const useFlexisearch = params.useFlexisearch || false
    const flatResults = params.flatResults || false
    const releaseId = params.releaseId || EnumReleaseId['2026-01']
    const highlightingEnabled = params.highlightingEnabled || true

    url.searchParams.append('q', params.q)
    if (params.subtreesFilter)
      url.searchParams.append('subtreesFilter', params.subtreesFilter.join(','))

    if (params.chapterFilter)
      url.searchParams.append('chapterFilter', params.chapterFilter.join(','))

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
      const response = await fetch(url, this.options)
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

    try {
      const response = await fetch(url, this.options)
      const data = await response.json()
      return data
    } catch (error: any) {
      if (error.message) {
        throw new Error(error.message)
      }
      throw new Error('Error consultando ICD API')
    }
  }

  entitySearchLinearization = async (
    params: ISearchParamsLinearization,
  ): Promise<ISearchResult> => {
    if (!params.q) {
      return {
        destinationEntities: [],
        error: true,
        errorMessage: 'Not value are passed to search',
        resultChopped: false,
        wordSuggestionsChopped: false,
        guessType: 1,
        uniqueSearchId: '',
      }
    }
    const linearizationName = params.linearizationname || 'mms'
    const releaseId = params.releaseId || EnumReleaseId['2026-01']
    const url = new URL(
      `/icd/release/11/${releaseId}/${linearizationName}/search`,
      import.meta.env.VITE_ICD_API_URL,
    )

    url.searchParams.append('q', params.q)
    if (params.subtreesFilter)
      url.searchParams.append('subtreesFilter', params.subtreesFilter.join(','))

    const subtreeFilterUsesFoundationDescendants =
      params.subtreeFilterUsesFoundationDescendants || false
    url.searchParams.append(
      'subtreeFilterUsesFoundationDescendants',
      subtreeFilterUsesFoundationDescendants.toString(),
    )

    const includeKeywordResult = params.includeKeywordResult || false
    url.searchParams.append(
      'includeKeywordResult',
      includeKeywordResult.toString(),
    )
    if (params.chapterFilter)
      url.searchParams.append('chapterFilter', params.chapterFilter.join(','))

    const useFlexisearch = params.useFlexisearch || false
    url.searchParams.append('useFlexisearch', useFlexisearch.toString())
    const flatResults = params.flatResults || false
    url.searchParams.append('flatResults', flatResults.toString())
    const highlightingEnabled = params.highlightingEnabled || true
    url.searchParams.append(
      'highlightingEnabled',
      highlightingEnabled.toString(),
    )
    const medicalCodingMode = params.medicalCodingMode || true
    url.searchParams.append('medicalCodingMode', medicalCodingMode.toString())

    if (params.propertiesToBeSearched)
      url.searchParams.append(
        'propertiesToBeSearched',
        params.propertiesToBeSearched.join(','),
      )

    try {
      const response = await fetch(url, this.options)
      const data = await response.json()
      return data
    } catch (error: any) {
      if (error.message) {
        throw new Error(error.message)
      }
      throw new Error('Error consultando ICD API')
    }
  }

  entityLinearizationById = async (
    id: string,
  ): Promise<ILinearizationEntity> => {
    // in other versions releaseId and linearizationname must be dinamic
    const url = new URL(
      `/icd/release/11/2026-01/mms/`,
      import.meta.env.VITE_ICD_API_URL,
    )
    const idFormated = formatICDURI(id)
    url.pathname += idFormated

    try {
      const response = await fetch(url, this.options)
      const data = await response.json()
      return data
    } catch (error: any) {
      if (error.message) {
        throw new Error(error.message)
      }
      throw new Error('Error consultando ICD API')
    }
  }

  entityLinearizationDescribe = async (
    code: string,
    uri?: string,
    params: {
      simplify: boolean
      flexiblemode: boolean
      convertToTerminalCodes: boolean
    } = {
      simplify: false,
      flexiblemode: false,
      convertToTerminalCodes: false,
    },
  ): Promise<IPostcoordinationSet> => {
    // in other versions releaseId and linearizationname must be dinamic
    const url = new URL(
      `/icd/release/11/2026-01/mms/describe`,
      import.meta.env.VITE_ICD_API_URL,
    )

    if (!code) {
      throw new Error('Not code provided for linearization describe')
    }

    url.searchParams.append('code', code)
    if (uri) url.searchParams.append('uri', uri)
    url.searchParams.append('simplify', params.simplify.toString())
    url.searchParams.append('flexiblemode', params.flexiblemode.toString())
    url.searchParams.append(
      'convertToTerminalCodes',
      params.convertToTerminalCodes.toString(),
    )

    try {
      const response = await fetch(url, this.options)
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
