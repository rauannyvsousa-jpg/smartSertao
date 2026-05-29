import { useState } from "react";

import {
  useQuery,
  useMutation,
  useQueryClient
} from "@tanstack/react-query";

import { base44 } from "@/api/Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
  Cpu,
  Plus,
  Wifi,
  WifiOff,
  Search,
  Trash2,
  Loader2
} from "lucide-react";

import { toast } from "sonner";

// =========================
// COMPONENT
// =========================

export default function Systems() {

  const queryClient = useQueryClient();

  const [showForm, setShowForm] =
    useState(false);

  const [name, setName] =
    useState("");

  const [connecting, setConnecting] =
    useState(null);

  // =========================
  // EDIT SYSTEM
  // =========================

  const [editingId, setEditingId] =
    useState(null);

  const [editingName, setEditingName] =
    useState("");

  // =========================
  // LOAD SYSTEMS
  // =========================

  const {
    data: systems = [],
    isLoading
  } = useQuery({

    queryKey: ["iot-systems"],

    queryFn: () =>
      base44.entities.IoTSystem.list(),
  });

  // =========================
  // CREATE SYSTEM
  // =========================

  const createSystem = useMutation({

    mutationFn: (data) =>
      base44.entities.IoTSystem.create(data),

    onSuccess: () => {

      queryClient.invalidateQueries({
        queryKey: ["iot-systems"]
      });

      setShowForm(false);

      setName("");

      toast.success(
        "Sistema cadastrado!"
      );
    },
  });

  // =========================
  // DELETE SYSTEM
  // =========================

  const deleteSystem = useMutation({

    mutationFn: (id) =>
      base44.entities.IoTSystem.delete(id),

    onSuccess: () => {

      queryClient.invalidateQueries({
        queryKey: ["iot-systems"]
      });

      toast.success(
        "Sistema removido!"
      );
    },
  });

  // =========================
  // SAVE EDIT
  // =========================

  const saveEdit = async (id) => {

    if (!editingName.trim()) return;

    await base44.entities.IoTSystem.update(
      id,
      {
        name: editingName
      }
    );

    queryClient.invalidateQueries({
      queryKey: ["iot-systems"]
    });

    setEditingId(null);

    setEditingName("");

    toast.success(
      "Sistema atualizado!"
    );
  };

  // =========================
  // CONNECT SYSTEM
  // =========================

  const connectSystem = async (sys) => {

    setConnecting(sys.id);

    // Simulação ESP32

    await new Promise((r) =>
      setTimeout(r, 2000)
    );

    // =========================
    // SENSORS
    // =========================

    const sensors = [

  {
    type: "soil_moisture",
    name: "Umidade do Solo",
    value: 62,
    unit: "%"
  },

  {
    type: "temperature",
    name: "Temperatura",
    value: 28,
    unit: "°C"
  },

  {
    type: "water_level",
    name: "Nível da Água",
    value: 78,
    unit: "%"
  },
];

    await base44.entities.IoTSystem.update(
      sys.id,
      {
        status: "conectado",
        sensors,
      }
    );

    queryClient.invalidateQueries({
      queryKey: ["iot-systems"]
    });

    setConnecting(null);

    toast.success(
      "Sistema conectado!"
    );
  };

  // =========================
  // DISCONNECT
  // =========================

  const disconnectSystem = async (sys) => {

    await base44.entities.IoTSystem.update(
      sys.id,
      {
        status: "desconectado",
        sensors: []
      }
    );

    queryClient.invalidateQueries({
      queryKey: ["iot-systems"]
    });

    toast.success(
      "Sistema desconectado."
    );
  };

  // =========================
  // LOADING
  // =========================

  if (isLoading) {

    return (

      <div className="flex justify-center py-12">

        <Loader2 className="h-8 w-8 animate-spin text-primary" />

      </div>
    );
  }

  // =========================
  // PAGE
  // =========================

  return (

    <div className="space-y-6">

      {/* HEADER */}

      <div className="flex items-center justify-between">

        <h2 className="text-2xl font-bold">
          Sistemas IoT
        </h2>

        <Button
          size="lg"
          onClick={() => setShowForm(true)}
          className="gap-2 text-base"
        >

          <Plus className="h-5 w-5" />

          Novo

        </Button>

      </div>

      {/* FORM */}

      {showForm && (

        <div className="bg-card p-5 rounded-xl border border-border space-y-4">

          <h3 className="font-semibold text-lg">
            Cadastrar Sistema
          </h3>

          <Input
            placeholder="Nome do sistema (ex: Estufa 1)"
            value={name}
            onChange={(e) =>
              setName(e.target.value)
            }
            className="text-lg py-6"
          />

          <div className="flex gap-3">

            <Button
              size="lg"
              className="flex-1 text-base"
              disabled={!name.trim()}
              onClick={() =>
                createSystem.mutate({

                  name: name.trim(),

                  status: "desconectado",

                  sensors: [],

                  has_planting: false
                })
              }
            >

              Cadastrar

            </Button>

            <Button
              size="lg"
              variant="outline"
              onClick={() => {

                setShowForm(false);

                setName("");
              }}
              className="text-base"
            >

              Cancelar

            </Button>

          </div>

        </div>
      )}

      {/* EMPTY */}

      {systems.length === 0 && !showForm && (

        <div className="text-center py-12 space-y-3">

          <Cpu className="h-16 w-16 text-muted-foreground mx-auto" />

          <p className="text-lg text-muted-foreground">
            Nenhum sistema cadastrado
          </p>

          <p className="text-muted-foreground">
            Cadastre um sistema IoT para começar
          </p>

        </div>
      )}

      {/* SYSTEMS */}

      <div className="space-y-3">

        {systems.map((sys) => (

          <div
            key={sys.id}
            className="bg-card p-5 rounded-xl border border-border space-y-3"
          >

            {/* HEADER */}

            <div className="flex items-center justify-between">

              <div className="flex items-center gap-3">

                {sys.status === "conectado" ? (

                  <div className="bg-primary/10 p-2 rounded-lg">

                    <Wifi className="h-6 w-6 text-primary" />

                  </div>

                ) : (

                  <div className="bg-destructive/10 p-2 rounded-lg">

                    <WifiOff className="h-6 w-6 text-destructive" />

                  </div>

                )}

                <div>

                  {editingId === sys.id ? (

                    <div className="flex gap-2 items-center">

                      <Input
                        value={editingName}
                        onChange={(e) =>
                          setEditingName(e.target.value)
                        }
                        className="h-9"
                      />

                      <Button
                        size="sm"
                        onClick={() =>
                          saveEdit(sys.id)
                        }
                      >
                        Salvar
                      </Button>

                    </div>

                  ) : (

                    <div className="flex items-center gap-2">

                      <p className="font-bold text-lg">
                        {sys.name}
                      </p>

                      <button
                        onClick={() => {

                          setEditingId(sys.id);

                          setEditingName(sys.name);
                        }}
                        className="text-muted-foreground hover:text-primary"
                      >
                        ✏️
                      </button>

                    </div>
                  )}

                  <p
                    className={`text-sm font-medium ${
                      sys.status === "conectado"
                        ? "text-primary"
                        : "text-destructive"
                    }`}
                  >

                    {sys.status === "conectado"
                      ? "✅ Conectado"
                      : "❌ Desconectado"}

                  </p>

                </div>

              </div>

              {!sys.has_planting && (

                <button
                  onClick={() =>
                    deleteSystem.mutate(sys.id)
                  }
                  className="p-2 text-muted-foreground hover:text-destructive"
                >

                  <Trash2 className="h-5 w-5" />

                </button>
              )}

            </div>

            {/* SENSORS */}

            {sys.status === "conectado" &&
              sys.sensors?.length > 0 && (

                <div className="bg-muted rounded-lg p-3 space-y-2">

                  <p className="text-sm font-semibold flex items-center gap-1">

                    <Search className="h-4 w-4" />

                    Sensores detectados:

                  </p>

                  {sys.sensors.map((s, i) => (

                    <div
                      key={i}
                      className="flex justify-between text-sm"
                    >

                      <span>
                        {s.name}
                      </span>

                      <span className="font-mono font-semibold">

                        {s.value}
                        {s.unit}

                      </span>

                    </div>
                  ))}

                </div>
              )}

            {/* LINKED */}

            {sys.has_planting && (

              <p className="text-sm text-muted-foreground bg-muted p-2 rounded-lg">

                🌱 Vinculado a um plantio

              </p>
            )}

            {/* ACTIONS */}

            <div className="flex gap-2">

              {sys.status === "desconectado" ? (

                <Button
                  size="lg"
                  className="flex-1 text-base gap-2"
                  onClick={() =>
                    connectSystem(sys)
                  }
                  disabled={
                    connecting === sys.id
                  }
                >

                  {connecting === sys.id ? (

                    <>

                      <Loader2 className="h-5 w-5 animate-spin" />

                      Conectando...

                    </>

                  ) : (

                    <>

                      <Wifi className="h-5 w-5" />

                      Conectar

                    </>
                  )}

                </Button>

              ) : (

                <Button
                  size="lg"
                  variant="outline"
                  className="flex-1 text-base gap-2"
                  onClick={() =>
                    disconnectSystem(sys)
                  }
                  disabled={sys.has_planting}
                >

                  <WifiOff className="h-5 w-5" />

                  Desconectar

                </Button>
              )}

            </div>

          </div>
        ))}

      </div>

    </div>
  );
}