/**
 * Return time in hours, minutes and seconds
 * @param deltaTime Time in miliseconds as in `Date.getTime()`
 */
export const millisecondsToHMS = (deltaTime: number) => {
  return {
    hours: Math.floor(deltaTime / 3600000),
    minutes: Math.floor((deltaTime % 3600000) / 60000),
    seconds: Math.floor((deltaTime % 60000) / 1000),
  };
};
