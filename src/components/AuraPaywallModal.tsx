import React from 'react';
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

export const AuraPaywallModal: React.FC<AuraPaywallModalProps> = () => {
  return null;
};

export default AuraPaywallModal;
