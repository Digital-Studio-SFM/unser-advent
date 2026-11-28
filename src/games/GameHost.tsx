import type { GameId } from '../data/doors'
import type { PersonId } from '../data/people'
import { BreakoutGame } from './BreakoutGame'
import { Connect4Game } from './Connect4Game'
import { FlappyGame } from './FlappyGame'
import { InvadersGame } from './InvadersGame'
import { MemoryGame } from './MemoryGame'
import { MinesGame } from './MinesGame'
import { PacmanGame } from './PacmanGame'
import { PuzzleGame } from './PuzzleGame'
import { QuizGame } from './QuizGame'
import { ReactionGame } from './ReactionGame'
import { RunnerGame } from './RunnerGame'
import { SnakeGame } from './SnakeGame'
import { SnowballGame } from './SnowballGame'
import { StackGame } from './StackGame'
import { TilesGame } from './TilesGame'
import { WordsGame } from './WordsGame'

interface GameHostProps {
  gameId: GameId
  person: PersonId
}

export function GameHost({ gameId, person }: GameHostProps) {
  switch (gameId) {
    case 'memory':
      return <MemoryGame person={person} />
    case 'snake':
      return <SnakeGame person={person} />
    case 'quiz':
      return <QuizGame person={person} />
    case 'pacman':
      return <PacmanGame />
    case 'snowball':
      return <SnowballGame />
    case 'invaders':
      return <InvadersGame />
    case 'flappy':
      return <FlappyGame />
    case 'puzzle':
      return <PuzzleGame />
    case 'breakout':
      return <BreakoutGame />
    case 'reaction':
      return <ReactionGame />
    case 'connect4':
      return <Connect4Game />
    case 'runner':
      return <RunnerGame />
    case 'words':
      return <WordsGame person={person} />
    case 'mines':
      return <MinesGame person={person} />
    case 'tiles':
      return <TilesGame />
    case 'stack':
      return <StackGame />
    default:
      return <p className="game-hint">Spiel wird geladen…</p>
  }
}
