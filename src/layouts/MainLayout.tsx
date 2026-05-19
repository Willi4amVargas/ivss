import { Menu } from '#/components/Menu'
import React from 'react'

export const MainLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <>
      <div className="grid grid-cols-7 h-full">
        <Menu />
        <div className="col-span-7 mx-auto">{children}</div>
      </div>
    </>
  )
}
