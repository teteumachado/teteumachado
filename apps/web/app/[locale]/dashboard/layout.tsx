import { Navbar } from '@/components/dashboard/navbar'

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 p-4 lg:p-6">{children}</main>
    </div>
  )
}

export default DashboardLayout
