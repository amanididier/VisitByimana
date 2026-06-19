import { createContext, useCallback, useContext, useEffect, useState } from "react";

export type Lang = "en" | "rw";

const STORAGE_KEY = "visit-byimana:lang";

const dict = {
  en: {
    appName: "Visit Byimana",
    signIn: "Sign in",
    signOut: "Sign out",
    online: "Online",
    offlineHint: "Offline — saving locally",
    offlineBanner: "Offline — data saved on phone",
    syncing: "Syncing",
    synced: "Synced",
    pending: "pending",
    record: "record",
    records: "records",
    // nav
    navHome: "Home",
    navCheckIn: "Check In",
    navVisitors: "Visitors",
    // home
    welcome: "Welcome to the gate, guardian.",
    homeSub: "Ecole des Sciences Byimana — quick visitor check-in that works online and offline.",
    currentlyInside: "Currently inside",
    today: "Today",
    checkInVisitor: "Check in a visitor",
    viewVisitorsLog: "View visitors log",
    insideNow: (n: number) => `${n} inside now`,
    monthlyReport: "Monthly report",
    monthlyReportHint: "Daily breakdown & CSV",
    manageGuards: "Manage guards",
    manageGuardsHint: "Add or switch guard",
    howItWorks: "How it works",
    tipOnlineTitle: "Online & offline",
    tipOnlineBody: "Check-ins save instantly. If the network drops, they're stored locally and sync when you're back online.",
    tipSharedTitle: "Shared across devices",
    tipSharedBody: "The visitor log is shared in real time between every guard's phone and the office PC.",
    footer: "Built with love by ICT-club to ES-Byimana",
    // check-in form
    fullName: "Full name *",
    fullNamePh: "Visitor's full name",
    fullNameRequired: "Full name is required",
    idNumberLabel: "ID number (optional)",
    idNumberPh: "National ID — leave blank if none",
    phoneLabel: "Phone number",
    phonePh: "Phone number",
    visiting: "Visiting",
    personName: "Name of person visiting",
    personNamePh: "Student or staff name",
    classRole: "Class / Role",
    classRolePh: "e.g. S4A or Teacher",
    purpose: "Purpose of visit",
    deliveredItemLabel: "Delivered Item *",
    deliveredItemPh: "Enter the item being delivered",
    deliveredItemRequired: "Delivered Item is required for deliveries",
    delivered: "Delivered",
    saving: "Saving…",
    saveAndCheckIn: "Check in visitor",
    loggingAs: "Logging as",
    notSignedIn: "Not signed in — visits won't be tagged with a guard.",
    switch: "Switch",
    visitorSavedOnline: "✓ Saved & synced",
    visitorSavedOffline: "✓ Saved on phone — will sync later",
    // visitors
    inside: "Inside",
    left: "Left",
    markAsLeft: "Mark as left",
    leftAt: "Left at",
    noVisitorsToday: "No visitors logged today.",
    by: "by",
    // types & purposes
    typeStudent: "Student",
    typeStaff: "Staff",
    typeOther: "Other",
    purposeParent: "Parent visit",
    purposeDelivery: "Delivery",
    purposeOfficial: "Official business",
    purposeMaintenance: "Maintenance",
    purposeOther: "Other",
  },
  rw: {
    appName: "Visit Byimana",
    signIn: "Injira",
    signOut: "Sohoka",
    online: "Hari murandasi",
    offlineHint: "Nta murandasi — bibikwa kuri telefoni",
    offlineBanner: "Nta murandasi — amakuru abitswe kuri telefoni",
    syncing: "Kohereza",
    synced: "Byoherejwe",
    pending: "bitegereje",
    record: "icyanditswe",
    records: "ibyanditswe",
    // nav
    navHome: "Ahabanza",
    navCheckIn: "Kwinjiza",
    navVisitors: "Abashyitsi",
    // home
    welcome: "Murakaza neza ku marembo, mwarinzi.",
    homeSub: "Ecole des Sciences Byimana — kwinjiza umushyitsi byihuse, bikora ufite cyangwa udafite murandasi.",
    currentlyInside: "Bari imbere ubu",
    today: "Uyu munsi",
    checkInVisitor: "Injiza umushyitsi",
    viewVisitorsLog: "Reba urutonde rw'abashyitsi",
    insideNow: (n: number) => `${n} bari imbere`,
    monthlyReport: "Raporo y'ukwezi",
    monthlyReportHint: "Buri munsi & CSV",
    manageGuards: "Genzura abarinzi",
    manageGuardsHint: "Ongeraho cyangwa hindura umurinzi",
    howItWorks: "Uko bikora",
    tipOnlineTitle: "Hari na nta murandasi",
    tipOnlineBody: "Ibyanditswe bibikwa ako kanya. Iyo murandasi itariho, bibikwa kuri telefoni hanyuma byoherezwe igarutse.",
    tipSharedTitle: "Bisangirwa hagati y'ibikoresho",
    tipSharedBody: "Urutonde rw'abashyitsi rugaragara icyarimwe kuri telefoni y'umurinzi wese no kuri PC y'ibiro.",
    footer: "Byakozwe n'urukundo na ICT-club kuri ES-Byimana",
    // check-in form
    fullName: "Amazina yose *",
    fullNamePh: "Amazina yose y'umushyitsi",
    fullNameRequired: "Amazina yose arakenewe",
    idNumberLabel: "Nimero y'indangamuntu (si itegeko)",
    idNumberPh: "Indangamuntu — siga ubusa niba nta yo",
    phoneLabel: "Nimero ya telefoni",
    phonePh: "Nimero ya telefoni",
    visiting: "Asuye",
    personName: "Izina ry'usurwa",
    personNamePh: "Izina ry'umunyeshuri cyangwa umukozi",
    classRole: "Ishuri / Inshingano",
    classRolePh: "urugero: S4A cyangwa Mwarimu",
    purpose: "Impamvu yo gusura",
    deliveredItemLabel: "Ikintu cyatanzwe *",
    deliveredItemPh: "Andika ikintu kirimo gutangwa",
    deliveredItemRequired: "Ikintu cyatanzwe kirakenewe ku bitangwa",
    delivered: "Cyatanzwe",
    saving: "Kubika…",
    saveAndCheckIn: "Injiza umushyitsi",
    loggingAs: "Wanditse nka",
    notSignedIn: "Ntiwinjiye — abashyitsi ntibazandikwa n'umurinzi.",
    switch: "Hindura",
    visitorSavedOnline: "✓ Byabitswe kandi byoherejwe",
    visitorSavedOffline: "✓ Byabitswe kuri telefoni — bizoherezwa nyuma",
    // visitors
    inside: "Imbere",
    left: "Yagiye",
    markAsLeft: "Andika ko yagiye",
    leftAt: "Yagiye saa",
    noVisitorsToday: "Nta mushyitsi wanditswe uyu munsi.",
    by: "na",
    // types & purposes
    typeStudent: "Umunyeshuri",
    typeStaff: "Umukozi",
    typeOther: "Ikindi",
    purposeParent: "Gusura umwana",
    purposeDelivery: "Gutanga ibintu",
    purposeOfficial: "Akazi ka leta",
    purposeMaintenance: "Gusana",
    purposeOther: "Ibindi",
  },
} as const;

type Dict = typeof dict.en;
export type TKey = keyof Dict;

type TFn = (key: TKey, ...args: any[]) => string;

const Ctx = createContext<{
  lang: Lang;
  setLang: (l: Lang) => void;
  t: TFn;
}>({ lang: "en", setLang: () => {}, t: ((k: TKey) => k as string) as TFn });

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "rw" || saved === "en") setLangState(saved);
    } catch {}
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try { window.localStorage.setItem(STORAGE_KEY, l); } catch {}
  }, []);

  const t = useCallback(
    ((key: TKey, ...args: any[]) => {
      const entry = (dict[lang] as any)[key] ?? (dict.en as any)[key];
      return typeof entry === "function" ? entry(...args) : entry;
    }) as any,
    [lang]
  );

  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}

export function useI18n() {
  return useContext(Ctx);
}

// Translators for runtime values stored in DB (English keys)
export function tType(t: ReturnType<typeof useI18n>["t"], v: string) {
  switch (v) {
    case "Student": return t("typeStudent");
    case "Staff": return t("typeStaff");
    case "Other": return t("typeOther");
    default: return v;
  }
}
export function tPurpose(t: ReturnType<typeof useI18n>["t"], v: string) {
  switch (v) {
    case "Parent visit": return t("purposeParent");
    case "Delivery": return t("purposeDelivery");
    case "Official business": return t("purposeOfficial");
    case "Maintenance": return t("purposeMaintenance");
    case "Other": return t("purposeOther");
    default: return v;
  }
}