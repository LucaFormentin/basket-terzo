export default function Loading() {
  return (
    <div className='mx-auto flex w-full max-w-md flex-col gap-4'>
      <div className='h-9 w-40 animate-pulse rounded-2xl bg-blue-900/40' aria-hidden />
      {Array.from({ length: 2 }, (_, index) => (
        <div
          key={index}
          className='flex h-20 animate-pulse items-center gap-4 rounded-2xl border-2 border-blue-800/40 bg-zinc-950/60 p-4'
          aria-hidden
        >
          <div className='h-14 w-14 shrink-0 rounded-2xl bg-blue-800/40' />
          <div className='h-5 flex-1 rounded-full bg-blue-900/50' />
          <div className='h-12 w-12 shrink-0 rounded-2xl bg-blue-500/30' />
        </div>
      ))}
      <span className='sr-only'>Caricamento impostazioni</span>
    </div>
  )
}