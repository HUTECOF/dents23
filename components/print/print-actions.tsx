"use client"

import { useEffect, useState } from "react"
import { CheckCircle2, Laptop, Loader2, Printer, Settings2, Smartphone, Wifi } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PRINT_DOCUMENT_LABELS, type PrintDocument, type PrintDocumentId } from "@/lib/print-documents"
import { ensurePrintFonts, printDocuments } from "./print-service"

const GUIAS: { id: string; label: string; icon: typeof Laptop; pasos: string[] }[] = [
  {
    id: "mac",
    label: "Mac",
    icon: Laptop,
    pasos: [
      "Conecta la impresora a la misma red WiFi que la computadora (desde el panel de la impresora o con su app).",
      "Abre menú Apple → Configuración del Sistema → Impresoras y escáneres → «Agregar impresora».",
      "Elige la impresora de la lista (aparece sola si es AirPrint) y pulsa «Agregar».",
      "Al pulsar «Imprimir todo», selecciónala en el diálogo. La Mac recordará la última usada.",
    ],
  },
  {
    id: "windows",
    label: "Windows",
    icon: Laptop,
    pasos: [
      "Conecta la impresora a la misma red WiFi que la computadora.",
      "Abre Inicio → Configuración → Bluetooth y dispositivos → Impresoras y escáneres → «Agregar dispositivo».",
      "Selecciona la impresora detectada. Si no aparece, usa «Agregar manualmente» con la dirección IP que muestra la impresora.",
      "En el diálogo de impresión de Chrome/Edge elige la impresora en «Destino».",
    ],
  },
  {
    id: "movil",
    label: "iPhone / iPad / Android",
    icon: Smartphone,
    pasos: [
      "Conecta el teléfono o tablet a la misma red WiFi que la impresora.",
      "iPhone/iPad: las impresoras AirPrint aparecen solas en «Seleccionar impresora».",
      "Android: activa Ajustes → Dispositivos conectados → Impresión → «Servicio de impresión predeterminado» (o instala el plugin de la marca: HP, Epson, Brother, Canon).",
      "Pulsa «Imprimir todo» y elige la impresora en la pantalla de impresión.",
    ],
  },
]

const CONSEJOS = [
  "Tamaño de papel: Carta.",
  "Márgenes: Ninguno / Predeterminado. Escala: 100% (no «Ajustar a la página»).",
  "Activa «Gráficos de fondo» si tu navegador lo muestra, para conservar los colores del formato.",
]

interface PrintActionsProps {
  documentos: PrintDocument[]
  capturados?: Partial<Record<PrintDocumentId, boolean>>
  className?: string
}

export function PrintActions({ documentos, capturados = {}, className }: PrintActionsProps) {
  const [open, setOpen] = useState(false)
  const [printing, setPrinting] = useState(false)
  const [seleccion, setSeleccion] = useState<PrintDocumentId[]>(() => documentos.map(d => d.id))

  useEffect(() => {
    ensurePrintFonts()
  }, [])

  const imprimir = async (ids: PrintDocumentId[]) => {
    setPrinting(true)
    setOpen(false)
    try {
      await printDocuments(documentos.filter(d => ids.includes(d.id)))
    } finally {
      setPrinting(false)
    }
  }

  const toggle = (id: PrintDocumentId, checked: boolean) =>
    setSeleccion(prev => (checked ? [...prev, id] : prev.filter(x => x !== id)))

  return (
    <div className={`flex gap-2 ${className ?? ""}`}>
      <Button
        onClick={() => imprimir(documentos.map(d => d.id))}
        disabled={printing}
        className="h-11 rounded-2xl bg-white px-5 font-semibold text-[#12313d] hover:bg-white/90"
      >
        {printing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Printer className="mr-2 h-4 w-4" />}
        Imprimir todo
      </Button>
      <Button
        variant="outline"
        onClick={() => setOpen(true)}
        className="h-11 rounded-2xl border-white/20 bg-white/5 px-3 text-white hover:bg-white/15 hover:text-white"
        aria-label="Opciones de impresión e impresoras WiFi"
        title="Opciones de impresión e impresoras WiFi"
      >
        <Settings2 className="h-4 w-4" />
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Printer className="h-5 w-5 text-medical-teal" />
              Imprimir documentos
            </DialogTitle>
            <DialogDescription>
              Salen idénticos a los formatos originales, con los datos ya llenados y listos para firmar en físico.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            {documentos.map(doc => {
              const info = PRINT_DOCUMENT_LABELS[doc.id]
              const checked = seleccion.includes(doc.id)
              return (
                <label
                  key={doc.id}
                  className="flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors hover:bg-muted/50"
                >
                  <Checkbox checked={checked} onCheckedChange={v => toggle(doc.id, v === true)} className="mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{info.titulo}</p>
                    <p className="text-xs text-muted-foreground">
                      {info.detalle} ·{" "}
                      {capturados[doc.id] ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600">
                          <CheckCircle2 className="h-3 w-3" /> datos capturados
                        </span>
                      ) : (
                        <span className="text-amber-600">sin captura digital, sale con los datos del paciente</span>
                      )}
                    </p>
                  </div>
                </label>
              )
            })}
          </div>

          <Button
            onClick={() => imprimir(seleccion)}
            disabled={!seleccion.length || printing}
            className="w-full bg-medical-teal text-white hover:bg-medical-teal/90"
          >
            <Printer className="mr-2 h-4 w-4" />
            Imprimir seleccionados ({seleccion.length})
          </Button>

          <div className="rounded-xl border bg-muted/30 p-4">
            <p className="mb-1 flex items-center gap-2 text-sm font-semibold">
              <Wifi className="h-4 w-4 text-medical-teal" />
              Conectar una impresora WiFi
            </p>
            <p className="mb-3 text-xs text-muted-foreground">
              El navegador imprime en cualquier impresora que el equipo tenga agregada. Agrégala una sola vez en cada
              computadora, tablet o teléfono:
            </p>
            <Tabs defaultValue="mac">
              <TabsList className="grid w-full grid-cols-3">
                {GUIAS.map(g => (
                  <TabsTrigger key={g.id} value={g.id} className="text-xs">
                    {g.label}
                  </TabsTrigger>
                ))}
              </TabsList>
              {GUIAS.map(g => (
                <TabsContent key={g.id} value={g.id}>
                  <ol className="list-decimal space-y-1.5 pl-5 text-xs leading-relaxed">
                    {g.pasos.map(p => (
                      <li key={p}>{p}</li>
                    ))}
                  </ol>
                </TabsContent>
              ))}
            </Tabs>
            <div className="mt-3 border-t pt-3">
              <p className="mb-1 text-xs font-semibold">En el diálogo de impresión:</p>
              <ul className="list-disc space-y-1 pl-5 text-xs text-muted-foreground">
                {CONSEJOS.map(c => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
