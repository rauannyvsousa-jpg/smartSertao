import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";

export default function ResetPassword() {
  const urlParams = new URLSearchParams(window.location.search);
  const resetToken = urlParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) { setError("As senhas não coincidem"); return; }
    setLoading(true); setError("");
    try {
      await base44.auth.resetPassword({ resetToken, newPassword: password });
      window.location.href = "/login";
    } catch (err) { setError(err.message || "Erro ao redefinir senha"); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-6">
        <h1 className="text-2xl font-bold text-center">Nova Senha</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <p className="text-destructive text-sm text-center bg-destructive/10 p-3 rounded-lg">{error}</p>}
          <Input type="password" placeholder="Nova senha" value={password} onChange={(e) => setPassword(e.target.value)} className="text-lg py-6" required />
          <Input type="password" placeholder="Confirmar nova senha" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="text-lg py-6" required />
          <Button type="submit" size="lg" className="w-full text-lg py-6" disabled={loading}>
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Redefinir Senha"}
          </Button>
        </form>
      </div>
    </div>
  );
}