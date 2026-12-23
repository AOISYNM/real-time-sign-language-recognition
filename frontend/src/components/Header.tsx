export default function Header({ status, live }: { status: string; live: boolean }) {
  return (
    <header className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
      <h1 className="font-['Manrope'] text-2xl font-extrabold tracking-tight">
        Sign Recognition
      </h1>
      <p role="status" className="flex items-center gap-2 text-sm text-slate-600">
        <span className={`size-2 shrink-0 rounded-full ${live ? "bg-emerald-500" : "bg-slate-400"}`} />
        {status}
      </p>
    </header>
  );
}