import { FineC } from '@/lib/classes/Fine'
import { generateRandomStr } from '@/lib/utils/helpers'
import { FineBaseSchema } from '@/types/fine'

export async function POST(req: Request) {
  const parsed = FineBaseSchema.safeParse(await req.json())

  if (!parsed.success) {
    return Response.json({ message: 'Dati multa non validi' }, { status: 400 })
  }

  const name = parsed.data.name.trim()
  const amount = parsed.data.amount

  if (!name) {
    return Response.json({ message: 'Dati multa non validi' }, { status: 400 })
  }

  const finesC = new FineC()
  await finesC.addFine({
    fineId: generateRandomStr(16),
    name,
    amount,
  })

  return Response.json({ data: 'Nuova multa creata!' })
}