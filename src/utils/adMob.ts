import { Capacitor } from '@capacitor/core';
import {
  AdMob,
  AdmobConsentStatus,
  BannerAdPluginEvents,
  BannerAdPosition,
  BannerAdSize,
  InterstitialAdPluginEvents,
  MaxAdContentRating
} from '@capacitor-community/admob';

const BANNER_AD_ID = 'ca-app-pub-3333548941743323/6471147683';
const INTERSTITIAL_AD_ID = 'ca-app-pub-3333548941743323/9457558625';

let initialization: Promise<boolean> | undefined;
let interstitialReady = false;
let interstitialLoad: Promise<void> | undefined;
let interstitialShowing = false;
let consentAllowsAds = false;
let privacyOptionsRequired = false;
let sdkInitialized = false;

const isAndroid = () => Capacitor.getPlatform() === 'android';

function preloadInterstitial(): Promise<void> {
  if (!isAndroid() || interstitialReady) return Promise.resolve();
  if (interstitialLoad) return interstitialLoad;

  interstitialLoad = (async () => {
    try {
      await AdMob.prepareInterstitial({ adId: INTERSTITIAL_AD_ID, npa: true });
      interstitialReady = true;
    } catch (error) {
      console.error('تعذر تحميل الإعلان البيني مسبقاً', error);
    } finally {
      interstitialLoad = undefined;
    }
  })();
  return interstitialLoad;
}

export function initializeAdMob(): Promise<boolean> {
  if (!isAndroid()) return Promise.resolve(false);
  if (initialization) return initialization;

  initialization = (async () => {
    let consentInfo = await AdMob.requestConsentInfo();
    if (
      consentInfo.isConsentFormAvailable &&
      consentInfo.status === AdmobConsentStatus.REQUIRED
    ) {
      consentInfo = await AdMob.showConsentForm();
    }

    consentAllowsAds = consentInfo.canRequestAds;
    privacyOptionsRequired = consentInfo.privacyOptionsRequirementStatus === 'REQUIRED';
    if (!consentAllowsAds) return false;

    await AdMob.initialize({ maxAdContentRating: MaxAdContentRating.General });
    sdkInitialized = true;
    await AdMob.addListener(InterstitialAdPluginEvents.Dismissed, () => {
      interstitialShowing = false;
      interstitialReady = false;
      void preloadInterstitial();
    });
    await AdMob.addListener(InterstitialAdPluginEvents.FailedToShow, (error) => {
      interstitialShowing = false;
      interstitialReady = false;
      console.error('تعذر عرض الإعلان البيني', error);
      void preloadInterstitial();
    });

    await preloadInterstitial();
    return true;
  })().catch((error) => {
    initialization = undefined;
    console.error('تعذر تهيئة AdMob', error);
    return false;
  });

  return initialization;
}

export function isPrivacyOptionsRequired() {
  return isAndroid() && privacyOptionsRequired;
}

export async function showAdPrivacyOptions() {
  if (!isPrivacyOptionsRequired()) return consentAllowsAds;

  await AdMob.showPrivacyOptionsForm();
  const consentInfo = await AdMob.requestConsentInfo();
  consentAllowsAds = consentInfo.canRequestAds;
  privacyOptionsRequired = consentInfo.privacyOptionsRequirementStatus === 'REQUIRED';

  if (!consentAllowsAds) {
    interstitialReady = false;
    await AdMob.removeBanner();
    return false;
  }

  if (!sdkInitialized) {
    initialization = undefined;
    await initializeAdMob();
  } else {
    await preloadInterstitial();
  }
  return true;
}

export async function showHomeBanner(onHeightChanged: (height: number) => void) {
  if (!(await initializeAdMob()) || !consentAllowsAds) return async () => {};

  const sizeListener = await AdMob.addListener(BannerAdPluginEvents.SizeChanged, ({ height }) => {
    onHeightChanged(height);
  });

  try {
    const size = await AdMob.getAdaptiveBannerSize();
    onHeightChanged(size.height);
    await AdMob.showBanner({
      adId: BANNER_AD_ID,
      adSize: BannerAdSize.ADAPTIVE_BANNER,
      position: BannerAdPosition.BOTTOM_CENTER,
      margin: 0,
      npa: true
    });
  } catch (error) {
    await sizeListener.remove();
    onHeightChanged(0);
    throw error;
  }

  return async () => {
    await sizeListener.remove();
    await AdMob.removeBanner();
    onHeightChanged(0);
  };
}

export async function showInterstitialAd() {
  if (!(await initializeAdMob()) || !consentAllowsAds || interstitialShowing) return;

  if (!interstitialReady) await preloadInterstitial();
  if (!interstitialReady) return;

  interstitialReady = false;
  interstitialShowing = true;
  try {
    await AdMob.showInterstitial();
  } catch (error) {
    interstitialShowing = false;
    console.error('تعذر عرض الإعلان البيني', error);
    void preloadInterstitial();
  }
}
