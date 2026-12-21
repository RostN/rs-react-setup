import { NavLink, Outlet } from 'react-router';

export function Layout() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <nav aria-label="Main navigation" className="app-nav">
          <NavLink to="/?page=1" end>
            Catalog
          </NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
