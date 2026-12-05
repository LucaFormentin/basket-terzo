import { PlayerC } from '@/lib/classes/Player'
import { PlayerBaseInfoSchema } from '@/types/player'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ playerKey: string }> }
) {
  const { playerKey } = await params
  const parsed = PlayerBaseInfoSchema.safeParse(await request.json())

  if (!playerKey) {
    return Response.json({ message: 'Dati giocatore non validi' }, { status: 400 })
  }

  if (!parsed.success) {
    return Response.json({ message: 'Dati giocatore non validi' }, { status: 400 })
  }

  const playersC = new PlayerC()
  const updated = await playersC.updatePlayer(playerKey, parsed.data)

  if (!updated) {
    return Response.json({ message: 'Giocatore non trovato' }, { status: 404 })
  }

  return Response.json({ data: 'Giocatore aggiornato' })
}
