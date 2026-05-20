import type { ISimpleEntity } from '#/services/ICDService'
import { Link, useSearch } from '@tanstack/react-router'
import { useState } from 'react'

export const PathologyListItem = ({
  item,
  to,
}: {
  item: ISimpleEntity
  to: string
}) => {
  const { q, searchMode } = useSearch({
    strict: false,
  })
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
            to={to + '/$id'}
            params={{ id: item.id }}
            search={{ q, searchMode }}
            className="hover:underline inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 px-2.5 py-1 rounded-md border border-blue-100 font-mono text-xs"
          >
            {item.theCode || item.id}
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
