import { createRootRoute, Outlet, Link } from '@tanstack/react-router'

export const Route = createRootRoute({
  component: () => (
    <div>
      <header style={{ padding: '1rem', borderBottom: '1px solid #333', display: 'flex', justifyContent: 'space-between' }}>
        <h1>Rhythmic Foundation Studio</h1>
        <nav>
          <Link to="/" style={{ marginRight: '1rem' }}>Studio</Link>
          <Link to="/about">About</Link>
        </nav>
      </header>
      <Outlet />
    </div>
  ),
})
