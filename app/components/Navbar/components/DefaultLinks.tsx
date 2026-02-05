import Link from 'next/link'

const DefaultLinks = () => {
  return (
    <nav className="flex items-center gap-1 md:gap-2 flex-nowrap">
        {/* <Link className="btn btn-ghost btn-md rounded-full" href="/league">Leagues</Link> */}
        <Link 
          href="https://mariobaseball.tv/teams/Roster"
          className="whitespace-nowrap font-medium px-3 py-2"
        >
          Player Stats
        </Link>
        <Link 
          href="/league/join"
          className="whitespace-nowrap font-medium px-3 py-2"
        >
          Public Leagues
        </Link>
        {/* <Link className="btn btn-ghost btn-md rounded-full" href="/teams">Teams</Link> */}
    </nav>
  )
}

export default DefaultLinks