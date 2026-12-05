import { Container } from '@mui/material'
import FinesManager from '@/components/Settings/FinesManager'
import { FineC } from '@/lib/classes/Fine'
import Link from 'next/link'
import { connection } from 'next/server'

export const dynamic = 'force-dynamic'

const ModificaMultePage = async () => {
  await connection()
  const finesCollection = new FineC()
  const fines = await finesCollection.getFines()

  return (
    <Container maxWidth='xl' sx={{ my: 1 }}>
      <Link
        href='/impostazioni'
        className='mb-3 inline-block text-sm text-blue-300 underline underline-offset-2 focus-visible:rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400'
      >
        Indietro
      </Link>
      <h1 className='text-3xl font-semibold'>Gestisci Multe</h1>
      <FinesManager initialFines={fines} />
    </Container>
  )
}

export default ModificaMultePage
