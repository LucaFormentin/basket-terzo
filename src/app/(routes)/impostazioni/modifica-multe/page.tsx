import { Container } from '@mui/material'
import FinesManager from '@/components/Settings/FinesManager'
import { FineC } from '@/lib/classes/Fine'
import { connection } from 'next/server'

export const dynamic = 'force-dynamic'

const ModificaMultePage = async () => {
  await connection()
  const finesCollection = new FineC()
  const fines = await finesCollection.getFines()

  return (
    <Container maxWidth='xl' sx={{ my: 1 }}>
      <h1 className='text-3xl font-semibold'>Gestisci Multe</h1>
      <FinesManager initialFines={fines} />
    </Container>
  )
}

export default ModificaMultePage
