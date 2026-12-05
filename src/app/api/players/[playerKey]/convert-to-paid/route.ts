import { PlayerFinesC } from "@/lib/classes/Player"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ playerKey: string }> }
) {
  const { playerKey: playerFirebaseKey } = await params
  const { searchParams } = new URL(request.url)
  const fineObjId = searchParams.get('fineObjId') as string

  // update player's fines list
  const playersC = new PlayerFinesC(playerFirebaseKey)
  const paidFine = await playersC.convertToPaid(fineObjId)

  if (!paidFine) {
    return Response.json({ message: 'Multa non trovata' }, { status: 404 })
  }

  return Response.json({ data: 'Multa pagata' })
}
