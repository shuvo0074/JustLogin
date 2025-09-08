import enTranslations from './languages/en.json';
import frTranslations from './languages/fr.json';
import deTranslations from './languages/de.json';

export type Language = 'en' | 'fr' | 'de';

export interface Translations {
  common: {
    loading: string;
    error: string;
    success: string;
    cancel: string;
    confirm: string;
    logout: string;
    login: string;
    signup: string;
    email: string;
    password: string;
    name: string;
    confirmPassword: string;
  };
  splash: {
    title: string;
    subtitle: string;
    loading: string;
  };
  login: {
    title: string;
    button: string;
    hint: string;
    dontHaveAccount: string;
    signUpLink: string;
  };
  signup: {
    title: string;
    button: string;
    alreadyHaveAccount: string;
    loginLink: string;
  };
  home: {
    title: string;
    welcome: string;
    welcomeBack: string;
    quickStats: string;
    thisWeek: string;
    totalWorkouts: string;
    daysLeft: string;
    dayStreak: string;
    nextClass: string;
    upcomingClasses: string;
    recentAchievements: string;
    with: string;
    tomorrow: string;
    wednesday: string;
    friday: string;
  };
  profile: {
    title: string;
    accountSettings: string;
    accountSettingsDescription: string;
    privacySecurity: string;
    privacySecurityDescription: string;
    language: string;
    languageDescription: string;
  };
  about: {
    title: string;
    welcome: string;
    welcomeDescription: string;
    ourMission: string;
    ourMissionDescription: string;
    features: string;
    featuresList: string;
    version: string;
    contactUs: string;
    contactUsDescription: string;
    emailSupport: string;
    visitWebsite: string;
    copyright: string;
    neverStopFighting: string;
  };
  tabs: {
    home: string;
    profile: string;
    about: string;
  };
  validation: {
    emailRequired: string;
    passwordRequired: string;
    nameRequired: string;
    confirmPasswordRequired: string;
    invalidEmail: string;
    passwordTooShort: string;
    passwordsDoNotMatch: string;
    invalidCredentials: string;
    loginFailed: string;
    signupFailed: string;
  };
  logout: {
    confirm: string;
    confirmMessage: string;
  };
  userInfo: {
    nameLabel: string;
    emailLabel: string;
    userIdLabel: string;
    createdLabel: string;
    updatedLabel: string;
  };
}

export const translations: Record<Language, Translations> = {
  en: enTranslations as Translations,
  fr: frTranslations as Translations,
  de: deTranslations as Translations,
};

// Flattened translation interface for backward compatibility
export interface FlattenedTranslations {
  // Common
  loading: string;
  error: string;
  success: string;
  cancel: string;
  confirm: string;
  logout: string;
  login: string;
  signup: string;
  email: string;
  password: string;
  name: string;
  confirmPassword: string;
  
  // Splash Screen
  splashTitle: string;
  splashSubtitle: string;
  splashLoading: string;
  
  // Login Screen
  loginTitle: string;
  loginButton: string;
  loginHint: string;
  dontHaveAccount: string;
  signUpLink: string;
  
  // Signup Screen
  signupTitle: string;
  signupButton: string;
  alreadyHaveAccount: string;
  loginLink: string;
  
  // Home Screen
  homeTitle: string;
  welcome: string;
  welcomeBack: string;
  quickStats: string;
  thisWeek: string;
  totalWorkouts: string;
  daysLeft: string;
  dayStreak: string;
  nextClass: string;
  upcomingClasses: string;
  recentAchievements: string;
  with: string;
  tomorrow: string;
  wednesday: string;
  friday: string;
  
  // Profile Screen
  profileTitle: string;
  accountSettings: string;
  accountSettingsDescription: string;
  privacySecurity: string;
  privacySecurityDescription: string;
  language: string;
  languageDescription: string;
  
  // About Screen
  aboutTitle: string;
  aboutWelcome: string;
  aboutWelcomeDescription: string;
  ourMission: string;
  ourMissionDescription: string;
  features: string;
  featuresList: string;
  version: string;
  contactUs: string;
  contactUsDescription: string;
  emailSupport: string;
  visitWebsite: string;
  copyright: string;
  neverStopFighting: string;
  
  // Tab Navigation
  homeTab: string;
  profileTab: string;
  aboutTab: string;
  
  // Validation Messages
  emailRequired: string;
  passwordRequired: string;
  nameRequired: string;
  confirmPasswordRequired: string;
  invalidEmail: string;
  passwordTooShort: string;
  passwordsDoNotMatch: string;
  invalidCredentials: string;
  loginFailed: string;
  signupFailed: string;
  
  // Logout
  logoutConfirm: string;
  logoutConfirmMessage: string;
  
  // User Info Card
  nameLabel: string;
  emailLabel: string;
  userIdLabel: string;
  createdLabel: string;
  updatedLabel: string;
}

// Function to flatten nested translations for backward compatibility
export const flattenTranslations = (inputTranslations: Translations): FlattenedTranslations => {
  return {
    // Common
    loading: inputTranslations.common.loading,
    error: inputTranslations.common.error,
    success: inputTranslations.common.success,
    cancel: inputTranslations.common.cancel,
    confirm: inputTranslations.common.confirm,
    logout: inputTranslations.common.logout,
    login: inputTranslations.common.login,
    signup: inputTranslations.common.signup,
    email: inputTranslations.common.email,
    password: inputTranslations.common.password,
    name: inputTranslations.common.name,
    confirmPassword: inputTranslations.common.confirmPassword,
    
    // Splash Screen
    splashTitle: inputTranslations.splash.title,
    splashSubtitle: inputTranslations.splash.subtitle,
    splashLoading: inputTranslations.splash.loading,
    
    // Login Screen
    loginTitle: inputTranslations.login.title,
    loginButton: inputTranslations.login.button,
    loginHint: inputTranslations.login.hint,
    dontHaveAccount: inputTranslations.login.dontHaveAccount,
    signUpLink: inputTranslations.login.signUpLink,
    
    // Signup Screen
    signupTitle: inputTranslations.signup.title,
    signupButton: inputTranslations.signup.button,
    alreadyHaveAccount: inputTranslations.signup.alreadyHaveAccount,
    loginLink: inputTranslations.signup.loginLink,
    
    // Home Screen
    homeTitle: inputTranslations.home.title,
    welcome: inputTranslations.home.welcome,
    welcomeBack: inputTranslations.home.welcomeBack,
    quickStats: inputTranslations.home.quickStats,
    thisWeek: inputTranslations.home.thisWeek,
    totalWorkouts: inputTranslations.home.totalWorkouts,
    daysLeft: inputTranslations.home.daysLeft,
    dayStreak: inputTranslations.home.dayStreak,
    nextClass: inputTranslations.home.nextClass,
    upcomingClasses: inputTranslations.home.upcomingClasses,
    recentAchievements: inputTranslations.home.recentAchievements,
    with: inputTranslations.home.with,
    tomorrow: inputTranslations.home.tomorrow,
    wednesday: inputTranslations.home.wednesday,
    friday: inputTranslations.home.friday,
    
    // Profile Screen
    profileTitle: inputTranslations.profile.title,
    accountSettings: inputTranslations.profile.accountSettings,
    accountSettingsDescription: inputTranslations.profile.accountSettingsDescription,
    privacySecurity: inputTranslations.profile.privacySecurity,
    privacySecurityDescription: inputTranslations.profile.privacySecurityDescription,
    language: inputTranslations.profile.language,
    languageDescription: inputTranslations.profile.languageDescription,
    
    // About Screen
    aboutTitle: inputTranslations.about.title,
    aboutWelcome: inputTranslations.about.welcome,
    aboutWelcomeDescription: inputTranslations.about.welcomeDescription,
    ourMission: inputTranslations.about.ourMission,
    ourMissionDescription: inputTranslations.about.ourMissionDescription,
    features: inputTranslations.about.features,
    featuresList: inputTranslations.about.featuresList,
    version: inputTranslations.about.version,
    contactUs: inputTranslations.about.contactUs,
    contactUsDescription: inputTranslations.about.contactUsDescription,
    emailSupport: inputTranslations.about.emailSupport,
    visitWebsite: inputTranslations.about.visitWebsite,
    copyright: inputTranslations.about.copyright,
    neverStopFighting: inputTranslations.about.neverStopFighting,
    
    // Tab Navigation
    homeTab: inputTranslations.tabs.home,
    profileTab: inputTranslations.tabs.profile,
    aboutTab: inputTranslations.tabs.about,
    
    // Validation Messages
    emailRequired: inputTranslations.validation.emailRequired,
    passwordRequired: inputTranslations.validation.passwordRequired,
    nameRequired: inputTranslations.validation.nameRequired,
    confirmPasswordRequired: inputTranslations.validation.confirmPasswordRequired,
    invalidEmail: inputTranslations.validation.invalidEmail,
    passwordTooShort: inputTranslations.validation.passwordTooShort,
    passwordsDoNotMatch: inputTranslations.validation.passwordsDoNotMatch,
    invalidCredentials: inputTranslations.validation.invalidCredentials,
    loginFailed: inputTranslations.validation.loginFailed,
    signupFailed: inputTranslations.validation.signupFailed,
    
    // Logout
    logoutConfirm: inputTranslations.logout.confirm,
    logoutConfirmMessage: inputTranslations.logout.confirmMessage,
    
    // User Info Card
    nameLabel: inputTranslations.userInfo.nameLabel,
    emailLabel: inputTranslations.userInfo.emailLabel,
    userIdLabel: inputTranslations.userInfo.userIdLabel,
    createdLabel: inputTranslations.userInfo.createdLabel,
    updatedLabel: inputTranslations.userInfo.updatedLabel,
  };
};
