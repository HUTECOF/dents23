"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { ArrowRight, Download, FlaskConical, Loader2, LogOut, Printer } from "lucide-react"
import { Button } from "@/components/ui/button"
import { iniciarModoPrueba, isModoPrueba, salirModoPrueba } from "@/lib/modo-prueba"
import { buildRegistroPrintDocuments } from "@/lib/print-documents"
import { ensurePrintFonts, exportDocumentsPDF, printDocuments } from "@/components/print/print-service"

export default function ModoPruebaPage() {
  const router = useRouter()
  const [activo, setActivo] = useState(false)
  const [registroReal, setRegistroReal] = useState(false)
  const [accion, setAccion] = useState<"" | "imprimir" | "pdf">("")

  useEffect(() => {
    ensurePrintFonts()
    setActivo(isModoPrueba())
    setRegistroReal(Boolean(localStorage.getItem("historiaClinicaId")) && !isModoPrueba())
  }, [])

  const cargar = () => {
    iniciarModoPrueba()
    setActivo(true)
    setRegistroReal(false)
  }

  const recorrer = () => {
    cargar()
    router.push("/autorizacion-consentimiento")
  }

  const imprimir = async () => {
    cargar()
    setAccion("imprimir")
    try {
      await printDocuments(buildRegistroPrintDocuments())
    } finally {
      setAccion("")
    }
  }

  const descargar = async () => {
    cargar()
    setAccion("pdf")
    try {
      await exportDocumentsPDF(buildRegistroPrintDocuments(), "Expediente_PRUEBA.pdf")
    } finally {
      setAccion("")
    }
  }

  const salir = () => {
    salirModoPrueba()
    setActivo(false)
  }

  return (
    <div className="light min-h-screen bg-gray-100 px-4 py-8">
      <div className="mx-auto max-w-lg">
        <Image src="/dents23-logo-final.png" alt="Dent's 23" width={110} height={36} className="mb-6 object-contain" />

        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="mb-1 flex items-center gap-2 text-amber-700">
            <FlaskConical className="h-5 w-5" />
            <span className="text-xs font-semibold uppercase tracking-wider">Modo prueba</span>
          </div>
          <h1 className="text-2xl font-semibold text-gray-900">Probar el registro y la impresión</h1>
          <p className="mt-2 text-sm text-gray-600">
            Carga un paciente ficticio con historia clínica, odontogramas, plan de tratamiento, autorización y contrato
            ya llenados. <b>Nada se guarda en el CRM.</b>
          </p>

          {registroReal && (
            <p className="mt-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              Hay un registro real en curso en este navegador. Usar el modo prueba lo reemplaza aquí (lo que ya se
              guardó en el CRM no se pierde).
            </p>
          )}

          <div className="mt-6 space-y-3">
            <Button onClick={imprimir} disabled={!!accion} size="lg" className="w-full bg-medical-teal text-white hover:bg-medical-teal/90">
              {accion === "imprimir" ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Printer className="mr-2 h-5 w-5" />}
              Imprimir todo
            </Button>
            <Button onClick={descargar} disabled={!!accion} size="lg" variant="outline" className="w-full">
              {accion === "pdf" ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Download className="mr-2 h-5 w-5" />}
              {accion === "pdf" ? "Generando PDF..." : "Descargar PDF"}
            </Button>
            <Button onClick={recorrer} disabled={!!accion} size="lg" variant="outline" className="w-full">
              Recorrer los pasos con el paciente de prueba
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>

          <p className="mt-4 text-xs text-gray-500">
            Imprime: historia clínica (con odontogramas y plan), autorización con consentimiento y contrato.
            &ldquo;Recorrer los pasos&rdquo; abre la autorización, luego el contrato y el consentimiento, con todo
            prellenado; ahí puedes cambiar datos y ver cómo salen.
          </p>

          {activo && (
            <div className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <span>El paciente de prueba está cargado en este navegador.</span>
              <Button size="sm" variant="outline" className="shrink-0 bg-white" onClick={salir}>
                <LogOut className="mr-1.5 h-4 w-4" />
                Salir
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
