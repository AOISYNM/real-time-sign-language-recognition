import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  trigger: ReactNode;
  triggerLabel?: string;
  title: string;
  // Opens the dialog by itself when this turns true.
  autoOpen?: boolean;
  children: ReactNode;
};

export default function Modal({ trigger, triggerLabel, title, autoOpen, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (autoOpen && !dialog.current?.open) dialog.current?.showModal();
  }, [autoOpen]);

  return (
    <>
      <button
        type="button"
        aria-label={triggerLabel}
        title={triggerLabel}
        onClick={() => dialog.current?.showModal()}
        className="min-h-10 min-w-10 shrink-0 rounded-xl bg-white px-3 text-sm font-semibold text-blue-700 ring-1 ring-blue-200 hover:bg-blue-50"
      >
        {trigger}
      </button>

      <dialog
        ref={dialog}
        aria-label={title}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="m-auto max-h-[85dvh] w-[min(36rem,92vw)] rounded-3xl bg-white p-0 text-slate-900 backdrop:bg-slate-900/60"
      >
        <div className="flex flex-col gap-5 p-6 lg:p-8">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-['Bricolage_Grotesque'] text-2xl font-bold">{title}</h2>
            <button type="button" onClick={() => dialog.current?.close()} className="min-h-10 rounded-xl px-3 text-sm font-semibold ring-1 ring-slate-200 hover:bg-slate-100">
              Close
            </button>
          </div>
          {children}
        </div>
      </dialog>
    </>
  );
}