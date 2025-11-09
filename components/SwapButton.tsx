type SwapButtonProps = {
  onClick?: () => void;
};

export default function SwapButton({ onClick }: SwapButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-2xl border border-neutral-200 px-4 py-2 text-sm font-semibold text-neutral-800 transition-colors hover:border-neutral-300 hover:bg-neutral-50"
    >
      Swap
    </button>
  );
}
