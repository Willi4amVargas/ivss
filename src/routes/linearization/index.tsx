import { PathologyList } from '#/components/PathologyList'
import { SearchBar } from '#/components/SearchBar'
import { EnumSearchMode } from '#/const/searchModes'
import {
  useICDLinearizationEntityByCode,
  useICDSearchLinearization,
} from '#/hooks/useICD'
import type { ISearchResult } from '#/services/ICDService'
import type { UseQueryResult } from '@tanstack/react-query'
import { createFileRoute, useSearch } from '@tanstack/react-router'

export const Route = createFileRoute('/linearization/')({
  component: RouteComponent,
})

export function RouteComponent({ to = '/linearization' }: { to?: string }) {
  const { searchMode } = useSearch({
    strict: false,
  })
  return (
    <div className="max-w-5xl mx-auto p-6 my-6 space-y-8">
      {/* Encabezado Principal Orientado al Contexto */}
      <header className="border-b border-gray-100 pb-6">
        <div className="flex items-center gap-2 mb-2">
          <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2 py-0.5 rounded uppercase tracking-wider">
            Estructura Tabular Oficial
          </span>
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight sm:text-4xl">
          Linealizaciones CIE-11 (MMS)
        </h1>
        <p className="text-sm text-gray-500 mt-2 max-w-3xl leading-relaxed">
          Sección de consulta para subconjuntos estandarizados de la
          clasificación. A diferencia de la Fundación, aquí los padecimientos
          cuentan con <strong>códigos alfanuméricos estandarizados</strong> y
          restricciones estructurales optimizadas para la epidemiología,
          estadísticas de mortalidad y registros clínicos interoperables.
        </p>
      </header>

      {/* Bloque Explicativo Rápido (Grid Informativo) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs text-slate-600">
        <div className="space-y-1">
          <span className="font-bold text-slate-800 block">
            📊 Uso Estadístico
          </span>
          <p>
            Diseñado para generar reportes institucionales homogéneos,
            auditorías de calidad y hojas de egreso hospitalario.
          </p>
        </div>
        <div className="space-y-1 border-t md:border-t-0 md:border-x border-slate-200 pt-3 md:pt-0 md:px-4">
          <span className="font-bold text-slate-800 block">
            🔠 Códigos Únicos
          </span>
          <p>
            Cada entidad aquí expuesta posee o hereda un código estructurado
            apto para sistemas de facturación y software de salud.
          </p>
        </div>
        <div className="space-y-1 border-t md:border-t-0 pt-3 md:pt-0 md:pl-4">
          <span className="font-bold text-slate-800 block">
            🌳 Jerarquía Cerrada
          </span>
          <p>
            Las relaciones (padres, hijos y ancestros) siguen reglas de
            agregación estrictas para evitar la doble contabilidad
            epidemiológica.
          </p>
        </div>
      </div>

      {/* Zona de Acción: Buscador */}
      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm space-y-3">
        <div>
          <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">
            Término clínico o código a buscar
          </label>
          <SearchBar to={to} />
        </div>
      </div>

      {/* Listado de Resultados */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">
            Resultados de la Linealización
          </h3>
          <span className="text-[11px] text-gray-400 font-medium">
            Filtrado por especificación diagnóstica
          </span>
        </div>

        <div className="p-2">
          {searchMode === EnumSearchMode.byDescription ? (
            <PathologyList
              to={to}
              // @ts-ignore
              useQuery={useICDSearchLinearization}
            />
          ) : searchMode === EnumSearchMode.byCIECodes ? (
            <PathologyList
              to={to}
              useQuery={(params) => {
                const { data, ...other } = useICDLinearizationEntityByCode(
                  params.q || '',
                )

                const searchResult = {
                  destinationEntities: data
                    ? [
                        {
                          id: data.linearizationUri || '',
                          title: data.label || '',
                          propertiesTruncate: false,
                          entityType: 0 as const,
                          important: false,
                          theCode: data.code,
                        },
                      ]
                    : [],
                  error: other.isError,
                  resultChopped: false,
                  wordSuggestionsChopped: false,
                  guessType: 1,
                  uniqueSearchId: '',
                }

                return {
                  ...other,
                  data: searchResult,
                } as unknown as UseQueryResult<ISearchResult>
              }}
            />
          ) : (
            <>Not valid search mode</>
          )}
        </div>
      </div>
    </div>
  )
}
