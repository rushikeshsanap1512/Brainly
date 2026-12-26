export function Logo({ size = "md" }: { size?: "sm" | "md" }) {
  const box = size === "sm" ? "h-7 w-7" : "h-8 w-8";
  const text = size === "sm" ? "text-base" : "text-lg";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${box} rounded-lg bg-zinc-900 flex items-center justify-center shrink-0 shadow-sm`}
      >
        <svg viewBox="0 0 32 32" fill="none" className="h-5 w-5">
          <path
            d="M10 10.5C10 9.67157 10.6716 9 11.5 9H16.5C18.9853 9 21 11.0147 21 13.5C21 14.66 20.56 15.72 19.83 16.52C21.13 17.27 22 18.67 22 20.25C22 22.8734 19.8734 25 17.25 25H11.5C10.6716 25 10 24.3284 10 23.5V10.5Z"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M14 13.5H16.25"
            stroke="#818CF8"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M14 20.25H17.25"
            stroke="#818CF8"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <span className={`${text} font-semibold tracking-tight text-zinc-900`}>
        Brainly
      </span>
    </div>
  );
}
