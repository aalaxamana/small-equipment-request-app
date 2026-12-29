
import { redirect } from "next/navigation"
import { createClient } from "@/lib/server"
import { logout } from "../service/auth"
import { listRequests } from "../service/requests"
import { Card, CardContent } from "@/components/ui/card"
import { LogOutButton } from "../components/log-out-button"
import { listEquipment } from "../service/equipments"
import { listProfiles } from "../service/users"
import { EquipmentList } from "./equipment-list"
import { EmployeeList } from "./employee-list"
import { RequestManager } from "./request-manager"
import {
  Package,
  Users,
  ClipboardList,
  Clock,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Ban,
} from "lucide-react"

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getClaims()

  if (!auth) redirect("/login")

  const { data: me } = await supabase
    .from("profiles")
    .select("role, deleted_at")
    .eq("id", auth.claims.sub)
    .single()

  if (!me || me.deleted_at) redirect("/login")
  if (me.role !== "admin") redirect("/employee")

  const [equipment, profiles, requests] = await Promise.all([
    listEquipment(),
    listProfiles(),
    listRequests(),
  ])

  const employees = profiles.filter((p) => p.role === "employee")

  const totalUnits = equipment.reduce(
    (sum, e) => sum + e.total_quantity,
    0
  )

  const statusItems = [
    { label: "Pending", value: "pending", icon: Clock, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "Approved", value: "approved", icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: "Rejected", value: "rejected", icon: XCircle, color: "text-red-600", bg: "bg-red-50" },
    { label: "Returned", value: "returned", icon: RotateCcw, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Cancelled", value: "cancelled", icon: Ban, color: "text-slate-500", bg: "bg-slate-100" },
  ]

  const stats = [
    {
      label: "Total equipment",
      value: totalUnits,
      description: `${equipment.length} equipment types`,
      icon: Package,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Employees",
      value: employees.length,
      description: "Registered employees",
      icon: Users,
      color: "text-violet-600",
      bg: "bg-violet-50",
    },
    {
      label: "Total requests",
      value: requests.length,
      description: "All submitted requests",
      icon: ClipboardList,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
  ]

  return (
    <main className="min-h-screen bg-slate-50/70">
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">

        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-blue-600">
              Equipment Management
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Admin Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage equipment, employees, and requests.
            </p>
          </div>

          <form action={logout}>
            <LogOutButton />
          </form>
        </header>

        {/* Statistics */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon

            return (
              <Card
                key={stat.label}
                className="border-slate-200 shadow-sm transition-shadow hover:shadow-md"
              >
                <CardContent className="flex items-center gap-4 p-5">
                  <div className={`rounded-xl p-3 ${stat.bg}`}>
                    <Icon className={`h-6 w-6 ${stat.color}`} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-500">
                      {stat.label}
                    </p>
                    <p className="mt-1 text-2xl font-bold text-slate-900">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {stat.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </section>

        {/* Request overview */}
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Request Overview
            </h2>
            <p className="text-sm text-slate-500">
              Summary of equipment request statuses.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {statusItems.map((item) => {
              const Icon = item.icon
              const count = requests.filter(
                (r) => r.status === item.value
              ).length

              return (
                <Card
                  key={item.value}
                  className="border-slate-200 shadow-sm"
                >
                  <CardContent className="flex items-center gap-3 p-4">
                    <div className={`rounded-lg p-2 ${item.bg}`}>
                      <Icon className={`h-5 w-5 ${item.color}`} />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-slate-900">
                        {count}
                      </p>
                      <p className="text-xs font-medium text-slate-500">
                        {item.label}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>

        {/* Requests */}
        <RequestManager requests={requests} />

        {/* Equipment */}
        <EquipmentList
          equipment={equipment}
          requests={requests}
        />

        {/* Employees */}
        <EmployeeList
          employees={employees}
          requests={requests}
        />

        <footer className="border-t border-slate-200 py-4 text-center text-xs text-slate-400">
          Equipment Management System
        </footer>
      </div>
    </main>
  )
}
