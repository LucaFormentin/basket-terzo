import PlayersManager from '@/components/Settings/PlayersManager'
import { PlayerC } from '@/lib/classes/Player'
import { Container } from '@mui/material'
import Link from 'next/link'
import { connection } from 'next/server'

export const dynamic = 'force-dynamic'

const ModificaGiocatoriPage = async () => {
  await connection()
  const playersCollection = new PlayerC()
  const playersEntries = await playersCollection.getPlayer()

  return (
    <Container maxWidth='xl' sx={{ my: 1 }}>
      <Link
        href='/impostazioni'
        className='mb-3 inline-block text-sm text-blue-300 underline underline-offset-2 focus-visible:rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400'
      >
        Indietro
      </Link>
      <h1 className='text-3xl font-semibold'>Gestisci Giocatori</h1>
      <PlayersManager initialPlayers={playersEntries ?? []} />
    </Container>
  )
}

export default ModificaGiocatoriPage
