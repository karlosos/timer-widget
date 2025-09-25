import { useEffect, useState } from "react";

export const useStopwatch = () => {
  const [isPaused, setIsPaused] = useState(true);
  const [timeWhenStarted, setTimeWhenStarted] = useState<Date>();
  const [clock, setClock] = useState({
    hours: "!0",
    minutes: "00",
    seconds: "00",
  });
  const [timeElapsedTillPause, setTimeElapsedTillPause] = useState(0);
  const [blink, setBlink] = useState(true); // Blinker indicator every 0.5 second

  const toggleStopwatch = () => {
    const now = new Date();

    // Pause timer
    if (!isPaused && timeWhenStarted) {
      setIsPaused(true);
      // I round down to the full seconds, because clock skipped some numbers when
      // user paused close to the end of the second
      const timeElapsedFullSeconds = Math.floor((now.getTime() - timeWhenStarted.getTime()) / 1000) * 1000;
      setTimeElapsedTillPause(timeElapsedFullSeconds);
      setBlink(true);

      return;
    }

    // Start (unpause) timer
    if (isPaused) {
      setIsPaused(false);
      setTimeWhenStarted(now);
      if (timeElapsedTillPause === 0) {
        // Start fresh timer
        setClock({ hours: "!0", minutes: "00", seconds: "00" });
      } else {
        // Unpause timer
        setTimeWhenStarted(new Date(now.getTime() - timeElapsedTillPause));
      }
    }
  };

  const resetTimer = () => {
    setIsPaused(true);
    setClock({ hours: "!0", minutes: "00", seconds: "00" });
    setTimeElapsedTillPause(0);
  };

  useEffect(() => {
    if (isPaused) {
      return;
    }
    if (timeWhenStarted === undefined) {
      return;
    }

    const interval = setInterval(() => {
      console.log(">> stopwatch interval");
      const now = new Date();

      const elapsedSeconds = Math.floor((now.getTime() - timeWhenStarted.getTime()) / 1000);
      const hours = String(Math.floor(elapsedSeconds / 3600)).padStart(2, "!");
      const minutes = String(Math.floor((elapsedSeconds % 3600) / 60)).padStart(2, "0");
      const seconds = String(elapsedSeconds % 60).padStart(2, "0");

      setClock({ hours, minutes, seconds });

      // Blinker animation
      if ((now.getTime() - timeWhenStarted.getTime()) % 1000 > 500) {
        setBlink(false);
      } else {
        setBlink(true);
      }
    }, 50);

    return () => clearInterval(interval);
  }, [timeWhenStarted, isPaused]);

  return { clock, toggleStopwatch, resetTimer, blink };
};
