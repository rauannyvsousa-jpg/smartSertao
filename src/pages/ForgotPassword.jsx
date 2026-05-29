import { useState } from "react";
import { base44 } from "@/api/Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import { Link } from "react-router-dom";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try { await base44.auth.resetPasswordRequest(email); } catch {}
    setSent(true);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-6">
        <h1 className="text-2xl font-bold text-center">Recuperar Senha</h1>
        {sent ? (
          <div className="text-center space-y-4">
            <p className="text-muted-foreground">Se o email estiver cadastrado, você receberá um link para redefinir sua senha.</p>
            <Link to="/login"><Button size="lg" className="w-full text-lg py-6">Voltar ao Login</Button></Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input type="email" placeholder="Seu email" value={email} onChange={(e) => setEmail(e.target.value)} className="text-lg py-6" required />
            <Button type="submit" size="lg" className="w-full text-lg py-6" disabled={loading}>
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Enviar link"}
            </Button>
            <Link to="/login" className="block text-center text-sm text-primary hover:underline">Voltar ao login</Link>
          </form>
        )}
      </div>
    </div>
  );
}