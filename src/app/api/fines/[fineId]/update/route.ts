import { FineC } from '@/lib/classes/Fine'
import { FineBaseSchema } from '@/types/fine'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ fineId: string }> }
) {
  const { fineId } = await params
  const parsed = FineBaseSchema.safeParse(await request.json())

  if (!fineId || !parsed.success) {
    return Response.json({ message: 'Dati multa non validi' }, { status: 400 })
  }

  const name = parsed.data.name.trim()
  const amount = parsed.data.amount

  if (!name) {
    return Response.json({ message: 'Dati multa non validi' }, { status: 400 })
  }

  const finesC = new FineC()
  await finesC.updateFine(fineId, { name, amount })

  return Response.json({ data: 'Multa aggiornata' })
}