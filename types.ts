export interface Player {
  id: number;
  name: string;
  wins: number;
  losses: number;
  draws: number;
  points: number;
}

export type MatchResult = 'pending' | 'p1_win' | 'p2_win' | 'draw';

export interface Match {
  id: number;
  player1: Player;
  player2: Player;
  result: MatchResult;
}

export interface Round {
    matches: Match[];
    byePlayer: Player;
}
