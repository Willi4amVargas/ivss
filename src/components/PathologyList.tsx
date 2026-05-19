import { useSearch } from '@tanstack/react-router'
import { PathologyListItem } from './PathologyListItem'
import type { UseQueryResult } from '@tanstack/react-query'
import type {
  ISearchParams,
  ISearchParamsLinearization,
  ISearchResult,
} from '#/services/ICDService'

export const PathologyList = ({
  to,
  useQuery,
}: {
  to: string
  useQuery: (
    params: ISearchParamsLinearization | ISearchParams,
  ) => UseQueryResult<ISearchResult>
}) => {
  const { q } = useSearch({
    strict: false,
  })
  const { data, error, isLoading, isError } = useQuery({ q })
  return (
    <>
      {/* Estados de Carga y Error */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-12 bg-white rounded-xl border border-gray-100 shadow-sm">
          <div className="text-sm font-medium text-gray-500 animate-pulse">
            Buscando coincidencias clínicas...
          </div>
        </div>
      )}

      {isError && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
          <span className="font-bold">Error en la consulta:</span>
          {error.message}
        </div>
      )}

      {/* Resultados de la Tabla */}
      {!isLoading && !isError && data && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {/* Pie informativo sobre el truncado de sugerencias si aplica */}
          {data.resultChopped && (
            <div className="bg-amber-50 text-amber-800 text-[11px] px-4 py-2 border-t border-amber-100 text-start">
              ⚠️ Los resultados fueron truncados debido al volumen de
              coincidencias. Por favor, especifica más tu búsqueda.
            </div>
          )}
          {data.destinationEntities.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-xs font-bold uppercase tracking-wider text-gray-500">
                    <th className="py-3 px-4 w-40">Código / ID</th>
                    <th className="py-3 px-4">Descripción del Diagnóstico</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data.destinationEntities.map((item) => (
                    <PathologyListItem key={item.id} item={item} to={to} />
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 text-sm text-gray-500">
              No se encontraron entidades clínicas que coincidan con "
              <span className="font-semibold">{q}</span>".
            </div>
          )}
        </div>
      )}
    </>
  )
}
