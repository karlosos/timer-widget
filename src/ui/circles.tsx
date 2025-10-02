export const Circles = ({ finished }: { finished: number }) => {
  const allCircles = 5;
  const emptyCircles = Math.max(allCircles - finished, 0);

  return (
    <div className="absolute top-63 w-[521px] flex justify-center z-10 font-mono text-2xl text-center">
      {[...new Array(finished)].map(() => "●")}
      {[...new Array(emptyCircles)].map(() => "◌")}
    </div>
  );
};
