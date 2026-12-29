
import { redirect } from "next/navigation"
import { createClient } from "@/lib/server"
import { logout } from "../service/auth"
import { listRequests } from "../service/requests"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { listEquipment } from "../service/equipments"
import { NewRequestDialog } from "./new-request-dialog"
import { RequestList, RequestRow } from "./request-list"
import { LogOutButton } from "../components/log-out-button"
import { ClipboardList, Package, Clock3, ArrowUpRight } from "lucide-react"

export default async function EmployeePage() {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getClaims()
  if (!auth) redirect("/login")

  const { data: profile } = await supabase
    .from("profiles").select("name, role, deleted_at")
    .eq("id", auth.claims.sub).single()
  if (!profile || profile.deleted_at) redirect("/login")
  if (profile.role === "admin") redirect("/admin")

  const requests = (await listRequests()) as unknown as RequestRow[]
  const equipment = await listEquipment()
  const holding = requests.filter((r) => r.status === "approved")
  const pending = requests.filter((r) => r.status === "pending")

  return (
    <main className="min-h-screen bg-slate-50/70">
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">

        {/* Header */}
        <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p className="text-sm font-medium text-blue-600">
              EMPLOYEE PORTAL
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Welcome back, {profile.name}
            </h1>
            <p className="text-sm text-slate-500">
              Manage your equipment requests and track their status.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <NewRequestDialog equipment={equipment} />
            <form action={logout}>
              <LogOutButton />
            </form>
          </div>
        </header>

        {/* Summary */}
        <section className="space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Overview
            </h2>
            <p className="text-sm text-slate-500">
              A quick look at your equipment activity.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

            <Card className="border-slate-200 shadow-sm transition-shadow hover:shadow-md">
              <CardContent className="flex items-center justify-between p-5">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-slate-500">
                    Pending requests
                  </p>
                  <p className="text-3xl font-bold tracking-tight text-slate-900">
                    {pending.length}
                  </p>
                  <p className="text-xs text-slate-400">
                    Awaiting administrator review
                  </p>
                </div>
                <div className="rounded-xl bg-amber-50 p-3">
                  <Clock3 className="h-6 w-6 text-amber-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm transition-shadow hover:shadow-md">
              <CardContent className="flex items-center justify-between p-5">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-slate-500">
                    Currently holding
                  </p>
                  <p className="text-3xl font-bold tracking-tight text-slate-900">
                    {holding.length}
                  </p>
                  <p className="text-xs text-slate-400">
                    Approved equipment requests
                  </p>
                </div>
                <div className="rounded-xl bg-blue-50 p-3">
                  <Package className="h-6 w-6 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm transition-shadow hover:shadow-md sm:col-span-2 lg:col-span-1">
              <CardContent className="flex items-center justify-between p-5">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-slate-500">
                    Total requests
                  </p>
                  <p className="text-3xl font-bold tracking-tight text-slate-900">
                    {requests.length}
                  </p>
                  <p className="text-xs text-slate-400">
                    All submitted requests
                  </p>
                </div>
                <div className="rounded-xl bg-indigo-50 p-3">
                  <ClipboardList className="h-6 w-6 text-indigo-600" />
                </div>
              </CardContent>
            </Card>

          </div>
        </section>

        {/* Currently holding */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">
                Currently holding
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Equipment from your approved requests.
              </p>
            </div>
            <div className="rounded-lg bg-blue-50 p-2">
              <Package className="h-5 w-5 text-blue-600" />
            </div>
          </div>

          {holding.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center">
              <Package className="mx-auto mb-2 h-7 w-7 text-slate-300" />
              <p className="text-sm font-medium text-slate-600">
                No equipment currently assigned
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Approved equipment requests will appear here.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {holding.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 transition-colors hover:bg-slate-50"
                >
                  <div className="rounded-lg bg-blue-50 p-2.5">
                    <Package className="h-4 w-4 text-blue-600" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-800">
                      {r.equipment?.name ?? "Removed item"}
                    </p>
                    <p className="text-xs text-slate-500">
                      Quantity: {r.quantity}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-300" />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Request history */}
        <section className="space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Request history
            </h2>
            <p className="text-sm text-slate-500">
              View and manage all your submitted equipment requests.
            </p>
          </div>

          <RequestList requests={requests} />
        </section>

      </div>
    </main>
  )
}
