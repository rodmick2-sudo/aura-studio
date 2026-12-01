import React, { useState } from 'react';
import { PurchasesPackage } from '@revenuecat/purchases-capacitor';

interface AuraPaywallModalProps {
  isOpen: boolean;
  onClose: () => void;
  monthlyPackage: PurchasesPackage | null;
  annualPackage: PurchasesPackage | null;
  purchasing: boolean;
  error: string | null;
  onPurchase: (pkg: PurchasesPackage) => Promise<boolean>;
  onRestore: () => Promise<boolean>;
}

export const AuraPaywallModal: React.FC<AuraPaywallModalProps> = ({
  isOpen, onClose, monthlyPackage, annualPackage, purchasing, error, onPurchase, onRestore,
}) => {
  const [plan, setPlan] = useState<'annual' | 'monthly'>('annual');
  if (!isOpen) return null;
  const pkg = plan === 'annual' ? annualPackage ?? monthlyPackage : monthlyPackage ?? annualPackage;
  const run = async (fn: () => Promise<boolean>) => { if (!purchasing && await fn()) onClose(); };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 text-slate-100">
        <div className="flex items-start justify-between">
          <div>
            <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">AURA STUDIO PRO</span>
            <h2 className="mt-2 text-2xl font-bold text-white">Unlock Full Creative Power</h2>
          </div>
          <button type="button" onClick={onClose} disabled={purchasing} className="px-2 py-1 text-slate-400">✕</button>
        </div>
        <p className="mt-2 text-sm text-slate-300">Unlimited presets, Brand Kit controls, and one-click JSON exports.</p>
        <div className="mt-5 space-y-3">
          {annualPackage && (
            <button type="button" onClick={() => setPlan('annual')} disabled={purchasing} className="flex w-full justify-between rounded-xl border border-amber-400/60 bg-slate-800 p-3.5 text-left">
              <div><div className="font-semibold text-white">Annual Plan (Best Value)</div><div className="text-xs text-slate-400">Billed yearly</div></div>
              <span className="font-bold text-amber-300">{annualPackage.product.priceString}</span>
            </button>
          )}
          {monthlyPackage && (
            <button type="button" onClick={() => setPlan('monthly')} disabled={purchasing} className="flex w-full justify-between rounded-xl border border-slate-700 bg-slate-800 p-3.5 text-left">
              <div><div className="font-semibold text-white">Monthly Plan</div><div className="text-xs text-slate-400">Billed monthly</div></div>
              <span className="font-bold text-amber-300">{monthlyPackage.product.priceString}</span>
            </button>
          )}
        </div>
        {error && <p className="mt-3 text-xs text-rose-300">{error}</p>}
        <button type="button" onClick={() => pkg && run(() => onPurchase(pkg))} disabled={!pkg || purchasing} className="mt-5 w-full rounded-xl bg-amber-400 py-3 text-sm font-bold text-slate-950 disabled:opacity-50">
          {purchasing ? 'Processing...' : pkg ? `Continue — ${pkg.product.priceString}` : 'Plans Unavailable'}
        </button>
        <div className="mt-3 flex justify-between text-xs text-slate-400">
          <button type="button" onClick={() => run(onRestore)} disabled={purchasing} className="underline">Restore Purchases</button>
          <span>Managed via Google Play</span>
        </div>
      </div>
    </div>
  );
};
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 text-slate-100">
        <div className="flex items-start justify-between">
          <div>
            <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">AURA STUDIO PRO</span>
            <h2 className="mt-2 text-2xl font-bold text-white">Unlock Full Creative Power</h2>
          </div>
          <button type="button" onClick={onClose} disabled={purchasing} className="px-2 py-1 text-slate-400">✕</button>
        </div>
        <p className="mt-2 text-sm text-slate-300">Unlimited presets, Brand Kit controls, and one-click JSON exports.</p>
        <div className="mt-5 space-y-3">
          {annualPackage && (
            <button type="button" onClick={() => setPlan('annual')} disabled={purchasing} className="flex w-full justify-between rounded-xl border border-amber-400/60 bg-slate-800 p-3.5 text-left">
              <div><div className="font-semibold text-white">Annual Plan (Best Value)</div><div className="text-xs text-slate-400">Billed yearly</div></div>
              <span className="font-bold text-amber-300">{annualPackage.product.priceString}</span>
            </button>
          )}
          {monthlyPackage && (
            <button type="button" onClick={() => setPlan('monthly')} disabled={purchasing} className="flex w-full justify-between rounded-xl border border-slate-700 bg-slate-800 p-3.5 text-left">
              <div><div className="font-semibold text-white">Monthly Plan</div><div className="text-xs text-slate-400">Billed monthly</div></div>
              <span className="font-bold text-amber-300">{monthlyPackage.product.priceString}</span>
            </button>
          )}
        </div>
        {error && <p className="mt-3 text-xs text-rose-300">{error}</p>}
        <button type="button" onClick={() => pkg && run(() => onPurchase(pkg))} disabled={!pkg || purchasing} className="mt-5 w-full rounded-xl bg-amber-400 py-3 text-sm font-bold text-slate-950 disabled:opacity-50">
          {purchasing ? 'Processing...' : pkg ? `Continue — ${pkg.product.priceString}` : 'Plans Unavailable'}
        </button>
        <div className="mt-3 flex justify-between text-xs text-slate-400">
          <button type="button" onClick={() => run(onRestore)} disabled={purchasing} className="underline">Restore Purchases</button>
          <span>Managed via Google Play</span>
        </div>
      </div>
    </div>
  );
};
