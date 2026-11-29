import { PlayerC } from '@/lib/classes/Player'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ playerKey: string }> }
) {
  const { playerKey } = await params

  if (!playerKey) {
    return Response.json({ message: 'Giocatore non valido' }, { status: 400 })
  }

  const playersC = new PlayerC()
  await playersC.deletePlayer(playerKey)

  return Response.json({ data: 'Giocatore eliminato' })
}
