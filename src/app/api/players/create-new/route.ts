import { PlayerC } from '@/lib/classes/Player'
import { PlayerBaseInfoSchema } from '@/types/player'

export async function POST(req: Request) {
  const parsed = PlayerBaseInfoSchema.safeParse(await req.json())

  if (!parsed.success) {
    return Response.json({ message: 'Dati giocatore non validi' }, { status: 400 })
  }

  const playersC = new PlayerC()
  await playersC.createPlayer(parsed.data)

  return Response.json({ data: 'Nuovo giocatore aggiunto!' })
}
