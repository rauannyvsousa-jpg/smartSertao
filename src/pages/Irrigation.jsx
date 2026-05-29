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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";

import {
  Droplets,
  CloudRain,
  Thermometer,
  Cpu,
  ChevronDown,
  ChevronUp,
  Loader2
} from "lucide-react";

import { toast } from "sonner";

// =========================
// MODES
// =========================

const MODE_CONFIG = {

  temporizador: {
    label: "⏰ Temporizador"
  },

  automatico: {
    label: "🤖 Automático"
  },

  modo_livre: {
    label: "🖐️ Modo Livre"
  }
};

// =========================
// COMPONENT
// =========================

export default function Irrigation() {

  const queryClient = useQueryClient();

  const [expanded, setExpanded] =
    useState(null);

  // =========================
  // LOAD PLANTINGS
  // =========================

  const {
    data: plantings = [],
    isLoading
  } = useQuery({

    queryKey: ["plantings"],

    queryFn: () =>
      base44.entities.Planting.list(),
  });

  // =========================
  // LOAD SYSTEMS
  // =========================

  const {
    data: systems = []
  } = useQuery({

    queryKey: ["iot-systems"],

    queryFn: () =>
      base44.entities.IoTSystem.list(),
  });

  // =========================
  // UPDATE
  // =========================

  const updatePlanting = useMutation({

    mutationFn: ({ id, data }) =>
      base44.entities.Planting.update(
        id,
        data
      ),

    onSuccess: () => {

      queryClient.invalidateQueries({
        queryKey: ["plantings"]
      });
    },
  });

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
  // EMPTY
  // =========================

  if (plantings.length === 0) {

    return (

      <div className="text-center py-12 space-y-3">

        <Droplets className="h-16 w-16 text-muted-foreground mx-auto" />

        <p className="text-lg text-muted-foreground">
          Nenhum plantio encontrado
        </p>

      </div>
    );
  }

  // =========================
  // PAGE
  // =========================

  return (

    <div className="space-y-4">

      <h2 className="text-2xl font-bold">
        Irrigação
      </h2>

      {plantings.map((p) => {

        const mode =
          MODE_CONFIG[p.irrigation_mode]
          || MODE_CONFIG.automatico;

        const isExpanded =
          expanded === p.id;

        const sys = systems.find(
          (s) =>
            s.id === p.iot_system_id
        );

        // =========================
        // SENSORS
        // =========================

        const humiditySensor =
          sys?.sensors?.find(
            (s) =>
              s.type === "soil_moisture"
          );

        const temperatureSensor =
          sys?.sensors?.find(
            (s) =>
              s.type === "temperature"
          );

        const waterLevelSensor =
          sys?.sensors?.find(
            (s) =>
              s.type === "water_level"
          );

        // =========================
        // AUTO IRRIGATION
        // =========================

        if (
          p.irrigation_mode === "automatico"
          && humiditySensor
          && temperatureSensor
          && waterLevelSensor
        ) {

          const shouldIrrigate =

            humiditySensor.value <
              (p.auto_humidity_threshold || 40)

            &&

            temperatureSensor.value < 28

            &&

            waterLevelSensor.value > 15;

          // =========================
          // TURN ON
          // =========================

          if (
            shouldIrrigate
            && !p.irrigation_active
          ) {

            updatePlanting.mutate({

              id: p.id,

              data: {
                irrigation_active: true
              }
            });
          }

          // =========================
          // TURN OFF
          // =========================

          if (
            !shouldIrrigate
            && p.irrigation_active
          ) {

            updatePlanting.mutate({

              id: p.id,

              data: {
                irrigation_active: false
              }
            });
          }
        }

        return (

          <div
            key={p.id}
            className="bg-card rounded-xl border border-border p-5 space-y-4"
          >

            {/* HEADER */}

            <div className="flex items-center justify-between">

              <div>

                <p className="font-bold text-lg">
                  {p.name}
                </p>

                <p className="text-sm text-muted-foreground">

                  {mode.label}

                </p>

              </div>

              <Button
                variant="ghost"
                size="icon"
                onClick={() =>
                  setExpanded(
                    isExpanded ? null : p.id
                  )
                }
              >

                {isExpanded ? (

                  <ChevronUp className="h-5 w-5" />

                ) : (

                  <ChevronDown className="h-5 w-5" />

                )}

              </Button>

            </div>

            {/* STATUS */}

            <div
              className={`rounded-lg p-3 text-center font-semibold ${
                p.irrigation_active
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >

              {p.irrigation_active
                ? "💧 Irrigando"
                : "🚫 Desligado"}

            </div>

            {/* SENSORS */}

            {sys?.sensors?.length > 0 && (

              <div className="grid grid-cols-3 gap-3">

                {sys.sensors.map((s, i) => (

                  <div
                    key={i}
                    className="bg-muted rounded-lg p-3 text-center space-y-2"
                  >

                    {s.type === "temperature" ? (

                      <Thermometer className="h-5 w-5 mx-auto text-red-400" />

                    ) : s.type === "soil_moisture" ? (

                      <CloudRain className="h-5 w-5 mx-auto text-blue-400" />

                    ) : s.type === "water_level" ? (

                      <Droplets className="h-5 w-5 mx-auto text-cyan-500" />

                    ) : (

                      <Cpu className="h-5 w-5 mx-auto text-primary" />

                    )}

                    <p className="text-xs text-muted-foreground">

                      {s.name}

                    </p>

                    <p className="font-bold">

                      {s.value}
                      {s.unit}

                    </p>

                  </div>
                ))}

              </div>
            )}

            {/* EXPANDED */}

            {isExpanded && (

              <div className="space-y-4 border-t border-border pt-4">

                {/* MODE */}

                <div className="space-y-2">

                  <p className="text-sm font-medium">
                    Modo de irrigação
                  </p>

                  <Select
                    value={p.irrigation_mode}
                    onValueChange={(v) =>
                      updatePlanting.mutate({

                        id: p.id,

                        data: {
                          irrigation_mode: v
                        }
                      })
                    }
                  >

                    <SelectTrigger>

                      <SelectValue />

                    </SelectTrigger>

                    <SelectContent>

                      <SelectItem value="temporizador">
                        ⏰ Temporizador
                      </SelectItem>

                      <SelectItem value="automatico">
                        🤖 Automático
                      </SelectItem>

                      <SelectItem value="modo_livre">
                        🖐️ Modo Livre
                      </SelectItem>

                    </SelectContent>

                  </Select>

                </div>

                {/* AUTO */}

                {p.irrigation_mode === "automatico" && (

                  <div className="space-y-2">

                    <p className="text-sm font-medium">

                      Limite de umidade (%)

                    </p>

                    <Input
                      type="number"
                      value={
                        p.auto_humidity_threshold || 40
                      }
                      onChange={(e) =>
                        updatePlanting.mutate({

                          id: p.id,

                          data: {
                            auto_humidity_threshold:
                              Number(e.target.value)
                          }
                        })
                      }
                    />

                    <p className="text-xs text-muted-foreground">

                      Irrigação liga automaticamente
                      quando a umidade estiver abaixo
                      do limite definido.

                    </p>

                  </div>
                )}
{/* TIMER */}

{p.irrigation_mode === "temporizador" && (

  <div className="space-y-4">

    <div className="space-y-2">

      <p className="text-sm font-medium">
        Horário para ligar
      </p>

      <Input
        type="time"
        value={p.start_time || ""}
        onChange={(e) =>
          updatePlanting.mutate({

            id: p.id,

            data: {
              start_time: e.target.value
            }
          })
        }
      />

    </div>

    <div className="space-y-2">

      <p className="text-sm font-medium">
        Horário para desligar
      </p>

      <Input
        type="time"
        value={p.end_time || ""}
        onChange={(e) =>
          updatePlanting.mutate({

            id: p.id,

            data: {
              end_time: e.target.value
            }
          })
        }
      />

    </div>

    <p className="text-xs text-muted-foreground">

      A irrigação será ativada automaticamente
      no horário programado.

    </p>

  </div>
)}
                {/* MANUAL */}

                {p.irrigation_mode === "modo_livre" && (

                  <Button
                    className="w-full"
                    onClick={() =>
                      updatePlanting.mutate({

                        id: p.id,

                        data: {
                          irrigation_active:
                            !p.irrigation_active
                        }
                      })
                    }
                  >

                    {p.irrigation_active
                      ? "Desligar Irrigação"
                      : "Ligar Irrigação"}

                  </Button>
                )}

              </div>
            )}

          </div>
        );
      })}

    </div>
  );
}