import { useState, type FormEvent } from 'react'
import { Eye, EyeOff, Loader2, Lock, Mail, User } from 'lucide-react'
import { AppLogo, Button, Icon, Input, Label } from '@/components/atoms'
import { AuthLayout } from '@/components/templates'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { extractApiErrorMessage } from '@/services'

interface AuthPageProps {
  onLogin: (email: string, password: string) => Promise<void>
  onRegister: (fullName: string, email: string, password: string) => Promise<void>
  externalError?: string | null
}

export function AuthPage({ onLogin, onRegister, externalError }: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const displayError = error ?? externalError ?? null

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)

    if (!email.trim() || !email.includes('@')) {
      setError('Vui lòng nhập địa chỉ email hợp lệ.')
      return
    }

    if (password.length < 6) {
      setError('Mật khẩu cần tối thiểu 6 ký tự.')
      return
    }

    if (mode === 'register' && !fullName.trim()) {
      setError('Vui lòng nhập họ và tên.')
      return
    }

    setSubmitting(true)
    try {
      if (mode === 'register') {
        await onRegister(fullName, email, password)
      } else {
        await onLogin(email, password)
      }
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Đăng nhập thất bại. Vui lòng kiểm tra lại.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout>
      <div className="mb-6 flex justify-center lg:hidden">
        <AppLogo />
      </div>

      <Card className="border-border shadow-none">
        <CardHeader className="space-y-3">
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login')
                setError(null)
              }}
              className={cn(
                'rounded-md py-2 text-sm font-medium transition-colors',
                mode === 'login'
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register')
                setError(null)
              }}
              className={cn(
                'rounded-md py-2 text-sm font-medium transition-colors',
                mode === 'register'
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              Đăng ký
            </button>
          </div>

          <div>
            <CardTitle className="text-xl font-semibold">
              {mode === 'login' ? 'Chào mừng trở lại' : 'Tạo tài khoản mới'}
            </CardTitle>
            <CardDescription className="mt-1">
              {mode === 'login'
                ? 'Đăng nhập để kết nối dữ liệu ví tiền và ngân sách của bạn.'
                : 'Khởi tạo sổ chi tiêu cá nhân trên máy chủ bảo mật.'}
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            {mode === 'register' && (
              <div className="space-y-1.5">
                <Label htmlFor="auth-fullname">Họ và tên</Label>
                <div className="relative">
                  <Icon
                    icon={User}
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    id="auth-fullname"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nguyễn Hoàng Minh"
                    className="pl-9"
                    disabled={submitting}
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="auth-email">Email</Label>
              <div className="relative">
                <Icon
                  icon={Mail}
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="pl-9"
                  disabled={submitting}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="auth-password">Mật khẩu</Label>
              <div className="relative">
                <Icon
                  icon={Lock}
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Tối thiểu 6 ký tự"
                  className="px-9"
                  disabled={submitting}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <Icon icon={showPassword ? EyeOff : Eye} className="size-4" />
                </button>
              </div>
            </div>

            {displayError && (
              <p className="rounded-md bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
                {displayError}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting && <Icon icon={Loader2} className="animate-spin" />}
              {mode === 'login' ? 'Đăng nhập vào sổ chi tiêu' : 'Đăng ký tài khoản'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </AuthLayout>
  )
}
