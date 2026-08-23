import { useEffect, useState } from 'react';
import { Download, Check } from 'lucide-react';

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

/**
 * Only appears when the browser confirms Saveur is installable. No fake
 * install CTA on unsupported browsers and no nagging banner.
 */
export default function InstallAppButton() {
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const capture = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallPromptEvent);
    };
    const complete = () => {
      setPrompt(null);
      setInstalled(true);
    };

    window.addEventListener('beforeinstallprompt', capture);
    window.addEventListener('appinstalled', complete);
    return () => {
      window.removeEventListener('beforeinstallprompt', capture);
      window.removeEventListener('appinstalled', complete);
    };
  }, []);

  if (!prompt && !installed) return null;

  if (installed) {
    return (
      <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-olive-600 dark:text-olive-400">
        <Check size={14} aria-hidden="true" />
        Installed
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={async () => {
        const event = prompt;
        if (!event) return;
        await event.prompt();
        const choice = await event.userChoice;
        if (choice.outcome === 'accepted') setPrompt(null);
      }}
      className="inline-flex items-center gap-1.5 text-[14px] text-ink-2 dark:text-paper-3 hover:text-clay-600 dark:hover:text-clay-400 transition-colors"
    >
      <Download size={14} aria-hidden="true" />
      Install app
    </button>
  );
}