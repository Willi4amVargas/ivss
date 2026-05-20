import { searchModes } from '#/const/searchModes'
import { Link, useSearch } from '@tanstack/react-router'
import { useState } from 'react'

export const SearchBar = ({
  to,
  disableSearchModes,
}: {
  to: string
  disableSearchModes?: boolean
}) => {
  const { q, searchMode: searchModeParam } = useSearch({
    strict: false,
  })
  const [searchInput, setSearchInput] = useState(q)
  const [searchMode, setSearchMode] = useState(
    searchModes.find((v) => v.mode === searchModeParam),
  )

  // Manejador para el envío del formulario mediante Enter o Click
  const handleSearchSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
  }
  return (
    <>
      {/* Barra de Búsqueda */}
      <form
        onSubmit={handleSearchSubmit}
        className="mb-8 bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-3"
      >
        <div className="relative flex-1">
          <div className="flex">
            <input
              className="w-full pl-4 pr-4 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              type="text"
              placeholder={searchMode?.placeholder}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            {!disableSearchModes && (
              <div className="flex flex-col">
                <label
                  htmlFor="searchModes"
                  className="text-xs text-start text-gray-500 ml-3"
                >
                  Modo de busqueda
                </label>
                <select
                  id="searchModes"
                  className="flex mx-4"
                  // @ts-ignore
                  onChange={(v) => setSearchMode(searchModes[+v.target.value])}
                >
                  {searchModes.map((v, index) => (
                    <option
                      key={v.mode}
                      value={index}
                      selected={v.mode === searchMode?.mode}
                    >
                      {v.title}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Usamos el Link de TanStack Router para actualizar el search param en la URL */}
        <Link
          to={to}
          search={{ q: searchInput, searchMode: searchMode?.mode }}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <button type="submit">
            Buscar
          </button>
        </Link>
      </form>
    </>
  )
}
