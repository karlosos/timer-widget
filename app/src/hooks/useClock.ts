import { useEffect, useState } from "react";

export const useClockValues = () => {
  const [clock, setClock] = useState({
    hours: new Date().getHours().toString().padStart(2, "!"),
    minutes: new Date().getMinutes().toString().padStart(2, "0"),
    seconds: new Date().getSeconds().toString().padStart(2, "0"),
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const date = new Date();
      setClock({
        hours: date.getHours().toString().padStart(2, "!"),
        minutes: date.getMinutes().toString().padStart(2, "0"),
        seconds: date.getSeconds().toString().padStart(2, "0"),
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return { clock };
};
