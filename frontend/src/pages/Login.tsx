import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { Eye, EyeOff, Lock, Mail, Building2 } from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

const schema = z.object({
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "Mínimo 6 caracteres"),
});

type FormData = z.infer<typeof schema>;

export default function Login() {
  const { login, user, isLoading } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  if (user) return <Navigate to="/" replace />;

  const onSubmit = async (data: FormData) => {
    setError("");
    try {
      await login(data.email, data.password);
    } catch (e: any) {
      setError(e?.response?.data?.error || "Credenciais inválidas");
    }
  };

  return (
    <div className="min-h-dvh bg-ct-bg flex">
      {/* Left panel — decorative */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 xl:w-3/5 bg-ct-surface border-r border-ct-border p-12 relative overflow-hidden">
        {/* Background texture */}
        <div className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `radial-gradient(circle at 20% 80%, rgba(201,168,76,0.15) 0%, transparent 50%),
                              radial-gradient(circle at 80% 20%, rgba(79,127,250,0.1) 0%, transparent 50%)`,
          }}
        />
        <div className="absolute inset-0"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23C9A84C' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />

        <div className="relative">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-10 h-10 rounded-xl bg-gold-gradient flex items-center justify-center">
              <span className="font-display font-800 text-ct-bg">CT</span>
            </div>
            <div>
              <p className="font-display font-700 text-ct-text">Connections Tree</p>
              <p className="text-xs text-ct-text-muted">CRM Imobiliário</p>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h1 className="font-display font-800 text-5xl xl:text-6xl text-ct-text leading-[1.05] mb-6">
              Gestão imobiliária
              <br />
              <span className="gold-text">de alto padrão.</span>
            </h1>
            <p className="text-ct-text-muted text-lg max-w-md leading-relaxed">
              Do primeiro contato ao contrato assinado. Pipeline completo,
              imóveis, agenda e relatórios em uma plataforma.
            </p>
          </motion.div>
        </div>

        <motion.div
          className="relative grid grid-cols-3 gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          {[
            { label: "Leads ativos", value: "142", color: "text-ct-gold" },
            { label: "Imóveis", value: "38", color: "text-ct-blue" },
            { label: "Conversão", value: "24%", color: "text-ct-green" },
          ].map((stat) => (
            <div key={stat.label} className="ct-card p-4">
              <p className={`font-display font-800 text-3xl ${stat.color}`}>{stat.value}</p>
              <p className="text-xs text-ct-text-muted mt-1">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Right panel — login form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <motion.div
          className="w-full max-w-md"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-10">
            <div className="w-9 h-9 rounded-xl bg-gold-gradient flex items-center justify-center">
              <span className="font-display font-800 text-ct-bg text-sm">CT</span>
            </div>
            <div>
              <p className="font-display font-700 text-ct-text">Connections Tree</p>
              <p className="text-xs text-ct-text-muted">CRM Imobiliário</p>
            </div>
          </div>

          <h2 className="font-display font-700 text-3xl text-ct-text mb-2">Entrar</h2>
          <p className="text-ct-text-muted mb-8">Acesse sua plataforma de gestão</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              label="E-mail"
              type="email"
              placeholder="seu@email.com"
              icon={<Mail size={16} />}
              error={errors.email?.message}
              autoComplete="email"
              {...register("email")}
            />

            <div className="space-y-1.5">
              <label className="ct-label block">Senha</label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ct-text-muted">
                  <Lock size={16} />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className={`ct-input pl-10 pr-10 ${errors.password ? "border-ct-red" : ""}`}
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ct-text-muted hover:text-ct-text transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-ct-red">{errors.password.message}</p>}
            </div>

            {error && (
              <div className="bg-ct-red/10 border border-ct-red/30 rounded-xl px-4 py-3">
                <p className="text-sm text-ct-red">{error}</p>
              </div>
            )}

            <Button type="submit" loading={isLoading} className="w-full py-3 text-base">
              Entrar na plataforma
            </Button>
          </form>

          <p className="mt-8 text-xs text-ct-text-dim text-center">
            Connections Tree CRM • Versão 1.0.0
          </p>
        </motion.div>
      </div>
    </div>
  );
}
