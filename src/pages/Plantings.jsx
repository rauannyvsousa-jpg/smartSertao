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
  Sprout,
  Plus,
  Trash2,
  Loader2,
  AlertTriangle,
  Cpu
} from "lucide-react";

import { toast } from "sonner";

// =========================
// COMPONENT
// =========================

export default function Plantings() {

  const queryClient = useQueryClient();

  const [showForm, setShowForm] =
    useState(false);

  const [form, setForm] =
    useState({
      name: "",
      crop_type: "",
      area: "",
      iot_system_id: "",
      custom_crop: ""
    });

  // =========================
  // EDIT
  // =========================

  const [editingId, setEditingId] =
    useState(null);

  const [editingData, setEditingData] =
    useState({
      name: "",
      crop_type: "",
      area: ""
    });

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
  // AVAILABLE SYSTEMS
  // =========================

  const availableSystems =
    systems.filter(
      (s) =>
        s.status === "conectado"
        && !s.has_planting
    );

  // =========================
  // CREATE
  // =========================

  const createPlanting = useMutation({

    mutationFn: async (data) => {

      const sys = systems.find(
        (s) => s.id === data.iot_system_id
      );

      await base44.entities.Planting.create({

        ...data,

        crop_type:
          data.crop_type === "Outro"
            ? data.custom_crop
            : data.crop_type,

        iot_system_name:
          sys?.name || "",

        irrigation_mode: "automatico",

        irrigation_active: false,

        schedule_times: [],

        auto_humidity_threshold: 40,

        auto_temp_threshold: 30,
      });

      await base44.entities.IoTSystem.update(
        data.iot_system_id,
        {
          has_planting: true
        }
      );
    },

    onSuccess: () => {

      queryClient.invalidateQueries({
        queryKey: ["plantings"]
      });

      queryClient.invalidateQueries({
        queryKey: ["iot-systems"]
      });

      setShowForm(false);

      setForm({
        name: "",
        crop_type: "",
        area: "",
        iot_system_id: "",
        custom_crop: ""
      });

      toast.success(
        "Plantio cadastrado!"
      );
    },
  });

  // =========================
  // DELETE
  // =========================

  const deletePlanting = useMutation({

    mutationFn: async (planting) => {

      await base44.entities.Planting.delete(
        planting.id
      );

      await base44.entities.IoTSystem.update(
        planting.iot_system_id,
        {
          has_planting: false
        }
      );
    },

    onSuccess: () => {

      queryClient.invalidateQueries({
        queryKey: ["plantings"]
      });

      queryClient.invalidateQueries({
        queryKey: ["iot-systems"]
      });

      toast.success(
        "Plantio removido!"
      );
    },
  });

  // =========================
  // SAVE EDIT
  // =========================

  const saveEdit = async (id) => {

    await base44.entities.Planting.update(
      id,
      editingData
    );

    queryClient.invalidateQueries({
      queryKey: ["plantings"]
    });

    setEditingId(null);

    toast.success(
      "Plantio atualizado!"
    );
  };

  // =========================
  // VALIDATION
  // =========================

  const effectiveCropType =
    form.crop_type === "Outro"
      ? form.custom_crop
      : form.crop_type;

  const canCreate =
    form.name.trim()
    && effectiveCropType.trim()
    && form.iot_system_id;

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
  // MODE LABELS
  // =========================

  const modeLabels = {

    temporizador:
      "⏰ Temporizador",

    automatico:
      "🤖 Automático",

    modo_livre:
      "🖐️ Modo Livre"
  };

  // =========================
  // PAGE
  // =========================

  return (

    <div className="space-y-6">

      {/* HEADER */}

      <div className="flex items-center justify-between">

        <h2 className="text-2xl font-bold">
          Plantios
        </h2>

        <Button
          size="lg"
          onClick={() =>
            setShowForm(true)
          }
          className="gap-2 text-base"
          disabled={
            availableSystems.length === 0
            && !showForm
          }
        >

          <Plus className="h-5 w-5" />

          Novo

        </Button>

      </div>

      {/* FORM */}

      {showForm && (

        <div className="bg-card p-5 rounded-xl border border-border space-y-4">

          <h3 className="font-semibold text-lg">
            Cadastrar Plantio
          </h3>

          <div className="space-y-3">

            <Input
              placeholder="Nome do plantio"
              value={form.name}
              onChange={(e) =>
                setForm({
                  ...form,
                  name: e.target.value
                })
              }
              className="text-lg py-6"
            />

            <Select
              value={form.crop_type}
              onValueChange={(v) =>
                setForm({
                  ...form,
                  crop_type: v,
                  custom_crop: ""
                })
              }
            >

              <SelectTrigger className="text-lg py-6">

                <SelectValue placeholder="Tipo de cultura" />

              </SelectTrigger>

              <SelectContent>

                <SelectItem value="Tomate">
                  🍅 Tomate
                </SelectItem>

                <SelectItem value="Milho">
                  🌽 Milho
                </SelectItem>

                <SelectItem value="Feijão">
                  🍲 Feijão
                </SelectItem>

                <SelectItem value="Cheiro Verde">
                  🌿 Cheiro Verde
                </SelectItem>

                <SelectItem value="Outro">
                  ✏️ Outro
                </SelectItem>

              </SelectContent>

            </Select>

            {form.crop_type === "Outro" && (

              <Input
                placeholder="Digite o tipo de cultura"
                value={form.custom_crop}
                onChange={(e) =>
                  setForm({
                    ...form,
                    custom_crop: e.target.value
                  })
                }
                className="text-lg py-6"
              />
            )}

            <Input
              placeholder="Área (ex: 500m²)"
              value={form.area}
              onChange={(e) =>
                setForm({
                  ...form,
                  area: e.target.value
                })
              }
              className="text-lg py-6"
            />

            <Select
              value={form.iot_system_id}
              onValueChange={(v) =>
                setForm({
                  ...form,
                  iot_system_id: v
                })
              }
            >

              <SelectTrigger className="text-lg py-6">

                <SelectValue placeholder="Selecione o sistema IoT" />

              </SelectTrigger>

              <SelectContent>

                {availableSystems.map((s) => (

                  <SelectItem
                    key={s.id}
                    value={s.id}
                  >
                    {s.name}
                  </SelectItem>

                ))}

              </SelectContent>

            </Select>

          </div>

          <div className="flex gap-3">

            <Button
              size="lg"
              className="flex-1 text-base"
              disabled={!canCreate}
              onClick={() =>
                createPlanting.mutate({
                  ...form,
                  crop_type: effectiveCropType
                })
              }
            >

              Cadastrar

            </Button>

            <Button
              size="lg"
              variant="outline"
              className="text-base"
              onClick={() => {

                setShowForm(false);

                setForm({
                  name: "",
                  crop_type: "",
                  area: "",
                  iot_system_id: "",
                  custom_crop: ""
                });
              }}
            >

              Cancelar

            </Button>

          </div>

        </div>
      )}

      {/* LIST */}

      <div className="space-y-3">

        {plantings.map((p) => (

          <div
            key={p.id}
            className="bg-card p-5 rounded-xl border border-border"
          >

            <div className="flex items-center justify-between">

              <div className="flex-1">

                {editingId === p.id ? (

                  <div className="space-y-2">

                    <Input
                      value={editingData.name}
                      onChange={(e) =>
                        setEditingData({
                          ...editingData,
                          name: e.target.value
                        })
                      }
                    />

                    <Input
                      value={editingData.crop_type}
                      onChange={(e) =>
                        setEditingData({
                          ...editingData,
                          crop_type: e.target.value
                        })
                      }
                    />

                    <Input
                      value={editingData.area}
                      onChange={(e) =>
                        setEditingData({
                          ...editingData,
                          area: e.target.value
                        })
                      }
                    />

                    <div className="flex gap-2">

                      <Button
                        size="sm"
                        onClick={() =>
                          saveEdit(p.id)
                        }
                      >
                        Salvar
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          setEditingId(null)
                        }
                      >
                        Cancelar
                      </Button>

                    </div>

                  </div>

                ) : (

                  <>

                    <div className="flex items-center gap-2">

                      <p className="font-bold text-lg">
                        {p.name}
                      </p>

                      <button
                        onClick={() => {

                          setEditingId(p.id);

                          setEditingData({

                            name: p.name,

                            crop_type: p.crop_type,

                            area: p.area || ""
                          });
                        }}
                        className="text-muted-foreground hover:text-primary"
                      >
                        ✏️
                      </button>

                    </div>

                    <p className="text-sm text-muted-foreground">

                      {p.crop_type}

                      {p.area && ` • ${p.area}`}

                    </p>

                    <p className="text-sm text-muted-foreground">

                      📡 {p.iot_system_name}

                    </p>

                    <p className="text-sm mt-1">

                      {modeLabels[p.irrigation_mode]
                        || p.irrigation_mode}

                    </p>

                  </>

                )}

              </div>

              <button
                onClick={() =>
                  deletePlanting.mutate(p)
                }
                className="p-2 text-muted-foreground hover:text-destructive"
              >

                <Trash2 className="h-5 w-5" />

              </button>

            </div>

          </div>
        ))}

      </div>

    </div>
  );
}