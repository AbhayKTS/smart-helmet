import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

const Dashboard = React.lazy(() => import('./pages/Dashboard'));
const Admin = React.lazy(() => import('./pages/Admin'));

function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground font-sans tracking-tight">
      <header className="bg-black/60 backdrop-blur-xl border-b border-primary/20 py-5 px-8 fixed w-full top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4 group">
            <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center border border-primary/30 group-hover:border-primary/60 transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)]">
              <span className="text-primary text-xl animate-pulse">⛑️</span>
            </div>
            <h1 className="text-2xl font-black font-cinzel text-transparent bg-clip-text bg-gradient-to-r from-primary via-foreground to-secondary tracking-[0.2em]">
              HELMET.OS
            </h1>
          </div>
          <nav className="flex gap-2 items-center bg-black/40 p-1 rounded-2xl border border-white/5">
            <Link to="/" className="px-6 py-2 hover:bg-primary/10 rounded-xl transition-all font-bold text-[10px] tracking-[0.3em] uppercase text-gray-400 hover:text-primary">Dashboard</Link>
            <Link to="/admin" className="px-6 py-2 hover:bg-rank-ss/10 rounded-xl transition-all font-bold text-[10px] tracking-[0.3em] uppercase text-gray-400 hover:text-rank-ss">Admin</Link>
          </nav>
        </div>
      </header>
      <main className="flex-1 w-full max-w-7xl mx-auto mt-24 p-6 mb-10">
        <React.Suspense fallback={
          <div className="flex h-[60vh] items-center justify-center">
            <div className="w-16 h-16 border-4 border-red-500/10 border-t-red-500 rounded-full animate-spin" />
          </div>
        }>
          {children}
        </React.Suspense>
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
