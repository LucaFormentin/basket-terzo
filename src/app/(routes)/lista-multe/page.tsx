import Container from '@mui/material/Container'
import { connection } from 'next/server'
import { getPlayersInfo } from './actions'
import PlayersList from '@/components/PlayersListManager/PlayersList'

export const dynamic = 'force-dynamic'

export default async function ListMultePage() {
  await connection()
  const playersData = await getPlayersInfo()
  
  return (
    <Container maxWidth='xl' sx={{ my: 1 }}>
      <div className='mx-auto w-full max-w-md'>
        <h1 className='mb-4 text-3xl font-semibold'>Multe</h1>
        <PlayersList initialPlayers={playersData ?? []} />
      </div>
    </Container>
  )
}
