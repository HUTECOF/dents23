"use client"

import Link from "next/link"
import { ArrowLeft, ArrowRight, Download, Loader2, Printer } from "lucide-react"
import { Button } from "@/components/ui/button"

interface FormActionBarProps {
  backHref: string
  onPrint: () => void
  printing: boolean
  onExport: () => void
  exporting: boolean
  onContinue: () => void
  continuing: boolean
  continueLabel: string
}

// Barra fija al pie de la pantalla: siempre visible (también en celular) para imprimir,
// descargar el PDF o guardar y pasar al siguiente paso.
export function FormActionBar({
  backHref,
  onPrint,
  printing,
  onExport,
  exporting,
  onContinue,
  continuing,
  continueLabel,
}: FormActionBarProps) {
  return (
    <>
      {/* Espacio para que la barra fija no tape los últimos campos */}
      <div className="h-24" aria-hidden />
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gray-300 bg-white/95 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(0,0,0,.08)] backdrop-blur">
      <div className="mx-auto flex max-w-[816px] items-center gap-2">
        <Link href={backHref} className="shrink-0">
          <Button type="button" variant="ghost" size="icon" aria-label="Regresar" title="Regresar">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <Button type="button" variant="outline" onClick={onPrint} disabled={printing} className="shrink-0 px-3">
          {printing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Printer className="h-4 w-4" />}
          <span className="ml-1.5 hidden sm:inline">Imprimir</span>
        </Button>
        <Button type="button" variant="outline" onClick={onExport} disabled={exporting} className="shrink-0 px-3">
          {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          <span className="ml-1.5">PDF</span>
        </Button>
        <Button
          type="button"
          onClick={onContinue}
          disabled={continuing}
          className="min-w-0 flex-1 bg-medical-teal text-white hover:bg-medical-teal/90"
        >
          {continuing ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : null}
          <span className="truncate sm:hidden">{continuing ? "Guardando..." : "Continuar"}</span>
          <span className="hidden truncate sm:inline">{continuing ? "Guardando..." : continueLabel}</span>
          {!continuing && <ArrowRight className="ml-1.5 h-4 w-4 shrink-0" />}
        </Button>
      </div>
      </div>
    </>
  )
}

// Aviso con los datos que faltan (en lugar de un alert que en el celular no se ve bien).
export function MissingFieldsNotice({ missing }: { missing: string[] }) {
  if (!missing.length) return null
  return (
    <div
      id="campos-faltantes"
      className="mx-auto mb-3 max-w-[816px] rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
    >
      <p className="font-semibold">Para continuar falta:</p>
      <ul className="mt-1 list-disc pl-5">
        {missing.map(m => (
          <li key={m}>{m}</li>
        ))}
      </ul>
    </div>
  )
}

export function showMissingFields() {
  requestAnimationFrame(() =>
    document.getElementById("campos-faltantes")?.scrollIntoView({ behavior: "smooth", block: "center" }),
  )
}
