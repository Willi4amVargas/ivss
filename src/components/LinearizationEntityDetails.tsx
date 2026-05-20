// LinearizationEntityDetails.tsx
import { useICDLinearizationEntityMultiple } from '#/hooks/useICD'
import type { ILinearizationEntity } from '#/services/ICDService'
import type { UseQueryResult } from '@tanstack/react-query'
import { Link, useSearch } from '@tanstack/react-router'

export const LinearizationEntityDetails = ({
  to,
  id,
  useQuery,
}: {
  to: string
  id: string
  useQuery: (id: string) => UseQueryResult<ILinearizationEntity>
}) => {
  const { q, searchMode } = useSearch({
    strict: false,
  })
  const { data, isLoading, isError, error } = useQuery(id)
  const { data: dataChilds } = useICDLinearizationEntityMultiple(
    data?.child || [],
  )
  const { data: dataParent } = useICDLinearizationEntityMultiple(
    data?.parent || [],
  )

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-100">
        <div className="text-gray-500 font-medium animate-pulse">
          Cargando detalles de la linealización...
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="max-w-2xl mx-auto mt-8 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
        <h3 className="font-bold mb-1">Error al cargar los datos</h3>
        <p>{error.message}</p>
        <Link
          to={to}
          search={{ q, searchMode }}
          className="inline-block mt-4 text-sm font-semibold underline hover:text-red-800"
        >
          Regresar al inicio
        </Link>
      </div>
    )
  }

  // Si no hay datos por alguna razón, evitamos colapsos
  if (!data) return null

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white shadow-sm rounded-xl border border-gray-100 my-8">
      {/* Botón de regreso */}
      <div className="mb-6">
        <Link
          to={to}
          search={{ q, searchMode }}
          className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors"
        >
          ← Regresar al listado
        </Link>
      </div>

      {/* Encabezado Principal */}
      <header className="border-b border-gray-100 pb-6 mb-6">
        <div className="flex flex-wrap items-center gap-2 mb-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-400 block">
            ID de Fundación: {id}
          </span>
          {/* EXTRA: Código de linealización formal si existe */}
          {data.code && (
            <span className="bg-blue-100 text-blue-800 text-xs font-mono font-bold px-2 py-0.5 rounded border border-blue-200">
              Código CIE: {data.code}
            </span>
          )}
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">
          {data.title['@value']}
        </h1>
        {data.fullySpecifiedName && (
          <p className="text-sm italic text-gray-500">
            Nombre especificado: {data.fullySpecifiedName['@value']}
          </p>
        )}
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Columna Izquierda: Contenido Principal */}
        <div className="md:col-span-2 space-y-6">
          {/* Definición Corta */}
          {data.definition && (
            <section className="bg-slate-50 p-4 rounded-lg border border-slate-100">
              <h2 className="text-sm font-bold uppercase tracking-wide text-slate-700 mb-2">
                Definición
              </h2>
              <p className="text-gray-700 leading-relaxed">
                {data.definition['@value']}
              </p>
            </section>
          )}

          {/* Definición Larga */}
          {data.longDefinition && (
            <section>
              <h2 className="text-lg font-bold text-gray-800 mb-2">
                Descripción Detallada
              </h2>
              <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                {data.longDefinition['@value']}
              </p>
            </section>
          )}

          {/* Criterios Diagnósticos */}
          {data.diagnosticCriteria && (
            <section className="border-t border-gray-100 pt-6">
              <h2 className="text-lg font-bold text-gray-800 mb-2">
                Criterios Diagnósticos
              </h2>
              <div className="bg-amber-50/50 border border-amber-100 rounded-lg p-4 text-gray-700 leading-relaxed">
                {data.diagnosticCriteria['@value']}
              </div>
            </section>
          )}
        </div>

        {/* Columna Derecha: Metadatos y Relaciones */}
        <div className="space-y-6 bg-gray-50/60 p-5 rounded-xl border border-gray-100 h-fit">
          {/* EXTRA: Origen / Fuente de la información (Source) */}
          {data.source && (
            <section>
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                Fuente de datos / URI
              </h3>
              <p className="text-xs text-gray-600 break-all font-mono bg-white p-2 rounded border border-gray-200">
                {data.source}
              </p>
            </section>
          )}

          {/* EXTRA: Ancestros (Línea de procedencia completa de la patología) */}
          {data.ancestor && data.ancestor.length > 0 && (
            <section className="border-t border-gray-200 pt-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                Línea Ancestral
              </h3>
              <div className="space-y-1 max-h-40 overflow-y-auto pr-1">
                {data.ancestor.map((ancestorId, index) => (
                  <div key={ancestorId} className="flex items-center gap-1">
                    <span className="text-[10px] text-gray-400">
                      {index + 1}.
                    </span>
                    <Link
                      to={to + '/$id'}
                      params={{ id: ancestorId }}
                      search={{ q, searchMode }}
                      className="text-xs text-gray-500 hover:text-blue-600 hover:underline block truncate"
                    >
                      🏛️ {ancestorId}
                    </Link>
                  </div>
                ))}
              </div>
            </section>
          )}

          <hr className="border-gray-200" />

          {/* Entidades Padre (Jerarquía Superior Directa) */}
          {dataParent && dataParent.length > 0 && (
            <section>
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                Categoría Padre Directa
              </h3>
              <ul className="space-y-1.5">
                {dataParent.map((parentId) => (
                  <li key={parentId['@id']}>
                    <Link
                      to={to + '/$id'}
                      params={{ id: parentId['@id'] }}
                      search={{ q, searchMode }}
                      className="text-sm text-blue-600 hover:underline block truncate"
                    >
                      📁 {parentId.title['@value']}{' '}
                      <span className="text-blue-950 text-bold mx-2">
                        {parentId.code}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Entidades Hijo (Subcategorías Directas) */}
          {dataChilds && dataChilds.length > 0 && (
            <section>
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                Hijos / Subcategorías ({dataChilds.length})
              </h3>
              <ul className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                {dataChilds.map((childId) => (
                  <li key={childId['@id']}>
                    <Link
                      to={to + '/$id'}
                      params={{ id: childId['@id'] }}
                      search={{ q, searchMode }}
                      className="text-sm text-blue-600 hover:underline block"
                    >
                      📄 {childId.title['@value']}
                      <span className="text-blue-950 text-bold mx-2">
                        {childId.code}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Información del Idioma del Metadata */}
          <div className="pt-2 text-[10px] text-gray-400 text-right">
            Idioma original:{' '}
            <span className="uppercase font-bold">
              {data.title['@language']}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
