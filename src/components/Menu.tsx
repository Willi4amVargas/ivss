import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Button } from './ui/button'

interface INavigationRoute {
  label: string
  url: any
}

const navigationRoutes: INavigationRoute[] = [
  {
    label: 'Inicio',
    url: '/',
  },
  {
    label: 'Foundation',
    url: '/foundation',
  },
  {
    label: 'Linearization',
    url: '/linearization',
  },
]

export const Menu = () => {
  const [isOpen, setIsOpen] = useState(false)

  const toggleMenu = () => setIsOpen(!isOpen)

  return (
    <>
      {/* Botón Hamburguesa - Estilo sutil y adaptable */}
      <Button
        onClick={toggleMenu}
        className={`fixed top-4 left-4 z-50 p-2 rounded-md transition-all duration-200 focus:outline-none shadow-sm backdrop-blur-md ${
          isOpen
            ? 'bg-slate-800/50 text-sky-400 border border-slate-700/50 hover:bg-slate-800'
            : 'bg-white/80 dark:bg-slate-900/80 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
        }`}
        aria-label="Toggle Menu"
      >
        {isOpen ? (
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        ) : (
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        )}
      </Button>

      {/* Fondo oscuro (Overlay) */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-950/20 backdrop-blur-xs z-30 transition-opacity"
          onClick={toggleMenu}
        />
      )}

      {/* Contenedor del Menú Vertical (Sidebar Semi-Transparente) */}
      <nav
        className={`fixed top-0 left-0 h-full w-64 bg-slate-900/85 backdrop-blur-md text-slate-100 shadow-2xl z-40 p-6 pt-20 border-r border-slate-800/50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-8 border-b border-slate-800 pb-4">
          <h2 className="text-xl font-bold tracking-wide bg-linear-to-r from-sky-400 to-indigo-400 bg-clip-text text-transparent">
            ICD-API Explorer
          </h2>
          <p className="text-xs text-slate-400 mt-1">OMS Navegación</p>
        </div>

        <ul className="flex flex-col gap-2 font-medium">
          {navigationRoutes.map((route) => (
            <li key={route.url}>
              <Link
                to={route.url}
                onClick={() => setIsOpen(false)}
                className="block py-2.5 px-4 rounded-lg transition-all duration-200 hover:bg-slate-800/60 hover:text-sky-400 [&.active]:bg-sky-500/20 [&.active]:text-sky-400 [&.active]:border-l-2 [&.active]:border-sky-400 [&.active]:pl-3.5"
              >
                {route.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}
