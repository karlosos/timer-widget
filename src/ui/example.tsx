export const Example = ({ text }: { text: string }) => {
  return (
    <div className="p-8 shadow-lg border rounded border-neutral-300 w-72 h-40 flex-col items-center justify-center mx-auto mt-12 text-neutral-700 font-semibold text-center">
      <h1 className="text-xl">This is example component</h1>
      <div className="text-sm">{text}</div>
    </div>
  );
};
