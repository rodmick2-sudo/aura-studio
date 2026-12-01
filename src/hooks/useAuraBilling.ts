import { useCallback, useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  Purchases,
  PurchasesOffering,
  PurchasesPackage,
  LOG_LEVEL,
} from '@revenuecat/purchases-capacitor';

const PRO_ENTITLEMENT_ID = 'pro';

export function useAuraBilling(appUserId?: string) {
  const [isPro, setIsPro] = useState(false);
  const [offering, setOffering] = useState<PurchasesOffering | null>(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const syncCustomerStatus = useCallback(async () => {
    if (!Capacitor.isNativePlatform()) {
      setIsPro(false);
      return;
    }
    const { customerInfo } = await Purchases.getCustomerInfo();
    setIsPro(Boolean(customerInfo.entitlements.active[PRO_ENTITLEMENT_ID]));
  }, []);

  useEffect(() => {
    let active = true;

    async function setup() {
      setLoading(true);
      setError(null);
      try {
        if (!Capacitor.isNativePlatform()) {
          if (active) setLoading(false);
          return;
        }

        const apiKey =
          Capacitor.getPlatform() === 'android'
            ? import.meta.env.VITE_REVENUECAT_ANDROID_KEY
            : import.meta.env.VITE_REVENUECAT_IOS_KEY;

        await Purchases.setLogLevel({ level: LOG_LEVEL.DEBUG });
        await Purchases.configure({
          apiKey,
          ...(appUserId ? { appUserID: appUserId } : {}),
        });

        const [offeringsResult, infoResult] = await Promise.all([
          Purchases.getOfferings(),
          Purchases.getCustomerInfo(),
        ]);

        if (!active) return;
        setOffering(offeringsResult.current ?? null);
        setIsPro(Boolean(infoResult.customerInfo.entitlements.active[PRO_ENTITLEMENT_ID]));
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load billing options.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    setup();
    return () => {
      active = false;
    };
  }, [appUserId]);

  const purchasePlan = useCallback(async (pkg: PurchasesPackage) => {
    setPurchasing(true);
    setError(null);
    try {
      const { customerInfo } = await Purchases.purchasePackage({ aPackage: pkg });
      const unlocked = Boolean(customerInfo.entitlements.active[PRO_ENTITLEMENT_ID]);
      setIsPro(unlocked);
      return unlocked;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Purchase was not completed.';
      setError(message);
      return false;
    } finally {
      setPurchasing(false);
    }
  }, []);

  const restorePurchases = useCallback(async () => {
    setPurchasing(true);
    setError(null);
    try {
      const { customerInfo } = await Purchases.restorePurchases();
      const unlocked = Boolean(customerInfo.entitlements.active[PRO_ENTITLEMENT_ID]);
      setIsPro(unlocked);
      return unlocked;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not restore purchases.');
      return false;
    } finally {
      setPurchasing(false);
    }
  }, []);

  return {
    isPro,
    offering,
    monthlyPackage: offering?.monthly ?? null,
    annualPackage: offering?.annual ?? null,
    loading,
    purchasing,
    error,
    purchasePlan,
    restorePurchases,
    refreshStatus: syncCustomerStatus,
  };
}
