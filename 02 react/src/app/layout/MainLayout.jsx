import { NavLink, Outlet } from 'react-router-dom'

const menus = [
  { to: '/samples/item', label: '재고 조회 (표준 화면)' },
  { to: '/samples/popup-guide', label: '팝업 사용법' },
]

export function MainLayout() {
  return (
    <div className="layout">
      <header className="layout-header">
        <span className="logo">React Sample</span>
      </header>
      <div className="layout-body">
        <nav className="layout-nav">
          {menus.map((m) => (
            <NavLink key={m.to} to={m.to} end className={({ isActive }) => (isActive ? 'active' : undefined)}>
              {m.label}
            </NavLink>
          ))}
        </nav>
        <main className="layout-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
