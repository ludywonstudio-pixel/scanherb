import { Purchases } from '@revenuecat/purchases-js';

const PUBLIC_SDK_KEY = import.meta.env.VITE_REVENUECAT_PUBLIC_SDK_KEY || '';

let purchases: Purchases | null = null;

export const initRevenueCat = async (appUserId?: string) => {
  if (!PUBLIC_SDK_KEY || PUBLIC_SDK_KEY === 'placeholder' || !PUBLIC_SDK_KEY.startsWith('rcb_')) {
    console.warn('RevenueCat Public SDK Key is missing or invalid. Needs a Web Billing API key (starts with rcb_).');
    return;
  }

  if (!purchases) {
    purchases = Purchases.configure(PUBLIC_SDK_KEY, appUserId || 'anonymous');
  } else if (appUserId) {
    // Note: purchases-js doesn't have a direct logIn like mobile SDKs yet, 
    // it usually relies on the user ID passed during configure or re-configuring if needed.
    // For now, we stick to the initial or anonymous.
  }
  
  return purchases;
};

export const getSubscriptionStatus = async () => {
  if (!purchases) return 'free';
  
  try {
    const customerInfo = await purchases.getCustomerInfo();
    // Assuming entitlement ID is 'premium'
    if (customerInfo.entitlements.active['premium']) {
      return 'premium';
    }
  } catch (e) {
    console.error('Error fetching RevenueCat customer info', e);
  }
  
  return 'free';
};

export type ScanHerbPlan = 'monthly' | 'annual' | 'family' | 'founder';

export const purchasePremium = async (plan: ScanHerbPlan = 'annual') => {
  if (!purchases) {
    throw new Error('Google Play Billing (RevenueCat) requiere configurar VITE_REVENUECAT_PUBLIC_SDK_KEY en producción.');
  }

  try {
    const offerings = await purchases.getOfferings();
    if (offerings.current && offerings.current.availablePackages.length > 0) {
      const packages = offerings.current.availablePackages;
      const packageToBuy =
        packages.find((pkg: any) => pkg.identifier?.toLowerCase().includes(plan)) ||
        packages[0];
      const { customerInfo } = await purchases.purchasePackage(packageToBuy);
      return customerInfo.entitlements.active['premium'] ? 'premium' : 'free';
    } else {
      throw new Error('No offerings available in Google Play Billing / RevenueCat');
    }
  } catch (e: any) {
    if (!e?.userCancelled) {
      console.error('Purchase failed', e);
    }
    throw e;
  }
};
