import './mobileTable.css'
import { uniquePlayerKey } from '@/lib/players/list-key'
import { type PlayerInfo } from '@/types/player'
import PlayerRow from './PlayerRow'

type Props = {
  playersData: PlayerInfo[]
}

const PlayersMobileTable = ({ playersData }: Props) => {
  const playersRows = [...playersData]
    .sort((a, b) => a.number - b.number)
    .map((player, index) => (
      <PlayerRow
        key={uniquePlayerKey(
          { key: player.firebaseKey, _id: player.firebaseKey ?? 'player' },
          index
        )}
        playerInfo={player}
      />
    ))

  return <div className='players-list'>{playersRows}</div>
}

export default PlayersMobileTable
