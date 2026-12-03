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

  const fine = {
    name: parsed.data.name.trim(),
    penitence: parsed.data.penitence.trim(),
  }

  if (!fine.name || !fine.penitence) {
    return Response.json({ message: 'Dati multa non validi' }, { status: 400 })
  }

  const finesC = new FineC()
  await finesC.updateFine(fineId, fine)

  return Response.json({ data: 'Multa aggiornata' })
}
