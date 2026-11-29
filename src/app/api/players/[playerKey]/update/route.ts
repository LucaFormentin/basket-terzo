import { PlayerC } from '@/lib/classes/Player'
import { PlayerBaseInfoSchema } from '@/types/player'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ playerKey: string }> }
) {
  const { playerKey } = await params
  const parsed = PlayerBaseInfoSchema.safeParse(await request.json())

  if (!playerKey || !parsed.success) {
    return Response.json({ message: 'Dati giocatore non validi' }, { status: 400 })
  }

  const player = {
    firstName: parsed.data.firstName.trim(),
    lastName: parsed.data.lastName.trim(),
    number: parsed.data.number,
  }

  if (!player.firstName || !player.lastName) {
    return Response.json({ message: 'Dati giocatore non validi' }, { status: 400 })
  }

  const playersC = new PlayerC()
  await playersC.updatePlayer(playerKey, player)

  return Response.json({ data: 'Giocatore aggiornato' })
}
