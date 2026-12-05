import { FineC } from '@/lib/classes/Fine'
import { PlayerFinesC } from '@/lib/classes/Player'
import { generateRandomStr } from '@/lib/utils/helpers'
import type { PlayerFine } from '@/types/fine'
import { formatCalendarDateInRome } from '@/lib/fines/rome-calendar-date'

const createNewFine = async (fineId: string): Promise<PlayerFine> => {
  const finesC = new FineC()
  const finesData = await finesC.getFines()

  const fine = finesData.find((fine) => fine.fineId === fineId)

  if (!fine) throw new Error('Multa non trovata')

  const { key, ...fineData } = fine
  const date = formatCalendarDateInRome(new Date())

  let newFine: PlayerFine = {
    ...fineData,
    date,
    paid: false,
    _id: generateRandomStr(16),
  }

  return newFine
}

/**
 * Handles the GET request for adding a fine to a player.
 *
 * @param request - The request object.
 * @param params - The parameters object containing the player name.
 * @param params.player - The name of the player.
 * @returns A JSON response indicating that a new fine has been added.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ playerKey: string }> }
) {
  const { playerKey: playerFirebaseKey } = await params
  const { searchParams } = new URL(request.url)
  const fineId = searchParams.get('fineId') as string

  const newFineToInsert = await createNewFine(fineId)

  // update player's fines list
  const playerFinesC = new PlayerFinesC(playerFirebaseKey)
  await playerFinesC.addFine(newFineToInsert)

  return Response.json({ data: 'Nuova multa aggiunta!' })
}
