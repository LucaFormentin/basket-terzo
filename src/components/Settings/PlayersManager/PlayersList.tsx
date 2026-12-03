import { uniquePlayerKey } from '@/lib/players/list-key'
import { FirebasePlayer } from '@/types/player'
import '@/components/PlayersListManager/PlayersMobileTable/mobileTable.css'
import AddNewPlayer from './AddNewPlayer'
import PlayerListItem from './PlayerListItem'
import './players-manager.css'

type Props = {
  list: FirebasePlayer[]
  onPlayersChanged: () => void
}

const PlayersList = ({ list, onPlayersChanged }: Props) => {
  const sortedPlayersByNumber = [...list].sort((a, b) => a.number - b.number)

  return (
    <div className='players-manager'>
      <AddNewPlayer onPlayerCreated={onPlayersChanged} />
      {sortedPlayersByNumber.map((player, index) => (
        <PlayerListItem
          key={uniquePlayerKey(player, index)}
          player={player}
          onChanged={onPlayersChanged}
        />
      ))}
    </div>
  )
}

export default PlayersList
