import { FirebaseFine } from '@/types/fine'
import '@/components/PlayersListManager/PlayersMobileTable/mobileTable.css'
import '@/components/Settings/PlayersManager/players-manager.css'
import AddNewFine from './AddNewFine'
import FineListItem from './FineListItem'

type Props = {
  fines: FirebaseFine[]
  onChanged: () => void
}

const fineAmount = (penitence: string) => Number.parseInt(penitence.split('€')[0], 10) || 0

const FinesList = ({ fines, onChanged }: Props) => {
  const sortedFines = [...fines].sort((a, b) => fineAmount(b.penitence) - fineAmount(a.penitence))

  return (
    <div className='players-manager'>
      <AddNewFine onFineCreated={onChanged} />
      {sortedFines.map((fine) => (
        <FineListItem key={fine.fineId} fine={fine} onChanged={onChanged} />
      ))}
    </div>
  )
}

export default FinesList
