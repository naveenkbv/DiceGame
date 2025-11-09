// 1. Import useState and useEffect
import { useReducer, useRef, useState, useEffect } from "react";
import ReactDice from "react-dice-complete";

import Confetti from "react-confetti";
import { useWindowSize } from 'react-use';

import ResetButton from "./ResetButton";
import ScoreCard from "./ScoreCard";
import "./styles.css";

const initialState = {
  userScore: 0,
  computerScore: 0,
  currentPlayerTurn: 0,
  winner: null
};

const WINNING_SCORE = 8;

function gameReducer(state, action) {
  switch (action.type) {
    case "DICE_ROLLED":
      let { userScore, computerScore, winner } = state;
      console.log("inside reducer", { userScore, computerScore, action });
      if (action.playerIndex === 0) {
        userScore += action.score;
      } else {
        computerScore += action.score;
      }

      if (userScore >= WINNING_SCORE) {
        winner = 0;
      } else if (computerScore >= WINNING_SCORE) {
        winner = 1;
      }

      return {
        ...state,
        userScore,
        computerScore,
        currentPlayerTurn: state.currentPlayerTurn === 0 ? 1 : 0,
        winner
      };
    case "RESET_GAME":
      return {
        ...initialState
      };
    default:
      return state;
  }
}

export default function App() {
  const diceRef = useRef();
  const { width, height } = useWindowSize();
  const [
    { userScore, computerScore, currentPlayerTurn, winner },
    dispatch
  ] = useReducer(gameReducer, initialState);
  const [displayDiceValues, setDisplayDiceValues] = useState([0, 0]);
  const hasWinner = winner !== null;

  // 2. Add a state to track if the component is mounted
  const [isMounted, setIsMounted] = useState(false);

  // 3. When the component mounts, set isMounted to true
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleRollEnd = (number) => {
    // 4. Add this "guard clause"
    if (!isMounted) return;

    dispatch({
      type: "DICE_ROLLED",
      playerIndex: currentPlayerTurn,
      score: number
    });

    const otherPlayerIndex = currentPlayerTurn === 0 ? 1 : 0;
    const values = [];
    values[currentPlayerTurn] = number;
    values[otherPlayerIndex] = "-";
    setDisplayDiceValues(values);
  };

  const handleReset = () => {
    dispatch({
      type: "RESET_GAME"
    });
    setDisplayDiceValues([0, 0]);
  };

  return (
    <div className="App">
      {!hasWinner ? (
        <h1>{currentPlayerTurn === 0 ? "User Turn" : "Computer Turn"}</h1>
      ) : (
        <h1>{winner === 0 ? "User Won 🥳" : "Computer Won 🤖"}</h1>
      )}

      <div className="players">
        {winner === 0 && (
          <Confetti width={350} height={height} confettiSource={{ x: 400 }} />
        )}

        <ScoreCard
          totalValue={userScore}
          currentValue={displayDiceValues[0]}
          active={currentPlayerTurn === 0}
        />

        {winner === 1 && (
          <Confetti width={550} height={height} confettiSource={{ x: 530 }} />
        )}
        <ScoreCard
          totalValue={computerScore}
          currentValue={displayDiceValues[1]}
          active={currentPlayerTurn === 1}
        />
      </div>

      <div className="actions">
        {hasWinner ? (
          <ResetButton onClick={handleReset} />
        ) : (
          <ReactDice
            numDice={1}
            rollDone={handleRollEnd}
            faceColor="#070707ff"
            dotColor="white"
            ref={(dice) => (diceRef.current = dice)}
          />
        )}
      </div>
    </div>
  );
}
