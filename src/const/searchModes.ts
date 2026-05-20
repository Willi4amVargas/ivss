export enum EnumSearchMode {
  byDescription = 'byDescription',
  byCIECodes = 'byCIECodes',
}

export interface ISearchMode {
  mode: EnumSearchMode
  placeholder: string
  title: string
}

export const searchModes: ISearchMode[] = [
  {
    mode: EnumSearchMode.byDescription,
    placeholder: 'Ej. Diabetes mellitus, Hipertensión, Neumonía...',
    title: 'Búsqueda por Descripción',
  },
  {
    mode: EnumSearchMode.byCIECodes,
    placeholder: 'Ej. 1A03, GC08&XN6P4, 2B33...',
    title: 'Búsqueda por Código CIE',
  },
]
