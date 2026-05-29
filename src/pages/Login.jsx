import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import { loginUser } from "../firebase/auth";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await loginUser(email, password);
      window.location.href = "/";
    } catch (err) {
      setError(err.message || "Erro ao entrar. Verifique suas credenciais.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center">
          <img
            src="/img/sslogo.png"
            alt="Smart Sertão"
            className="h-24 w-24 object-contain mx-auto mb-2"
          />

          <h1 className="text-2xl font-bold">
            Smart Sertão
          </h1>

          <p className="text-muted-foreground mt-1">
            Entre na sua conta
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">

          {error && (
            <p className="text-destructive text-sm text-center bg-destructive/10 p-3 rounded-lg">
              {error}
            </p>
          )}

          <Input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="text-lg py-6"
            required
          />

          <Input
            type="password"
            placeholder="Senha"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="text-lg py-6"
            required
          />

          <Button
            type="submit"
            size="lg"
            className="w-full text-lg py-6"
            disabled={loading}
          >
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              "Entrar"
            )}
          </Button>
        </form>

        <div className="text-center space-y-2">
          <a
            to="/forgot-password"
            className="text-sm text-primary hover:underline"
          >
            Esqueceu a senha?
          </a>

          <p className="text-sm text-muted-foreground">
            Não tem conta?{" "}

            <a
              to="/register"
              className="text-primary hover:underline font-medium"
            >
              Cadastre-se
            </a>
          </p>
        </div>

      </div>
    </div>
  );
}