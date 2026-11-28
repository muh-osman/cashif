"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, LogIn, LogOut, ShoppingCart, MapPin, ExternalLink, Gift, ChevronLeft, Home as HomeIcon, FileText, SaudiRiyal, Handshake, Loader2, Share2, Truck, Phone } from "lucide-react";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { openPriceDrawer } from "@/components/car-model-search";
import { FalkAcceptTermsDrawer } from "@/components/falk/accept-terms";
import { FalkSoonDrawer } from "@/components/falk/soon";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { useAuth } from "@/components/auth-provider";
import { clearAuthCookies } from "@/lib/auth";
import { CONTACT_PHONE, WHATSAPP_HREF } from "@/data/contact";

const MOBILE_NAV = [
  { label: "حسابي", icon: Menu, action: "account" },
  { label: "الأسعار", icon: SaudiRiyal, href: "/prices" },
  { label: "الرئيسية", icon: HomeIcon, href: "/" },
  { label: "تقاريري", icon: FileText, action: "reports", href: "/reports" },
  { label: "فالك", icon: Handshake, action: "falk", href: "/falk" },
];

const ACCOUNT_NAV_INDEX = MOBILE_NAV.findIndex((item) => item.action === "account");
const PRICES_NAV_INDEX = MOBILE_NAV.findIndex((item) => item.label === "الأسعار");
const REPORTS_NAV_INDEX = MOBILE_NAV.findIndex((item) => item.action === "reports");
const FALK_NAV_INDEX = MOBILE_NAV.findIndex((item) => item.action === "falk");
const HOME_NAV_INDEX = MOBILE_NAV.findIndex((item) => item.label === "الرئيسية");

const NAV_ACTIVE_GROW = 1.3;
const NAV_INACTIVE_GROW = 0.925;
const NAV_GROW_TOTAL = NAV_ACTIVE_GROW + NAV_INACTIVE_GROW * (MOBILE_NAV.length - 1);
const NAV_PILL_EASE = "cubic-bezier(0.22,1,0.36,1)";

const ACCOUNT_LINKS = [
  { label: "فروعنا", href: "/branches", icon: MapPin, activatesAccount: true },
  { label: "المدونة", href: "https://cashif.cc/blog/", icon: FileText, external: true },
  { label: "طلباتي", href: "/orders", icon: ShoppingCart, action: "orders", activatesAccount: true },
  { label: "عروض شركائنا", href: "/partners", icon: Gift, activatesAccount: true },
  { label: "أسعار الشحن", href: "/shipping-prices", icon: Truck, activatesAccount: true },
  { label: "تابعنا", href: "/social-media", icon: Share2, activatesAccount: true },
  { label: "اتصل بنا", icon: Phone, action: "contact" },
];

function isAccountPath(pathname) {
  if (pathname === "/login" || pathname.startsWith("/login/")) return true;
  if (pathname === "/signup" || pathname.startsWith("/signup/")) return true;
  return ACCOUNT_LINKS.some(({ href, activatesAccount }) => {
    if (!activatesAccount) return false;
    return pathname === href || pathname.startsWith(`${href}/`);
  });
}

function isReportsPath(pathname) {
  return (
    pathname === "/reports" ||
    pathname.startsWith("/reports/") ||
    pathname === "/shipping" ||
    pathname.startsWith("/shipping/") ||
    pathname === "/ask-mojaz-report" ||
    pathname.startsWith("/ask-mojaz-report/") ||
    pathname === "/pay-mojaz" ||
    pathname.startsWith("/pay-mojaz/") ||
    pathname === "/videos" ||
    pathname.startsWith("/videos/")
  );
}

function isFalkPath(pathname) {
  return pathname === "/falk" || pathname.startsWith("/falk/");
}

function isPricesPath(pathname) {
  return pathname === "/prices" || pathname.startsWith("/prices/");
}

function isHomePath(pathname) {
  return pathname === "/";
}

function FilledHomeIcon({ className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8z"
      />
    </svg>
  );
}

function FilledFileTextIcon({ className }) {
  const maskId = `file-text-cut-${useId().replace(/:/g, "")}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
    >
      <mask id={maskId} maskUnits="userSpaceOnUse">
        <rect width="24" height="24" fill="white" />
        <g fill="none" stroke="black" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2v5a1 1 0 0 0 1 1h5" />
          <path d="M10 9H8" />
          <path d="M16 13H8" />
          <path d="M16 17H8" />
        </g>
      </mask>
      <path
        mask={`url(#${maskId})`}
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
        d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"
      />
    </svg>
  );
}

function FilledRiyalIcon({ className }) {
  const maskId = `riyal-cut-${useId().replace(/:/g, "")}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
    >
      <mask id={maskId} maskUnits="userSpaceOnUse">
        <rect width="24" height="24" fill="white" />
        <g
          fill="none"
          stroke="black"
          strokeWidth={1.8 / 0.76}
          strokeLinecap="round"
          strokeLinejoin="round"
          transform="translate(12 12) scale(0.76) translate(-12 -12)"
        >
          <path d="m20 19.5-5.5 1.2" />
          <path d="M14.5 4v11.22a1 1 0 0 0 1.242.97L20 15.2" />
          <path d="m2.978 19.351 5.549-1.363A2 2 0 0 0 10 16V2" />
          <path d="M20 10 4 13.5" />
        </g>
      </mask>
      <circle cx="12" cy="12" r="11" fill="currentColor" mask={`url(#${maskId})`} />
    </svg>
  );
}

function FilledMenuIcon({ className }) {
  const maskId = `menu-cut-${useId().replace(/:/g, "")}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
    >
      <mask id={maskId} maskUnits="userSpaceOnUse">
        <rect width="24" height="24" fill="white" />
        <g fill="none" stroke="black" strokeWidth="1.67" strokeLinecap="round">
          <path d="M5.35 7h13.3" />
          <path d="M5.35 12h13.3" />
          <path d="M5.35 17h13.3" />
        </g>
      </mask>
      <rect x="2" y="2" width="20" height="20" rx="1.6" fill="currentColor" mask={`url(#${maskId})`} />
    </svg>
  );
}

function FilledHandshakeIcon({ className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        stroke="none"
        d="M19.5 13.5l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4V3l1 11h-2z"
      />
      <path d="m11 17 2 2a1 1 0 1 0 3-3" />
      <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" />
      <path d="m21 3 1 11h-2" />
      <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" />
      <path d="M3 4h8" />
    </svg>
  );
}

function MobileNavItem({ icon: Icon, label, isActive, spinning = false, FilledIcon = null }) {
  const solid = Boolean(FilledIcon) && isActive && !spinning;
  const iconClassName = `h-6 w-6 shrink-0 text-[#002623] transition-colors duration-200 group-hover:text-[#174545] ${spinning ? "animate-spin" : ""}`;

  return (
    <>
      <span className="flex h-8 w-full items-center justify-center">
        {solid ? (
          <FilledIcon className={iconClassName} />
        ) : (
          <Icon className={iconClassName} strokeWidth={isActive ? 2.2 : 1.8} />
        )}
      </span>
      <span
        className={`w-full truncate text-center font-display text-[12px] leading-snug tracking-wide transition-colors duration-200 ${
          isActive ? "font-semibold text-[#002623]" : "font-medium text-[#002623] group-hover:text-[#174545]"
        }`}
      >
        {label}
      </span>
    </>
  );
}

function LoginRequiredDrawer({ open, onOpenChange, title, description, from, onBeforeNavigate, children }) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
      <DrawerContent className="sm:w-[450px] sm:[--drawer-content-width:450px] sm:data-[swipe-axis=y]:inset-x-0 sm:mx-auto">
        <DrawerHeader className="text-right md:text-right">
          <DrawerTitle className="font-display text-[#002623]">{title}</DrawerTitle>
          <DrawerDescription className={description ? "text-[#757575]" : "sr-only"}>{description || title}</DrawerDescription>
        </DrawerHeader>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          {children}
          <div className="flex flex-col gap-1 p-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
            <DrawerClose
              nativeButton={false}
              render={
                <Link
                  href={`/login?from=${from}`}
                  className="mt-1 flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-[#002623] transition-colors hover:bg-[#428177]/10"
                  onClick={() => {
                    onBeforeNavigate?.();
                    onOpenChange(false);
                  }}
                />
              }
            >
              <LogIn className="h-5 w-5 shrink-0" />
              <span className="flex-1 text-right text-base font-medium">تسجيل الدخول</span>
              <ChevronLeft className="h-4 w-4 shrink-0 text-[#757575]" />
            </DrawerClose>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

export function MobileBottomNav({ initialActive = 2 }) {
  const pathname = usePathname();
  const router = useRouter();
  const [active, setActive] = useState(initialActive);
  const [expanding, setExpanding] = useState({ index: null, key: 0 });
  const [accountOpen, setAccountOpen] = useState(false);
  const [reportsOpen, setReportsOpen] = useState(false);
  const [falkLoginOpen, setFalkLoginOpen] = useState(false);
  const [falkSoonOpen, setFalkSoonOpen] = useState(false);
  const [falkTermsOpen, setFalkTermsOpen] = useState(false);
  const [falkAccess, setFalkAccess] = useState(null);
  const [falkChecking, setFalkChecking] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const keepAccountExpandRef = useRef(false);
  const falkAccessPromiseRef = useRef(null);
  const { isLoggedIn, setIsLoggedIn } = useAuth();
  const isAccountPage = isAccountPath(pathname);
  const isReportsPage = isReportsPath(pathname);
  const isFalkPage = isFalkPath(pathname);
  const isPricesPage = isPricesPath(pathname);
  const isHomePage = isHomePath(pathname);

  const applyFalkAccess = (data) => {
    const access = {
      exists: Boolean(data.exists),
      isAcceptTerms: Boolean(data.isAcceptTerms),
    };
    setFalkAccess(access);
    if (access.exists && access.isAcceptTerms) router.prefetch("/falk");
    return access;
  };

  const loadFalkAccess = () => {
    if (!isLoggedIn) {
      falkAccessPromiseRef.current = null;
      setFalkAccess(null);
      return Promise.resolve(null);
    }

    if (falkAccessPromiseRef.current) return falkAccessPromiseRef.current;

    falkAccessPromiseRef.current = fetch("/api/falk/access", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          setFalkAccess(null);
          falkAccessPromiseRef.current = null;
          return { ok: false };
        }
        return { ok: true, ...applyFalkAccess(data) };
      })
      .catch(() => {
        setFalkAccess(null);
        falkAccessPromiseRef.current = null;
        return null;
      });

    return falkAccessPromiseRef.current;
  };

  useEffect(() => {
    if (!isLoggedIn) {
      falkAccessPromiseRef.current = null;
      setFalkAccess(null);
      return;
    }

    let cancelled = false;

    const promise = fetch("/api/falk/access", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          if (!cancelled) {
            setFalkAccess(null);
            falkAccessPromiseRef.current = null;
          }
          return { ok: false };
        }
        if (cancelled) return { ok: true, exists: Boolean(data.exists), isAcceptTerms: Boolean(data.isAcceptTerms) };
        return { ok: true, ...applyFalkAccess(data) };
      })
      .catch(() => {
        if (!cancelled) {
          setFalkAccess(null);
          falkAccessPromiseRef.current = null;
        }
        return null;
      });

    falkAccessPromiseRef.current = promise;

    return () => {
      cancelled = true;
    };
  }, [isLoggedIn, router]);

  const openFalkFromAccess = (access) => {
    if (!access?.ok) {
      setFalkLoginOpen(true);
      return;
    }

    if (!access.exists) {
      setFalkSoonOpen(true);
      return;
    }

    if (!access.isAcceptTerms) {
      setFalkTermsOpen(true);
      return;
    }

    setActive(FALK_NAV_INDEX);
    router.push("/falk");
  };

  const keepAccountExpand = () => {
    keepAccountExpandRef.current = true;
  };

  const clearAccountExpandIfNeeded = () => {
    if (keepAccountExpandRef.current || isAccountPath(pathname)) {
      keepAccountExpandRef.current = false;
      return;
    }
    setExpanding((prev) => (prev.index === ACCOUNT_NAV_INDEX ? { ...prev, index: null } : prev));
  };

  const clearReportsExpandIfNeeded = () => {
    if (isReportsPath(pathname)) return;
    setExpanding((prev) => (prev.index === REPORTS_NAV_INDEX ? { ...prev, index: null } : prev));
  };

  const clearFalkExpandIfNeeded = () => {
    if (isFalkPath(pathname)) return;
    setExpanding((prev) => (prev.index === FALK_NAV_INDEX ? { ...prev, index: null } : prev));
  };

  useEffect(() => {
    setAccountOpen(false);
    setReportsOpen(false);
    setFalkLoginOpen(false);
    setFalkSoonOpen(false);
    setFalkTermsOpen(false);
    setOrdersOpen(false);
    setContactOpen(false);

    setExpanding((prev) => {
      if (isAccountPath(pathname)) {
        return prev.index === ACCOUNT_NAV_INDEX ? prev : { index: ACCOUNT_NAV_INDEX, key: prev.key + 1 };
      }
      if (isReportsPath(pathname)) {
        return prev.index === REPORTS_NAV_INDEX ? prev : { index: REPORTS_NAV_INDEX, key: prev.key + 1 };
      }
      if (isFalkPath(pathname)) {
        return prev.index === FALK_NAV_INDEX ? prev : { index: FALK_NAV_INDEX, key: prev.key + 1 };
      }
      if (isPricesPath(pathname)) {
        return prev.index === PRICES_NAV_INDEX ? prev : { index: PRICES_NAV_INDEX, key: prev.key + 1 };
      }
      if (isHomePath(pathname)) {
        return prev.index === HOME_NAV_INDEX ? prev : { index: HOME_NAV_INDEX, key: prev.key + 1 };
      }
      // Routes like /terms, /privacy, /return-policy, /makdom don't own a nav tab
      return prev.index === null ? prev : { index: null, key: prev.key };
    });
  }, [pathname]);

  const routeIndex = isAccountPage
    ? ACCOUNT_NAV_INDEX
    : isReportsPage
      ? REPORTS_NAV_INDEX
      : isFalkPage
        ? FALK_NAV_INDEX
        : isPricesPage
          ? PRICES_NAV_INDEX
          : isHomePage
            ? HOME_NAV_INDEX
            : null;
  const highlightedIndex = expanding.index ?? routeIndex ?? active;

  return (
    <>
      <nav className="fixed bottom-0 left-1/2 z-50 h-[76px] w-full -translate-x-1/2 overflow-hidden bg-[#f0f1f3cf] p-[9px] backdrop-blur-xl backdrop-saturate-150 sm:bottom-4 sm:h-20 sm:w-[450px] sm:rounded-[40px]">
        <ul className="relative flex h-full items-stretch">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 z-0 rounded-full border border-[#002623]/10 bg-white shadow-sm transition-[width,right] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              width: `${(NAV_ACTIVE_GROW / NAV_GROW_TOTAL) * 100}%`,
              right: `${(highlightedIndex * NAV_INACTIVE_GROW / NAV_GROW_TOTAL) * 100}%`,
            }}
          />
          {MOBILE_NAV.map(({ label, icon: Icon, href, action }, i) => {
            const isActive =
              action === "account"
                ? isAccountPage
                : action === "reports"
                  ? isReportsPage
                  : action === "falk"
                    ? isFalkPage
                    : label === "الأسعار"
                      ? isPricesPage
                      : label === "الرئيسية"
                        ? isHomePage
                        : !isAccountPage && !isReportsPage && !isFalkPage && !isPricesPage && active === i;
            const itemClass = "group flex h-full w-full cursor-pointer flex-col items-center justify-center gap-0 sm:gap-1";
            const isHighlighted = expanding.index === i || (isActive && expanding.index === null);
            const playExpand = () => {
              setExpanding((prev) => ({ index: i, key: prev.key + 1 }));
            };

            return (
              <li
                key={label}
                className="relative z-10 flex min-w-0 overflow-x-clip transition-[flex-grow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  flexGrow: i === highlightedIndex ? NAV_ACTIVE_GROW : NAV_INACTIVE_GROW,
                  flexBasis: 0,
                  transitionTimingFunction: NAV_PILL_EASE,
                }}
              >
                {action === "account" ? (
                  <button
                    type="button"
                    onClick={() => {
                      playExpand();
                      setAccountOpen(true);
                    }}
                    className={`${itemClass} cursor-pointer`}
                  >
                    <MobileNavItem icon={Icon} label={label} isActive={isHighlighted} FilledIcon={FilledMenuIcon} />
                  </button>
                ) : action === "reports" ? (
                  <button
                    type="button"
                    onClick={() => {
                      playExpand();
                      if (isLoggedIn) {
                        setActive(i);
                        router.push(href);
                        return;
                      }
                      setReportsOpen(true);
                    }}
                    className={`${itemClass} cursor-pointer`}
                  >
                    <MobileNavItem icon={Icon} label={label} isActive={isHighlighted} FilledIcon={FilledFileTextIcon} />
                  </button>
                ) : action === "falk" ? (
                  <button
                    type="button"
                    disabled={falkChecking}
                    onClick={async () => {
                      playExpand();
                      if (!isLoggedIn) {
                        setFalkLoginOpen(true);
                        return;
                      }

                      if (falkAccess) {
                        openFalkFromAccess({ ok: true, ...falkAccess });
                        return;
                      }

                      setFalkChecking(true);
                      const access = await loadFalkAccess();
                      setFalkChecking(false);
                      openFalkFromAccess(access);
                    }}
                    className={`${itemClass} cursor-pointer disabled:opacity-70`}
                  >
                    <MobileNavItem
                      icon={falkChecking ? Loader2 : Icon}
                      label={label}
                      isActive={isHighlighted}
                      spinning={falkChecking}
                      FilledIcon={FilledHandshakeIcon}
                    />
                  </button>
                ) : label === "الأسعار" ? (
                  <button
                    type="button"
                    onClick={() => {
                      // Only highlight after landing on /prices (successful بحث).
                      // Login has no CarModelSearch mounted — land on home with the drawer open.
                      if (pathname === "/login" || pathname.startsWith("/login/")) {
                        router.push("/?openSearch=purchaseInspection");
                        return;
                      }
                      openPriceDrawer();
                    }}
                    className={`${itemClass} cursor-pointer`}
                  >
                    <MobileNavItem icon={Icon} label={label} isActive={isHighlighted} FilledIcon={FilledRiyalIcon} />
                  </button>
                ) : (
                  <Link
                    href={href}
                    onClick={() => {
                      playExpand();
                      setActive(i);
                    }}
                    className={itemClass}
                  >
                    <MobileNavItem icon={Icon} label={label} isActive={isHighlighted} FilledIcon={FilledHomeIcon} />
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <Drawer
        open={accountOpen}
        onOpenChange={(open) => {
          setAccountOpen(open);
          if (!open) {
            setOrdersOpen(false);
            setContactOpen(false);
            clearAccountExpandIfNeeded();
          }
        }}
        showSwipeHandle
      >
        <DrawerContent className="sm:w-[450px] sm:[--drawer-content-width:450px] sm:data-[swipe-axis=y]:inset-x-0 sm:mx-auto">
          <DrawerHeader className="text-right md:text-right">
            <DrawerTitle className="font-display text-[#002623]">حسابي</DrawerTitle>
            <DrawerDescription className="sr-only">روابط الحساب والتنقل</DrawerDescription>
          </DrawerHeader>

          <div className="flex flex-col gap-1 p-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
            {ACCOUNT_LINKS.map(({ label, href, icon: Icon, external, action, activatesAccount }) => {
              const itemClass = "flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-[#002623] transition-colors hover:bg-[#428177]/10";

              if (action === "orders" && !isLoggedIn) {
                return (
                  <button key={label} type="button" onClick={() => setOrdersOpen(true)} className={`${itemClass} cursor-pointer`}>
                    <Icon className="h-5 w-5 shrink-0" />
                    <span className="flex-1 text-right text-base font-medium">{label}</span>
                    <ChevronLeft className="h-4 w-4 shrink-0 text-[#757575]" />
                  </button>
                );
              }

              if (action === "contact") {
                return (
                  <button key={label} type="button" onClick={() => setContactOpen(true)} className={`${itemClass} cursor-pointer`}>
                    <Icon className="h-5 w-5 shrink-0" />
                    <span className="flex-1 text-right text-base font-medium">{label}</span>
                    <ChevronLeft className="h-4 w-4 shrink-0 text-[#757575]" />
                  </button>
                );
              }

              return (
                <DrawerClose
                  key={label}
                  nativeButton={false}
                  render={
                    external ? (
                      <a href={href} target="_blank" rel="noreferrer" className={itemClass} />
                    ) : (
                      <Link
                        href={href}
                        className={itemClass}
                        onClick={() => {
                          if (activatesAccount) keepAccountExpand();
                        }}
                      />
                    )
                  }
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <span className="flex-1 text-right text-base font-medium">{label}</span>
                  {external ? <ExternalLink className="h-4 w-4 shrink-0 text-[#757575]" /> : <ChevronLeft className="h-4 w-4 shrink-0 text-[#757575]" />}
                </DrawerClose>
              );
            })}

            {isLoggedIn ? (
              <DrawerClose
                nativeButton
                className="mt-1 flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-3 text-[#002623] transition-colors hover:bg-[#428177]/10"
                onClick={() => {
                  clearAuthCookies();
                  setIsLoggedIn(false);
                  router.refresh();
                  router.push("/");
                }}
              >
                <LogOut className="h-5 w-5 shrink-0" />
                <span className="flex-1 text-right text-base font-medium">تسجيل الخروج</span>
                <ChevronLeft className="h-4 w-4 shrink-0 text-[#757575]" />
              </DrawerClose>
            ) : (
              <DrawerClose
                nativeButton={false}
                render={<Link href="/login" onClick={keepAccountExpand} className="mt-1 flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-[#002623] transition-colors hover:bg-[#428177]/10" />}
              >
                <LogIn className="h-5 w-5 shrink-0" />
                <span className="flex-1 text-right text-base font-medium">تسجيل الدخول</span>
                <ChevronLeft className="h-4 w-4 shrink-0 text-[#757575]" />
              </DrawerClose>
            )}
          </div>

          <LoginRequiredDrawer
            open={ordersOpen}
            onOpenChange={setOrdersOpen}
            title="طلباتي"
            description="سجّل دخولك لعرض طلباتك"
            from="/orders"
            onBeforeNavigate={() => {
              keepAccountExpand();
              setAccountOpen(false);
            }}
          />

          <Drawer open={contactOpen} onOpenChange={setContactOpen} showSwipeHandle>
            <DrawerContent className="sm:w-[450px] sm:[--drawer-content-width:450px] sm:data-[swipe-axis=y]:inset-x-0 sm:mx-auto">
              <DrawerHeader className="text-right md:text-right">
                <DrawerTitle className="font-display text-[#002623]">اتصل بنا</DrawerTitle>
                <DrawerDescription className="sr-only">اختر طريقة التواصل</DrawerDescription>
              </DrawerHeader>

              <div className="flex flex-col gap-1 p-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
                <DrawerClose
                  nativeButton={false}
                  render={
                    <a
                      href={`tel:${CONTACT_PHONE}`}
                      className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-[#002623] transition-colors hover:bg-[#428177]/10"
                    />
                  }
                >
                  <Phone className="h-5 w-5 shrink-0" />
                  <span className="flex-1 text-right text-base font-medium">مكالمة</span>
                  <ChevronLeft className="h-4 w-4 shrink-0 text-[#757575]" />
                </DrawerClose>
                <DrawerClose
                  nativeButton={false}
                  render={
                    <a
                      href={WHATSAPP_HREF}
                      target="_blank"
                      rel="noreferrer"
                      className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-[#002623] transition-colors hover:bg-[#428177]/10"
                    />
                  }
                >
                  <WhatsAppIcon className="h-5 w-5 shrink-0 text-[#25d366]" />
                  <span className="flex-1 text-right text-base font-medium">واتساب</span>
                  <ChevronLeft className="h-4 w-4 shrink-0 text-[#757575]" />
                </DrawerClose>
              </div>
            </DrawerContent>
          </Drawer>
        </DrawerContent>
      </Drawer>

      <LoginRequiredDrawer
        open={reportsOpen}
        onOpenChange={(open) => {
          setReportsOpen(open);
          if (!open) clearReportsExpandIfNeeded();
        }}
        title="تقاريري"
        description="سجّل دخولك لعرض تقارير الفحص الخاصة بك"
        from="/reports"
      />

      <LoginRequiredDrawer
        open={falkLoginOpen}
        onOpenChange={(open) => {
          setFalkLoginOpen(open);
          if (!open) clearFalkExpandIfNeeded();
        }}
        title="'فالك' للتسويق بالعمولة"
        from="/falk"
      >
        <div className="space-y-3 px-4 pt-3 text-right text-[15px] leading-relaxed text-[#757575]">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-[#174545]/10">
            <Handshake className="h-7 w-7 text-[#174545]" />
          </span>
          <p>
            برنامج &apos;فالك&apos; للتسويق بالعمولة هو منصة تتيح لك كمسوق فرصة ربح المال بسهولة من خلال الترويج لخدمات مركز كاشف لفحص السيارات عبر الإنترنت او من خلال التوصية المباشرة لدوائر المعارف والأصدقاء والمقربين.
          </p>
          <p>
            من خلال الانضمام إلى البرنامج، تحصل على &apos;كود&apos; تسويقي خاص بك للترويج لمنتجات الفحص، وعندما يقوم الأشخاص بزيارة مراكز كاشف لفحص السيارت والحصول على احد منتجات الفحص عبر &apos;الكود&apos;، تكسب عمولة على كل عملية فحص.
          </p>
          <p>انضم إلى &apos;فالك&apos; اليوم وابدأ رحلتك في عالم التسويق بالعمولة. وفالك التوفيق!</p>
        </div>
      </LoginRequiredDrawer>

      <FalkSoonDrawer
        open={falkSoonOpen}
        onOpenChange={(open) => {
          setFalkSoonOpen(open);
          if (!open) clearFalkExpandIfNeeded();
        }}
      />

      <FalkAcceptTermsDrawer
        open={falkTermsOpen}
        onOpenChange={(open) => {
          setFalkTermsOpen(open);
          if (!open) clearFalkExpandIfNeeded();
        }}
        onAccepted={() => {
          const next = { exists: true, isAcceptTerms: true };
          setFalkAccess(next);
          falkAccessPromiseRef.current = Promise.resolve({ ok: true, ...next });
          setActive(FALK_NAV_INDEX);
          router.push("/falk");
        }}
      />
    </>
  );
}
