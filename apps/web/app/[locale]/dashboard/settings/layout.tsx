import { SettingsSidebar } from '@/components/settings/sidebar'
import {
  SidebarProvider,
  SidebarInset,
} from '@workspace/ui/components/sidebar'

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <SidebarProvider
      style={
        {
          '--sidebar-width': 'calc(var(--spacing) * 36)',
          '--header-height': 'calc(var(--spacing) * 6)',
          '--sidebar': 'var(--background)',
        } as React.CSSProperties
      }
    >
      <SettingsSidebar variant="sidebar" />
      <SidebarInset>
        <div className="p-3">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}
