import { Timer } from "./ui/timer";
import { useStopwatch } from "./hooks/useStopwatch";
import { useClockValues } from "./hooks/useClock";

export function App() {
  const { clock, toggleStopwatch, resetTimer} = useStopwatch();
  // const { clock } = useClockValues();

  return (
    <div className="scale-50">
      <Timer
        hours={clock.hours}
        minutes={clock.minutes}
        seconds={clock.seconds}
        onStartClicked={toggleStopwatch}
        onResetClicked={resetTimer}
        on5mClicked={() => undefined}
      />
    </div>
  );
}
