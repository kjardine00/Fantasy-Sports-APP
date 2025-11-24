import React from 'react'
import Link from 'next/link'
import ButtonDefault from '../../Default/ButtonDefault'

const DefaultLinks = () => {
  return (
    <nav className="flex items-center gap-2">
        {/* <Link className="btn btn-ghost btn-md rounded-full" href="/league">Leagues</Link> */}
        <ButtonDefault
        variant="ghost"
        href="/players"
        className="flex-1 min-w-24 font-medium"
      >Players</ButtonDefault>
        {/* <Link className="btn btn-ghost btn-md rounded-full" href="/teams">Teams</Link> */}
    </nav>
  )
}

export default DefaultLinks