import { useICDFoundationEntityMultiple } from '#/hooks/useICD'
import type { IFoundationEntity } from '#/services/ICDService'
import type { UseQueryResult } from '@tanstack/react-query'
import { Link, useSearch } from '@tanstack/react-router'

export const FoundationEntityDetails = ({
  to,
  id,
  useQuery,
}: {
  to: string
  id: string
  useQuery: (id: string) => UseQueryResult<IFoundationEntity>
}) => {
  const { q } = useSearch({
    strict: false,
  })
  const { data, isLoading, isError, error } = useQuery(id)
  const { data: dataChilds } = useICDFoundationEntityMultiple(data?.child || [])
  const { data: dataParent } = useICDFoundationEntityMultiple(
    data?.parent || [],
  )

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-100">
        <div className="text-gray-500 font-medium animate-pulse">
          Cargando detalles de la patología...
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
          search={{ q }}
          className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors"
        >
          ← Regresar al listado
        </Link>
      </div>

      {/* Encabezado Principal */}
      <header className="border-b border-gray-100 pb-6 mb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-gray-400 block mb-1">
          Código CIE / ICD: {id}
        </span>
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
          {/* Sinónimos / Términos Alternativos */}
          {data.synonym && data.synonym.length > 0 && (
            <section>
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
                Sinónimos y Términos
              </h3>
              <div className="flex flex-wrap gap-2">
                {data.synonym.map((term, index) => (
                  <span
                    key={index}
                    className="inline-block bg-white border border-gray-200 text-gray-700 text-xs px-2.5 py-1 rounded-md shadow-sm"
                  >
                    {term.label['@value']}
                  </span>
                ))}
              </div>
            </section>
          )}

          <hr className="border-gray-200" />

          {/* Entidades Padre (Jerarquía Superior) */}
          {dataParent && dataParent.length > 0 && (
            <section>
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                Categoría Padre
              </h3>
              <ul className="space-y-1.5">
                {dataParent.map((parentId) => (
                  <li key={parentId['@id']}>
                    {/* Al hacer click, TanStack Router recargará el componente con el nuevo ID */}
                    <Link
                      to={to + '/$id'}
                      params={{ id: parentId['@id'] }}
                      className="text-sm text-blue-600 hover:underline block"
                    >
                      📁 {parentId.title['@value']}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Entidades Hijo (Subcategorías) */}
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
                      className="text-sm text-blue-600 hover:underline block"
                    >
                      📄 {childId.title['@value']}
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
