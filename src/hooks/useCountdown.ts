import { useEffect, useState } from "react";

// See: https://youtu.be/GA2LdsTmW1k?si=kJc8H5_ed6lHx4ky

export const useCountdown = () => {
  const [isPaused, setIsPaused] = useState(true);
  const [startTime, setStartTime] = useState<Date>();
  const [countdown, setCountdown] = useState({
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  const clock = {
    hours: countdown.hours.toString(),
    minutes: countdown.minutes.toString().padStart(2, "0"),
    seconds: countdown.seconds.toString().padStart(2, "0"),
  };
  const [blink, setBlink] = useState(true);

  const changeTime = (time: { hours?: number; minutes?: number; seconds?: number }) => {
    if (!isPaused) {
      return;
    }

    const { hours = 0, minutes = 0, seconds = 0 } = time;
    setCountdown((state) => {
      return {
        hours: state.hours + hours,
        minutes: state.minutes + minutes,
        seconds: state.seconds + seconds,
      };
    });
  };

  const toggleCountdown = () => {
    const now = new Date();

    // For countdown we do nothing when the initial values are 0
    // See stopwatch for this implementation
    if (countdown.hours === 0 && countdown.minutes === 0 && countdown.seconds === 0) {
      return;
    }

    // Pause timer
    if (!isPaused && startTime) {
      setIsPaused(true);
      return;
    }

    // Start (unpause) timer
    if (isPaused) {
      setIsPaused(false);
      setStartTime(now);
    }
  };

  // This is not needed here
  const resetTimer = () => {
    setIsPaused(true);
    setCountdown({ hours: 0, minutes: 0, seconds: 0 });
  };

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();

      if (isPaused) {
        return;
      }
      if (startTime === undefined) {
        return;
      }

      // TODO: we should store this is state. Then it would be synchronized with other things
      const countdownUntil =
        startTime.getTime() + (countdown.hours * 3600 + countdown.minutes * 60 + countdown.seconds) * 1000;

      const remainingSeconds = Math.ceil((countdownUntil - now.getTime()) / 1000);
      const hours = Math.floor(remainingSeconds / 3600);
      const minutes = Math.floor((remainingSeconds % 3600) / 60);
      const seconds = remainingSeconds % 60;
      setCountdown({ hours, minutes, seconds });

      // if less than 0.5 second then blink on
      // if more than 0.5 second then blink off
      if ((countdownUntil - now.getTime()) % 1000 < 500) {
        setBlink(true);
      } else {
        setBlink(false);
      }
    }, 10);

    return () => clearInterval(interval);
  }, [startTime, isPaused]);

  return { clock, toggleCountdown, resetTimer, changeTime, blink };
};
