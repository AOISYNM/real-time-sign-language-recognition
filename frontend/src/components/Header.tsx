import AboutDialog from "./AboutDialog";
import HowToUse from "./HowToUse";

export default function Header({ status, live, ready }: { status: string; live: boolean; ready: boolean }) {
  return (
    <header className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 sm:grid-cols-[1fr_auto_auto]">
      <h1 className="flex items-center gap-2 font-['Bricolage_Grotesque'] text-lg font-bold leading-tight tracking-tight sm:text-2xl lg:text-3xl">
        <img src="/favicon.svg" alt="" className="size-8 shrink-0 lg:size-10" />
        Sign Language Recognition
      </h1>
      <p role="status" className="order-last col-span-2 flex items-center gap-2 text-sm text-slate-600 sm:order-none sm:col-span-1">
        <span className={`size-2 shrink-0 rounded-full ${live ? "bg-emerald-500" : "bg-slate-400"}`} />
        {status}
      </p>
      <div className="flex gap-2">
        <HowToUse ready={ready} />
        <AboutDialog />
      </div>
    </header>
  );
}