import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header';
import CtaBanner from './components/CtaBanner';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import ComingSoonPage from './pages/ComingSoonPage';
/* Solutions is hidden for now — restore this import with the route below. */
// import ModulesPage from './pages/ModulesPage';
/* Standalone platform page is hidden — restore this import with its route. */
// import PlatformPage from './pages/PlatformPage';
import PricingPage from './pages/PricingPage';
import ProductPage from './pages/ProductPage';
import IndustryEducationPage from './pages/IndustryEducationPage';
import IndustryCorporatePage from './pages/IndustryCorporatePage';
import IndustryStaffingPage from './pages/IndustryStaffingPage';
import NotFoundPage from './pages/NotFoundPage';
import SiteJsonLd from './components/SiteJsonLd';
import AnalyticsTracker from './components/AnalyticsTracker';
import CookieBanner from './components/CookieBanner';
import AiSummary from './components/AiSummary';

/* Loaded only when someone opens the CV checker, so it adds nothing to the other pages. */
const CvCheckerPage = lazy(() => import('./pages/cv/CvCheckerPage'));
/* Blog pages load only when someone opens the blog. */
const BlogPage = lazy(() => import('./pages/blog/BlogPage'));
const BlogPostPage = lazy(() => import('./pages/blog/BlogPostPage'));

/* Scrolls to top on route change, or to the anchor when a hash is present
   (makes cross-page links like /#modules work). */
function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }

    /* A newly-mounted page's images/fonts can still be settling layout height
       right at commit time; a tick lets that finish before we measure the
       target's position. */
    /* getElementById, not querySelector: auth providers return to the page with a
       token in the hash (#access_token=…), which isn't a valid CSS selector. */
    const timer = window.setTimeout(() => {
      let id = hash.slice(1);
      try {
        id = decodeURIComponent(id);
      } catch {
        /* keep the raw value */
      }
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);

    return () => window.clearTimeout(timer);
  }, [pathname, hash]);

  return null;
}

export default function App() {
  return (
    <Router>
      <div className="workintel-app">
        <ScrollManager />
        <AnalyticsTracker />
        <SiteJsonLd />
        <Header />
        <main>
          <Suspense fallback={null}>
          <Routes>
            {/* The index is what the navbar's "Platform" item points to. */}
            <Route path="/" element={<HomePage />} />
            {/* Standalone platform page hidden — restore with:
                <Route path="/platform" element={<PlatformPage />} /> */}
            {/* Hidden for now — un-comment to bring the solution page back.
                <Route path="/solution" element={<ModulesPage />} /> */}
            <Route path="/WiTalents" element={<ProductPage productId="WiTalents" />} />
            <Route path="/WiPeople" element={<ProductPage productId="WiPeople" />} />
            <Route path="/WiGrow" element={<ProductPage productId="WiGrow" />} />
            <Route path="/WiPerform" element={<ProductPage productId="WiPerform" />} />
            <Route path="/WiSales" element={<ProductPage productId="WiSales" />} />
            <Route path="/WiBooks" element={<ProductPage productId="WiBooks" />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route
              path="/business-login"
              element={<ComingSoonPage title="Business Login Coming Soon" />}
            />
            <Route
              path="/candidate-login"
              element={
                <ComingSoonPage
                  title="Candidate Login Coming Soon"
                  extraAction={{ to: '/cv-checker', label: 'Free CV Checker', trackLocation: 'candidate_login' }}
                />
              }
            />
            <Route
              path="/login"
              element={<ComingSoonPage title="Login Coming Soon" />}
            />
            <Route path="/Institution" element={<IndustryEducationPage />} />
            <Route path="/Corporate" element={<IndustryCorporatePage />} />
            <Route path="/Staffing" element={<IndustryStaffingPage />} />
            <Route
              path="/community"
              element={<ComingSoonPage title="Community Coming Soon" />}
            />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            {/* Free CV Checker — linked from the footer only. */}
            <Route path="/cv-checker" element={<CvCheckerPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<BlogPostPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          </Suspense>
        </main>

        {/* CTA Banner Above Footer */}
        <CtaBanner />
        
        <Footer />
        <AiSummary />
        <CookieBanner />
      </div>
    </Router>
  );
}
