import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/Client";
import { Link } from "react-router-dom";

import {
  Cpu,
  Sprout,
  Droplets,
  Plus,
  Wifi,
  WifiOff,
  Thermometer,
  CloudRain
} from "lucide-react";

export default function Home() {

  // =========================
  // SYSTEMS
  // =========================

  const {
    data: systems = []
  } = useQuery({

    queryKey: ["iot-systems"],

    queryFn: () =>
      base44.entities.IoTSystem.list(),
  });

  // =========================
  // PLANTINGS
  // =========================

  const {
    data: plantings = []
  } = useQuery({

    queryKey: ["plantings"],

    queryFn: () =>
      base44.entities.Planting.list(),
  });

  // =========================
  // STATS
  // =========================

  const connected =
    systems.filter(
      (s) => s.status === "conectado"
    ).length;

  const activePlantings =
    plantings.length;

  const irrigating =
    plantings.filter(
      (p) => p.irrigation_active
    ).length;

  // =========================
  // SENSOR AVERAGES
  // =========================

  const humiditySensors =
    systems.flatMap(
      (s) =>
        s.sensors?.filter(
          (sensor) =>
            sensor.type === "humidity"
        ) || []
    );

  const temperatureSensors =
    systems.flatMap(
      (s) =>
        s.sensors?.filter(
          (sensor) =>
            sensor.type === "temperature"
        ) || []
    );

  const avgHumidity =
    humiditySensors.length > 0
      ? Math.round(
          humiditySensors.reduce(
            (acc, sensor) =>
              acc + sensor.value,
            0
          ) / humiditySensors.length
        )
      : 0;

  const avgTemperature =
    temperatureSensors.length > 0
      ? Math.round(
          temperatureSensors.reduce(
            (acc, sensor) =>
              acc + sensor.value,
            0
          ) / temperatureSensors.length
        )
      : 0;

  // =========================
  // PAGE
  // =========================

  return (
    <div className="space-y-6">

      {/* HEADER */}

      <div>

        <h2 className="text-2xl font-bold text-foreground">
          Olá! 👋
        </h2>

        <p className="text-muted-foreground text-lg mt-1">
          Resumo da sua fazenda
        </p>

      </div>

      {/* STATS */}

      <div className="grid grid-cols-1 gap-4">

        <StatCard
          icon={Cpu}
          label="Sistemas IoT"
          value={`${connected}/${systems.length}`}
          sub="conectados"
          color="bg-primary"
        />

        <StatCard
          icon={Sprout}
          label="Plantios"
          value={activePlantings}
          sub="cadastrados"
          color="bg-emerald-600"
        />

        <StatCard
          icon={Droplets}
          label="Irrigação"
          value={irrigating}
          sub="ativos agora"
          color="bg-blue-500"
        />

      </div>

      {/* QUICK ACTIONS */}

      <div className="space-y-3">

        <h3 className="text-lg font-semibold">
          Ações rápidas
        </h3>

        <div className="grid grid-cols-2 gap-3">

          <Link
            to="/sistemas"
            className="flex items-center gap-3 p-4 bg-card rounded-xl border border-border hover:shadow-md transition-shadow"
          >

            <Plus className="h-6 w-6 text-primary" />

            <span className="font-medium">
              Novo Sistema
            </span>

          </Link>

          <Link
            to="/plantios"
            className="flex items-center gap-3 p-4 bg-card rounded-xl border border-border hover:shadow-md transition-shadow"
          >

            <Sprout className="h-6 w-6 text-primary" />

            <span className="font-medium">
              Novo Plantio
            </span>

          </Link>

        </div>

      </div>

      {/* SYSTEMS */}

      {systems.length > 0 && (

        <div className="space-y-3">

          <h3 className="text-lg font-semibold">
            Seus Sistemas
          </h3>

          {systems.map((sys) => (

            <div
              key={sys.id}
              className="bg-card rounded-xl border border-border p-4 space-y-3"
            >

              {/* HEADER */}

              <div className="flex items-center gap-3">

                {sys.status === "conectado" ? (

                  <div className="bg-primary/10 p-2 rounded-lg">

                    <Wifi className="h-6 w-6 text-primary" />

                  </div>

                ) : (

                  <div className="bg-muted p-2 rounded-lg">

                    <WifiOff className="h-6 w-6 text-muted-foreground" />

                  </div>

                )}

                <div className="flex-1">

                  <p className="font-semibold">
                    {sys.name}
                  </p>

                  <p className="text-sm text-muted-foreground">

                    {sys.status === "conectado"
                      ? "Conectado"
                      : "Desconectado"}

                    {sys.has_planting
                      ? " • Com plantio"
                      : ""}

                  </p>

                </div>

              </div>

              {/* SENSORS */}

              {sys.sensors?.length > 0 && (

                <div className="grid grid-cols-2 gap-3">

                  {sys.sensors.map((sensor, index) => (

                    <div
                      key={index}
                      className="bg-muted rounded-lg p-3"
                    >

                      <p className="text-xs text-muted-foreground">
                        {sensor.name}
                      </p>

                      <p className="font-bold text-lg">
                        {sensor.value}
                        {sensor.unit}
                      </p>

                    </div>

                  ))}

                </div>
              )}

            </div>
          ))}

        </div>
      )}

    </div>
  );
}

// =========================
// STAT CARD
// =========================

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color
}) {

  return (

    <div className="flex items-center gap-4 p-5 bg-card rounded-xl border border-border">

      <div className={`${color} p-3 rounded-xl`}>

        <Icon className="h-7 w-7 text-white" />

      </div>

      <div>

        <p className="text-sm text-muted-foreground">
          {label}
        </p>

        <p className="text-2xl font-bold">
          {value}
        </p>

        <p className="text-xs text-muted-foreground">
          {sub}
        </p>

      </div>

    </div>
  );
}