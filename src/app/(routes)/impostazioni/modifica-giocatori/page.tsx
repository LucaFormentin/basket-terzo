import PlayersManager from '@/components/Settings/PlayersManager'
import { PlayerC } from '@/lib/classes/Player'
import { Container } from '@mui/material'
import { connection } from 'next/server'

export const dynamic = 'force-dynamic'

const ModificaGiocatoriPage = async () => {
  await connection()
  const playersCollection = new PlayerC()
  const playersEntries = await playersCollection.getPlayer()

  if (!playersEntries || playersEntries.length === 0)
    return <p>Crea nuovo giocatore</p>

  return (
    <Container maxWidth='xl' sx={{ my: 1 }}>
      <h1 className='text-3xl font-semibold'>Gestisci Giocatori</h1>
      <PlayersManager initialPlayers={playersEntries} />
    </Container>
  )
}

export default ModificaGiocatoriPage
