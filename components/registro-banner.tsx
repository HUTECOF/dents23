"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { FlaskConical, TriangleAlert } from "lucide-react"
import { Button } from "@/components/ui/button"
import { isModoPrueba, salirModoPrueba } from "@/lib/modo-prueba"

type Estado = "cargando" | "prueba" | "sin-historia" | "ok"

// Aviso arriba de los pasos del registro: indica el modo prueba, o que no hay
// historia clínica activa en este navegador (en lugar de fallar al guardar).
export function RegistroBanner() {
  const [estado, setEstado] = useState<Estado>("cargando")

  useEffect(() => {
    if (isModoPrueba()) setEstado("prueba")
    else if (!localStorage.getItem("historiaClinicaId")) setEstado("sin-historia")
    else setEstado("ok")
  }, [])

  if (estado === "prueba") {
    return (
      <div className="mx-auto mb-3 flex max-w-[816px] flex-wrap items-center gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        <FlaskConical className="h-5 w-5 shrink-0" />
        <p className="min-w-0 flex-1">
          <b>Modo prueba:</b> paciente ficticio. Nada se guarda en el CRM.
        </p>
        <Button
          size="sm"
          variant="outline"
          className="bg-white"
          onClick={() => {
            salirModoPrueba()
            window.location.href = "/modo-prueba"
          }}
        >
          Salir del modo prueba
        </Button>
      </div>
    )
  }

  if (estado === "sin-historia") {
    return (
      <div className="mx-auto mb-3 max-w-[816px] rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">
        <div className="flex items-start gap-3">
          <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">No hay una historia clínica en curso en este navegador.</p>
            <p className="mt-0.5">
              Para guardar en el CRM, primero llena la historia clínica en este mismo equipo. Para solo probar la
              impresión, usa el modo prueba.
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Link href="/historia-clinica">
                <Button size="sm" className="bg-medical-teal text-white hover:bg-medical-teal/90">
                  Ir a la historia clínica
                </Button>
              </Link>
              <Link href="/modo-prueba">
                <Button size="sm" variant="outline" className="bg-white">
                  <FlaskConical className="mr-1.5 h-4 w-4" />
                  Modo prueba
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return null
}
