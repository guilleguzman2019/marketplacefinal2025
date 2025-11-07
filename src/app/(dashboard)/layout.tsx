interface DashboardLayoutProps {
  children: React.ReactNode
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <div className="dashboard-layout">
      {/* Aquí puedes agregar sidebar, navbar del dashboard, etc. */}
      <main className="flex-1">
        {children}
      </main>
    </div>
  )
}