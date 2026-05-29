import { useState } from "react";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { base44 } from "@/api/Client";

export default function Register() {

  const [name, setName] = useState("");

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  // =========================
  // REGISTER
  // =========================

  const handleRegister = async (e) => {

    e.preventDefault();

    setLoading(true);

    setError("");

    try {

      await base44.auth.register(
        email,
        password
      );

      window.location.href = "/";

    } catch (err) {

      setError(
        err.message ||
        "Erro ao cadastrar."
      );

    } finally {

      setLoading(false);
    }
  };

  // =========================
  // PAGE
  // =========================

  return (

    <div className="min-h-screen bg-background flex items-center justify-center p-4">

      <div className="w-full max-w-sm space-y-8">

        {/* HEADER */}

        <div className="text-center">

          <img
            src="/img/sslogo.png"
            alt="Smart Sertão"
            className="h-24 w-24 object-contain mx-auto mb-2"
          />

          <h1 className="text-2xl font-bold">
            Criar Conta
          </h1>

          <p className="text-muted-foreground mt-1">
            Cadastre-se no Smart Sertão
          </p>

        </div>

        {/* FORM */}

        <form
          onSubmit={handleRegister}
          className="space-y-4"
        >

          {error && (

            <p className="text-destructive text-sm text-center bg-destructive/10 p-3 rounded-lg">

              {error}

            </p>
          )}

          <Input
            type="text"
            placeholder="Nome"
            value={name}
            onChange={(e) =>
              setName(e.target.value)
            }
            className="text-lg py-6"
            required
          />

          <Input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            className="text-lg py-6"
            required
          />

          <Input
            type="password"
            placeholder="Senha"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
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

              "Criar Conta"
            )}

          </Button>

        </form>

        {/* FOOTER */}

        <div className="text-center">

          <p className="text-sm text-muted-foreground">

            Já possui conta?{" "}

            <Link
              to="/login"
              className="text-primary hover:underline font-medium"
            >

              Entrar

            </Link>

          </p>

        </div>

      </div>

    </div>
  );
}