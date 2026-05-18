import { useICDSearch } from '#/hooks/useICD'
import type { ISimpleEntity } from '#/services/ICDService'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'

interface IValidationSearch {
  q?: string
}

export const Route = createFileRoute('/')({
  component: Home,
  validateSearch: (search: Record<string, unknown>): IValidationSearch => {
    return {
      q: (search.q as string) || '',
    }
  },
})

const MatchSearchItem = ({ item }: { item: ISimpleEntity }) => {
  const [isActivate, setIsActivate] = useState(false)
  const hasPvs = item.matchingPVs && item.matchingPVs.length > 0

  return (
    <>
      {/* Fila Principal */}
      <tr
        className={`border-b border-gray-100 hover:bg-slate-50/80 transition-colors ${item.important ? 'bg-amber-50/30' : ''}`}
      >
        <td className="py-3.5 px-4 text-sm font-semibold text-blue-600">
          <Link
            to={'/$id'}
            params={{ id: item.id }}
            className="hover:underline inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 px-2.5 py-1 rounded-md border border-blue-100 font-mono text-xs"
          >
            📋 {item.id}
          </Link>
          {item.important && (
            <span className="ml-2 text-[10px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded uppercase tracking-wider">
              Prioritario
            </span>
          )}
        </td>
        <td className="py-3.5 px-4 text-sm text-gray-800">
          <div className="flex items-start gap-2">
            {hasPvs && (
              <button
                type="button"
                onClick={() => setIsActivate(!isActivate)}
                className="mt-0.5 text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer transition-transform duration-150"
                title={
                  isActivate
                    ? 'Ocultar variantes'
                    : 'Mostrar variantes de coincidencia'
                }
              >
                {isActivate ? '▼' : '▶'}
              </button>
            )}
            {/* Sanatizado nativo por ICD-API para resaltar coincidencias (ej: <em>Texto</em>) */}
            <span
              className="leading-relaxed [&>em]:bg-yellow-100 [&>em]:text-yellow-900 [&>em]:not-italic [&>em]:font-semibold [&>em]:px-0.5 [&>em]:rounded"
              dangerouslySetInnerHTML={{ __html: item.title }}
            />
          </div>
        </td>
      </tr>

      {/* Fila Desplegable de Variantes (Matching PVs) */}
      {isActivate && hasPvs && (
        <tr className="bg-slate-50/50">
          <td colSpan={2} className="py-3 px-6 border-b border-gray-100">
            <div className="pl-6 border-l-2 border-slate-200 space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                Términos alternativos coincidentes:
              </span>
              {item.matchingPVs?.map((pv, index) => (
                <div
                  key={index}
                  className="text-xs text-gray-600 flex items-center gap-2"
                >
                  <span className="text-slate-400">•</span>
                  <span
                    className="[&>em]:bg-yellow-50 [&>em]:text-yellow-950 [&>em]:not-italic [&>em]:font-semibold"
                    dangerouslySetInnerHTML={{ __html: pv.label }}
                  />
                  {pv.important && (
                    <span className="text-[9px] bg-gray-200 text-gray-700 font-medium px-1 rounded">
                      Alta relevancia
                    </span>
                  )}
                </div>
              ))}
            </div>
          </td>
        </tr>
      )}
    </>
  )
}

function Home() {
  const { q } = Route.useSearch()
  const [search, setSearch] = useState(q || '')
  const { data, error, isLoading, isError } = useICDSearch({ q: q! })

  // Manejador para el envío del formulario mediante Enter o Click
  const handleSearchSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
  }

  return (
    <div className="max-w-5xl mx-auto p-6 my-6">
      {/* Encabezado */}
      <header className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
          Portal de Consulta CIE / ICD-API
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Buscador de entidades, diagnósticos y padecimientos clínicos
          fundamentales.
        </p>
      </header>

      {/* Barra de Búsqueda */}
      <form
        onSubmit={handleSearchSubmit}
        className="mb-8 bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-3"
      >
        <div className="relative flex-1">
          <input
            className="w-full pl-4 pr-4 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            type="text"
            placeholder="Ej. Diabetes mellitus, Hipertensión, Neumonía..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Usamos el Link de TanStack Router para actualizar el search param en la URL */}
        <Link
          to={'/'}
          search={{ q: search }}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Buscar
        </Link>
      </form>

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
                    <MatchSearchItem key={item.id} item={item} />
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

          {/* Pie informativo sobre el truncado de sugerencias si aplica */}
          {data.resultChopped && (
            <div className="bg-amber-50 text-amber-800 text-[11px] px-4 py-2 border-t border-amber-100 text-right">
              ⚠️ Los resultados fueron truncados debido al volumen de
              coincidencias. Por favor, especifica más tu búsqueda.
            </div>
          )}
        </div>
      )}
    </div>
  )
}
