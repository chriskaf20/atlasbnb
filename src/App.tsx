import { useEffect } from 'react'
import { BrowserRouter, MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { StoreProvider, useStore } from './store'
import { Header, Footer } from './ui'
import {
  Home,
  SearchPage,
  Room,
  Book,
  Trips,
  TripDetail,
  Wishlists,
  WishlistDetail,
  NotFound,
} from './pages_guest'
import {
  Inbox,
  Profile,
  Account,
  AccountSection,
  Help,
  HelpArticle,
  About,
  AuthModal,
  SaveModal,
  Toast,
} from './pages_other'
import { HostLanding, NewListing, HostToday, HostListings, HostCalendar } from './pages_host'

// Aperçu publié : routeur en mémoire (le cadre de prévisualisation ne gère pas les URL). En production : BrowserRouter.
const Router =
  import.meta.env.MODE === 'memory' || import.meta.env.VITE_MEMORY ? MemoryRouter : BrowserRouter

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}
function Shell() {
  const { pathname } = useLocation()
  const { setAuthOpen } = useStore()
  // Changer de page (ex. bouton « Retour » du navigateur) ferme la connexion et abandonne l'action qui l'avait demandée.
  useEffect(() => {
    setAuthOpen(false)
  }, [pathname, setAuthOpen])
  const bare = pathname.startsWith('/host/new') || pathname.startsWith('/host/edit')
  const noFooter =
    bare ||
    pathname.startsWith('/s') ||
    pathname.startsWith('/inbox') ||
    pathname.startsWith('/wishlists/') ||
    pathname.startsWith('/hosting/calendar')
  return (
    <>
      <ScrollTop />
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/s" element={<SearchPage />} />
        <Route path="/rooms/:id" element={<Room />} />
        <Route path="/book/:id" element={<Book />} />
        <Route path="/trips" element={<Trips />} />
        <Route path="/trips/:id" element={<TripDetail />} />
        <Route path="/wishlists" element={<Wishlists />} />
        <Route path="/wishlists/:id" element={<WishlistDetail />} />
        <Route path="/inbox" element={<Inbox />} />
        <Route path="/users/:id" element={<Profile />} />
        <Route path="/account" element={<Account />} />
        <Route path="/account/:section" element={<AccountSection />} />
        <Route path="/help" element={<Help />} />
        <Route path="/help/:id" element={<HelpArticle />} />
        <Route path="/about" element={<About />} />
        <Route path="/host" element={<HostLanding />} />
        <Route path="/host/new" element={<NewListing />} />
        <Route path="/host/edit/:id" element={<NewListing />} />
        <Route path="/hosting" element={<HostToday />} />
        <Route path="/hosting/listings" element={<HostListings />} />
        <Route path="/hosting/calendar" element={<HostCalendar />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      {!noFooter && <Footer />}
      <AuthModal />
      <SaveModal />
      <Toast />
    </>
  )
}

export function App() {
  return (
    <StoreProvider>
      <Router>
        <Shell />
      </Router>
    </StoreProvider>
  )
}
