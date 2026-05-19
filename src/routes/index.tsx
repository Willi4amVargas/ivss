import { createFileRoute, Link } from '@tanstack/react-router'

interface ISearchParams {
  q?: string
}

export const Route = createFileRoute('/')({
  component: Index,
  validateSearch: (search): ISearchParams => {
    return {
      q: (search.q as string) || '',
    }
  },
})

function Index() {
  return (
    <div className="max-w-5xl mx-auto p-6 my-6 space-y-12">
      {/* Sección Hero / Explicación de la Plataforma */}
      <section className="text-center max-w-3xl mx-auto space-y-4 py-4">
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight sm:text-5xl">
          Explorador Clínico de <span className="text-blue-600">CIE-11</span>
        </h1>
        <p className="text-lg text-gray-600 leading-relaxed">
          Una herramienta avanzada de consulta diseñada para la Clasificación
          Internacional de Enfermedades de la OMS. Acceda a definiciones
          precisas, criterios diagnósticos y la estructura jerárquica de la
          terminología clínica global.
        </p>
      </section>

      {/* Tarjetas de Navegación del Ecosistema */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Tarjeta 1: Modelo de Fundación */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center text-xl font-bold mb-4 border border-blue-100">
              🧬
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Modelo de Fundación
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed mb-4">
              Explore el repositorio central que contiene todas las entidades
              clínicas de la OMS. Incluye conceptos detallados, sinónimos
              extensos y definiciones base antes de cualquier categorización o
              linealización formal.
            </p>
          </div>
          <Link
            to="/foundation"
            className="inline-flex items-center justify-center w-full px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg transition-colors shadow-sm mt-4"
          >
            Explorar Fundación →
          </Link>
        </div>

        {/* Tarjeta 2: Linealizaciones CIE */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-lg flex items-center justify-center text-xl font-bold mb-4 border border-amber-100">
              📊
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Linealización Oficial
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed mb-4">
              Consulte las estructuras tabulares optimizadas para propósitos
              estadísticos, de mortalidad y morbilidad. Acceda a los códigos
              alfanuméricos estandarizados listos para su uso en historias
              clínicas.
            </p>
          </div>
          <Link
            to="/linearization"
            className="inline-flex items-center justify-center w-full px-4 py-2.5 bg-gray-900 hover:bg-gray-800 text-white font-medium text-sm rounded-lg transition-colors shadow-sm mt-4"
          >
            Ver Linealizaciones →
          </Link>
        </div>
      </div>

      {/* Nota de Información Técnica / Footer Interno */}
      <footer className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-xs text-slate-500 leading-relaxed flex items-start gap-3">
        <span className="mt-0.5">💡</span>
        <div>
          <span className="font-semibold text-slate-700 block mb-0.5">
            Nota de sincronización:
          </span>
          Esta interfaz consume directamente los servicios de la ICD-API de la
          Organización Mundial de la Salud (OMS). Los términos resaltados y las
          relaciones estructurales reflejan la última versión del core semántico
          oficial.
        </div>
      </footer>
    </div>
  )
}
