import { Timer } from "./ui/timer";
// import { useStopwatch } from "./hooks/useStopwatch";
// import { useClockValues } from "./hooks/useClock";
import { useCountdown } from "./hooks/useCountdown";

export function App() {
  // const { clock, toggleStopwatch, resetTimer} = useStopwatch();
  // const { clock } = useClockValues();
  const { clock, toggleCountdown: toggleStopwatch, resetTimer, changeTime, blink } = useCountdown();

  return (
    <div className="scale-100 relative">
      <Timer
        hours={clock.hours}
        minutes={clock.minutes}
        seconds={clock.seconds}
        onStartClicked={toggleStopwatch}
        onResetClicked={resetTimer}
        on5mClicked={() => changeTime({ minutes: 5 })}
      />
      <div className="absolute top-39 left-101 text-xs">
        {blink ? "▼" : " "}
      </div>
    </div>
  );
}
