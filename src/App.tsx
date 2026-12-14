import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { AnimatePresence, motion } from 'motion/react';
import { auth, testConnection } from './lib/firebase';
import {
  DEFAULT_BRANCHES,
  DEFAULT_GALLERY,
  DEFAULT_NOTICES,
  DEFAULT_SITE_CONFIG,
  DEFAULT_STAFF_PUBLIC,
} from './data/defaultData';
import {
  fetchBranches,
  fetchGallery,
  fetchNotices,
  fetchSiteConfig,
  fetchStaffPublic,
  syncOrFetchUserAccount,
} from './services/collegeService';
import type {
  Branch,
  GalleryItem,
  Notice,
  PublicPage,
  SiteConfig,
  StaffPublic,
  UserAccount,
} from './types/college';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AboutView, HomeView } from './components/PublicHomeAndAbout';
import {
  AdmissionsContactView,
  GalleryView,
  LocationsView,
} from './components/PublicGalleryLocationsAdmissions';
import { PortalLogin } from './components/PortalLogin';
import { PortalShell } from './components/PortalShell';
import { GuestExplorerView } from './components/GuestExplorerView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StartupSplash } from './components/StartupSplash';
import { PublicSectionsView } from './components/PublicSectionsView';

export default function App() {
  const [activePage, setActivePage] = useState<PublicPage>('home');
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [branches, setBranches] = useState<Branch[]>(DEFAULT_BRANCHES);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY);
  const [notices, setNotices] = useState<Notice[]>(DEFAULT_NOTICES);
  const [staffPublic, setStaffPublic] = useState<StaffPublic[]>(DEFAULT_STAFF_PUBLIC);

  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [portalUser, setPortalUser] = useState<UserAccount | null>(null);
  const [guestMode, setGuestMode] = useState(false);

  const isPortalSignedIn = Boolean(portalUser);

  const loadPublicContent = useCallback(async () => {
    const [cfg, br, gal, nots, stf] = await Promise.all([
      fetchSiteConfig(),
      fetchBranches(),
      fetchGallery(),
      fetchNotices(),
      fetchStaffPublic(),
    ]);
    setSiteConfig(cfg);
    setBranches(br);
    setGallery(gal);
    setNotices(nots);
    setStaffPublic(stf);
  }, []);

  useEffect(() => {
    testConnection();
    loadPublicContent();

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser && fbUser.email) {
        try {
          const synced = await syncOrFetchUserAccount(
            fbUser.uid,
            fbUser.email,
            fbUser.displayName || fbUser.email,
          );
          setPortalUser(synced);
          if (synced) {
            setGuestMode(false);
          }
        } catch (err) {
          console.error('Failed syncing user account:', err);
          setPortalUser(null);
        }
      } else {
        setPortalUser(null);
      }
      setAuthReady(true);
    });
    return unsub;
  }, [loadPublicContent]);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [activePage, guestMode, isPortalSignedIn]);

  const navigateToPage = useCallback((page: PublicPage) => {
    setActivePage(page);
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, []);

  const enterGuestMode = useCallback(() => {
    setGuestMode(true);
    setActivePage('portal');
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, []);

  return (
    <ErrorBoundary>
      <StartupSplash />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="bg-concordia-canvas flex min-h-screen flex-col text-[#111827]"
      >
        <Navbar
          activePage={activePage}
          onNavigate={navigateToPage}
          portalUser={portalUser}
          guestMode={guestMode}
          onEnterGuest={() => setGuestMode(true)}
        />

        {guestMode && !portalUser && (
          <div className="no-print border-b border-[#D94E1F]/20 bg-[#FFF4EE] px-4 py-2 text-center text-xs text-[#9A3412]">
            <span className="font-semibold">Guest Preview Mode:</span> You can browse all public pages, campus details, gallery &amp; About sections. Classrooms and private portals are locked.{' '}
            <button
              type="button"
              onClick={() => {
                setGuestMode(false);
                navigateToPage('portal');
              }}
              className="ml-2 font-bold text-[#D94E1F] underline hover:text-[#9A3412]"
            >
              Sign In Instead
            </button>
          </div>
        )}

        <div className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              {activePage === 'home' && (
                <HomeView
                  config={siteConfig}
                  notices={notices}
                  onNavigate={navigateToPage}
                  onExploreAsGuest={enterGuestMode}
                />
              )}

              {activePage === 'about' && (
                <AboutView
                  config={siteConfig}
                  staffPublic={staffPublic}
                  onNavigate={navigateToPage}
                />
              )}

              {activePage === 'sections' && (
                <PublicSectionsView
                  portalUser={portalUser}
                  firebaseUser={firebaseUser}
                  guestMode={guestMode}
                  onNavigate={navigateToPage}
                  onAuthenticated={(account) => {
                    setGuestMode(false);
                    setPortalUser(account);
                  }}
                  onExploreAsGuest={() => {
                    setGuestMode(true);
                    navigateToPage('portal');
                  }}
                />
              )}

              {activePage === 'gallery' && <GalleryView items={gallery} />}

              {activePage === 'locations' && <LocationsView branches={branches} />}

              {activePage === 'admissions' && (
                <AdmissionsContactView
                  config={siteConfig}
                  branches={branches}
                  firebaseUser={firebaseUser}
                />
              )}

              {activePage === 'portal' && (
                !authReady ? (
                  <div className="flex min-h-[60vh] items-center justify-center text-sm text-[#6B7280]">
                    Verifying portal session...
                  </div>
                ) : portalUser ? (
                  <PortalShell
                    user={portalUser}
                    config={siteConfig}
                    branches={branches}
                    gallery={gallery}
                    notices={notices}
                    onRefreshPublic={loadPublicContent}
                    onNavigatePublic={navigateToPage}
                    onSignedOut={() => {
                      setPortalUser(null);
                      navigateToPage('home');
                    }}
                  />
                ) : guestMode ? (
                  <GuestExplorerView
                    config={siteConfig}
                    branches={branches}
                    gallery={gallery}
                    notices={notices}
                    onNavigate={navigateToPage}
                    onExitGuestToSignIn={() => setGuestMode(false)}
                  />
                ) : (
                  <PortalLogin
                    firebaseUid={firebaseUser?.uid || null}
                    firebaseEmail={firebaseUser?.email || null}
                    firebaseDisplayName={firebaseUser?.displayName || null}
                    onAuthenticated={(account) => {
                      setGuestMode(false);
                      setPortalUser(account);
                    }}
                    onExploreAsGuest={() => setGuestMode(true)}
                  />
                )
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <Footer config={siteConfig} onNavigate={navigateToPage} />
      </motion.div>
    </ErrorBoundary>
  );
}
