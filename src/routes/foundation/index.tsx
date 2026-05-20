import { PathologyList } from '#/components/PathologyList'
import { SearchBar } from '#/components/SearchBar'
import { useICDSearchFoundation } from '#/hooks/useICD'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/foundation/')({
  component: RouteComponent,
})

function RouteComponent() {
  const to = '/foundation'

  return (
    <div className="max-w-5xl mx-auto p-6 my-6 space-y-8">
      {/* Encabezado Principal Orientado al Contexto de Fundación */}
      <header className="border-b border-gray-100 pb-6">
        <div className="flex items-center gap-2 mb-2">
          <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-0.5 rounded uppercase tracking-wider">
            Repositorio Semántico Global
          </span>
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight sm:text-4xl">
          Componente de Fundación CIE-11
        </h1>
        <p className="text-sm text-gray-500 mt-2 max-w-3xl leading-relaxed">
          Acceda a la base de datos ontológica completa de la OMS. El Modelo de
          Fundación contiene
          <strong>
            todas las entidades clínicas, conceptos y términos médicos
            existentes
          </strong>
          sin restricciones de categorización estadística, sirviendo como la
          fuente de verdad para cualquier análisis semántico profundo o
          expansión de sinónimos.
        </p>
      </header>

      {/* Bloque Explicativo Rápido (Grid Informativo en Azul Semántico) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs text-slate-600">
        <div className="space-y-1">
          <span className="font-bold text-slate-800 block">
            🧬 Conceptos Puros
          </span>
          <p>
            Contiene términos que pueden no tener un código estadístico
            asignado, pero que representan realidades clínicas válidas.
          </p>
        </div>
        <div className="space-y-1 border-t md:border-t-0 md:border-x border-slate-200 pt-3 md:pt-0 md:px-4">
          <span className="font-bold text-slate-800 block">
            🔍 Red de Sinónimos
          </span>
          <p>
            Ideal para indexación de historias clínicas gracias a su masiva
            cobertura de variantes idiomáticas y descripciones alternativas.
          </p>
        </div>
        <div className="space-y-1 border-t md:border-t-0 pt-3 md:pt-0 md:pl-4">
          <span className="font-bold text-slate-800 block">
            🌐 Ontología Abierta
          </span>
          <p>
            Las relaciones son multidimensionales; un concepto puede enlazarse a
            múltiples jerarquías complejas de manera simultánea.
          </p>
        </div>
      </div>

      {/* Zona de Acción: Buscador */}
      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm space-y-3">
        <div>
          <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">
            Buscar término en el núcleo ontológico
          </label>
          <SearchBar to={to} disableSearchModes />
        </div>
      </div>

      {/* Listado de Resultados */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">
            Resultados en el Modelo de Fundación
          </h3>
          <span className="text-[11px] text-gray-400 font-medium">
            Búsqueda exhaustiva sin filtros tabulares
          </span>
        </div>

        <div className="p-2">
          <PathologyList
            to={to}
            // @ts-ignore
            useQuery={useICDSearchFoundation}
          />
        </div>
      </div>
    </div>
  )
}
