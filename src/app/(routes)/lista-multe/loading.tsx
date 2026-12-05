export default function Loading() {
  return (
    <div className='mx-auto mb-24 flex w-full max-w-md flex-col gap-3'>
      {Array.from({ length: 3 }, (_, index) => (
        <div
          key={index}
          className='flex h-[4.5rem] animate-pulse items-center gap-2 rounded-2xl border-2 border-blue-800/40 bg-zinc-950/60 p-3'
          aria-hidden
        >
          <div className='h-8 w-8 shrink-0 rounded-2xl bg-blue-900/50' />
          <div className='h-12 w-12 shrink-0 rounded-full bg-blue-900/40' />
          <div className='flex min-w-0 flex-1 flex-col gap-2'>
            <div className='h-4 w-2/3 rounded-full bg-blue-900/50' />
            <div className='h-3 w-1/2 rounded-full bg-blue-900/30' />
          </div>
        </div>
      ))}
      <span className='sr-only'>Caricamento elenco multe</span>
    </div>
  )
}