import React,{ useState } from "react";

const ladders = {
  4: 14,
  9: 31,
  20: 38,
  28: 84,
  40: 59,
  63: 81,
  71: 91,
};

const snakes = {
  17: 7,
  54: 34,
  62: 19,
  64: 60,
  87: 24,
  93: 73,
  95: 75,
  99: 78,
};

const boardNumbers = Array.from({ length: 10 }, (_, rowFromTop) => {
  const rowFromBottom = 9 - rowFromTop;
  const start = rowFromBottom * 10 + 1;
  const numbers = Array.from({ length: 10 }, (_, index) => start + index);
  return rowFromBottom % 2 === 0 ? numbers : numbers.reverse();
}).flat();

function App() {
  const [positions, setPositions] = useState([1, 1]);
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [diceValue, setDiceValue] = useState(null);
  const [winner, setWinner] = useState(null);

  function rollDice() {
    if (winner !== null) return;

    const roll = Math.floor(Math.random() * 6) + 1;
    const nextPosition = positions[currentPlayer] + roll;
    setDiceValue(roll);

    if (nextPosition > 100) {
      setCurrentPlayer((currentPlayer + 1) % 2);
      return;
    }

    const landedPosition = ladders[nextPosition] ?? snakes[nextPosition] ?? nextPosition;
    setPositions((previous) =>
      previous.map((position, index) => (index === currentPlayer ? landedPosition : position)),
    );

    if (landedPosition === 100) {
      setWinner(currentPlayer);
      return;
    }

    setCurrentPlayer((currentPlayer + 1) % 2);
  }

  function resetGame() {
    setPositions([1, 1]);
    setCurrentPlayer(0);
    setDiceValue(null);
    setWinner(null);
  }

  return (
    <main className="game">
      <header className="game-header">
        <h1>Snake &amp; Ladders</h1>
      </header>

      <section className="game-layout" aria-label="Snakes and Ladders game">
        <div className="game-status">
          <div className="turn-display">
            {winner === null ? (
              <>
                <span className="status-label">Turn</span>
                <span className={`turn-badge badge-${currentPlayer + 1}`}>P{currentPlayer + 1}</span>
              </>
            ) : (
              <span className={`winner-message player-${winner + 1}`} aria-live="polite">
                P{winner + 1} wins! P{(winner + 1) % 2 + 1} loses.
              </span>
            )}
          </div>
          <div className="player-legend" aria-label="Players">
            {[0, 1].map((player) => (
              <span key={player}><i className={`legend-dot dot-${player + 1}`} />P{player + 1}</span>
            ))}
          </div>
        </div>

        <div className="board" aria-label="Game board, squares 1 to 100">
          {boardNumbers.map((number) => {
            const playerTokens = positions
              .map((position, player) => (position === number ? player : -1))
              .filter((player) => player !== -1);
            const ladderDestination = ladders[number];
            const snakeDestination = snakes[number];

            return (
              <div
                className={`square${number === 100 ? " square-finish" : ""}`}
                key={number}
                aria-label={`Square ${number}${
                  ladderDestination ? `, ladder to ${ladderDestination}` : ""
                }${snakeDestination ? `, snake to ${snakeDestination}` : ""}`}
              >
                <span className="square-number">{number}</span>
                {ladderDestination && <span className="square-link ladder">↑{ladderDestination}</span>}
                {snakeDestination && <span className="square-link snake">↓{snakeDestination}</span>}
                {playerTokens.length > 0 && (
                  <span className="tokens" aria-label={playerTokens.map((p) => `P${p + 1}`).join(", ")}>
                    {playerTokens.map((player) => (
                      <span className={`token token-${player + 1}`} key={player}>
                        P{player + 1}
                      </span>
                    ))}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <div className="controls">
          <div className="button-group">
            <button className="roll-button" onClick={rollDice} disabled={winner !== null}>
              <span aria-hidden="true">🎲</span>
              {winner === null ? "Roll Dice" : "Roll Dice (0)"}
            </button>
            <button className="reset-button" onClick={resetGame}>Reset</button>
          </div>
          <div className="roll-value" aria-live="polite">
            {diceValue === null ? "" : `Dice: ${diceValue}`}
          </div>
          <p className="rules">
            Exact 100 is required to win. Land on a ladder to climb up, a snake to slide down.
          </p>
        </div>
      </section>
    </main>
  );
}

export default App;
