import { useStore } from '../store/useStore';
import { Check } from 'lucide-react';

export default function Toast() {
  const { toast } = useStore();
  if (!toast) return null;

  return (
    <div
      role="status"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[80] fade"
      key={toast.id}
    >
      <div className="flex items-center gap-2.5 pl-3.5 pr-4 py-2.5 rounded-full bg-ink dark:bg-paper text-paper dark:text-ink text-[13.5px] font-semibold lift-hi">
        <span className="w-5 h-5 rounded-full bg-olive-500 grid place-items-center shrink-0">
          <Check size={11} className="text-white" aria-hidden="true" />
        </span>
        {toast.message}
      </div>
    </div>
  );
}
