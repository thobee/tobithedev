import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import Contact from './components/Contact';
import Footer from './components/Footer';
import Graffiti from './components/Graffiti';
import Header from './components/Header';
import Blog from './pages/Blog';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import Post from './pages/Post';
import Project from './pages/Project';
import Projects from './pages/Projects';
import Tools from './pages/Tools';

const Admin = lazy(() => import('./admin/Admin'));

/** Goes to the #section in the address, or to the top on a new page. */
function ScrollToPlace() {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash, key]);
  return null;
}

const PublicSite = () => (
  <>
    <a className="skip" href="#main">Skip to content</a>
    <Header />
    <main id="main"><Outlet /></main>
    <Contact />
    <Graffiti />
    <Footer />
  </>
);

const App = () => (
  <BrowserRouter>
    <ScrollToPlace />
    <Suspense fallback={null}>
      <Routes>
        <Route element={<PublicSite />}>
          <Route path="/" element={<Home />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:slug" element={<Project />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<Post />} />
          <Route path="/tools" element={<Tools />} />
          <Route path="/skills" element={<Navigate to="/tools" replace />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </Suspense>
  </BrowserRouter>
);

export default App;
