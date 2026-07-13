'use client';

import { useEffect, useState } from 'react';
import { Smartphone } from 'lucide-react';

let swRegistered = false;

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (swRegistered) return;
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      const register = () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {});
        swRegistered = true;
      };
      if (document.readyState === 'complete') register();
      else window.addEventListener('load', register);
    }
  }, []);
  return null;
}

export function InstallButton({ className = '', label = 'Install Bodalink' }: { className?: string; label?: string }) {
  const [deferred, setDeferred] = useState<any>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const onPrompt = (e: any) => {
      e.preventDefault();
      setDeferred(e);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferred(null);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (installed) return null;

  const install = async () => {
    if (deferred) {
      deferred.prompt();
      await deferred.userChoice;
      setDeferred(null);
      return;
    }
    // No native prompt (e.g. iOS Safari) -> guide the user.
    window.alert(
      'To install Bodalink:\n\n• iPhone: tap Share ︎ then "Add to Home Screen"\n• Android/Chrome: tap the menu (⋮) then "Install app" or "Add to Home Screen"',
    );
  };

  return (
    <button onClick={install} className={`btn-primary ${className}`}>
      <Smartphone size={16} /> {label}
    </button>
  );
}
