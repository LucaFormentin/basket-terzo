import CashFlowController from '@/components/Settings/CashFlowController'
import { Container } from '@mui/material'
import Link from 'next/link'

const ControllaCassaPage = async () => {
  return (
    <Container maxWidth='xl' sx={{ my: 1 }}>
      <Link
        href='/impostazioni'
        className='mb-3 inline-block text-sm text-blue-300 underline underline-offset-2 focus-visible:rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400'
      >
        Indietro
      </Link>
      <h1 className='text-3xl font-semibold'>La Cassa</h1>
      <CashFlowController />
    </Container>
  )
}

export default ControllaCassaPage
