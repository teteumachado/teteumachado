import { DashboardBreadcrumbWrapper } from '@/components/dashboard/breadcrumb-wrapper'
import { Navbar } from '@/components/dashboard/navbar'

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <DashboardBreadcrumbWrapper />
      <main className="flex-1 p-4 lg:p-6">{children}</main>
    </div>
  )
}

export default DashboardLayout
