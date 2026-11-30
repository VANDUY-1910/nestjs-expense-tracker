import type { ReactNode } from 'react'
import { ShieldCheck } from 'lucide-react'
import { AppLogo, Icon } from '@/components/atoms'

interface AuthLayoutProps {
  children: ReactNode
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-12">
      <section className="relative hidden flex-col justify-between bg-[#0f172a] p-10 text-slate-100 lg:col-span-5 lg:flex">
        <AppLogo
          title="Sổ Chi Tiêu"
          subtitle="Quản lý dòng tiền cá nhân"
          className="[&_span]:text-white [&_span:last-child]:text-slate-400"
        />

        <div className="space-y-6">
          <div className="space-y-3">
            <h2 className="text-3xl font-semibold tracking-tight text-white">
              Theo dõi từng đồng thu chi rõ ràng, minh bạch.
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-slate-300">
              Kiểm soát số dư đa ví, phân tích cơ cấu chi tiêu theo danh mục và nhận cảnh báo sớm
              khi ngân sách chạm ngưỡng 80%.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Tổng quan mẫu · Tháng 11</span>
              <span className="text-emerald-400">Đồng bộ ví tự động</span>
            </div>
            <p className="mt-2 text-2xl font-semibold text-white tabular-nums">
              61.190.000 ₫
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-800 pt-3 text-xs">
              <div>
                <span className="text-slate-400">Thu nhập</span>
                <p className="mt-0.5 font-semibold text-emerald-400 tabular-nums">
                  +34.500.000 ₫
                </p>
              </div>
              <div>
                <span className="text-slate-400">Chi tiêu</span>
                <p className="mt-0.5 font-semibold text-rose-400 tabular-nums">
                  -18.420.000 ₫
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Icon icon={ShieldCheck} className="size-4 text-emerald-400" />
          <span>Dữ liệu được bảo vệ bằng xác thực JWT & tách biệt theo tài khoản.</span>
        </div>
      </section>

      <main className="flex items-center justify-center px-4 py-10 sm:px-6 lg:col-span-7">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  )
}
