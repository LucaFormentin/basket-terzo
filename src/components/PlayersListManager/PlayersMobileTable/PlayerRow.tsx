import { type PlayerInfo } from '@/types/player'
import { useState } from 'react'
import PlayerInfoRow from './PlayerInfoRow'
import PlayerHistoryRow from './PlayerHistoryRow'

type Props = {
  playerInfo: PlayerInfo
}

const PlayerRow = (props: Props) => {
  const [openHistory, setOpenHistory] = useState(false)

  return (
    <div className='player-row'>
      <PlayerInfoRow
        info={props.playerInfo}
        openHistory={openHistory}
        toggleHistoryRow={() => setOpenHistory(!openHistory)}
      />
      <PlayerHistoryRow
        openHistory={openHistory}
        playerFirebaseKey={props.playerInfo.firebaseKey || ''}
      />
    </div>
  )
}

export default PlayerRow