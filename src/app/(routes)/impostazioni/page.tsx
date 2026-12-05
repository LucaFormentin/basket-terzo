import Settings from '@/components/Settings'
import Container from '@mui/material/Container'

export default async function ImpostazioniPage() {
  return (
    <Container maxWidth='xl' sx={{ my: 1 }}>
      <div className='mx-auto w-full max-w-md'>
        <h1 className='mb-4 text-3xl font-semibold'>Impostazioni</h1>
        <Settings />
      </div>
    </Container>
  )
}
