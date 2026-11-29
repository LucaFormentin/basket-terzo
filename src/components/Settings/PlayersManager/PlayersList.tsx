import { uniquePlayerKey } from '@/lib/players/list-key'
import { FirebasePlayer } from '@/types/player'
import AddNewPlayer from './AddNewPlayer'
import PlayerListItem from './PlayerListItem'

type Props = {
  list: FirebasePlayer[]
  onPlayersChanged: () => void
}

const PlayersList = ({ list, onPlayersChanged }: Props) => {
  const sortedPlayersByNumber = [...list].sort((a, b) => a.number - b.number)

  return (
    <div className='mt-5 flex flex-col gap-3'>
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
