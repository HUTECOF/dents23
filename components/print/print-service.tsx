"use client"

import { createRoot, type Root } from "react-dom/client"
import type { PrintDocument } from "@/lib/print-documents"
import { PrintDocumentsView } from "./print-sheets"

const FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Caladea:ital,wght@0,400;0,700;1,400;1,700&family=Carlito:ital,wght@0,400;0,700;1,400;1,700&display=block"

let fontsPromise: Promise<void> | null = null

// Carga (una sola vez) las fuentes compatibles con Calibri/Cambria.
// Si no hay internet se usan las fuentes del sistema.
export function ensurePrintFonts() {
  if (typeof document === "undefined") return Promise.resolve()
  if (fontsPromise) return fontsPromise

  fontsPromise = new Promise<void>(resolve => {
    const done = () => {
      const faces = ["Caladea", "Carlito"].flatMap(f => [
        `11pt ${f}`,
        `bold 11pt ${f}`,
        `italic 11pt ${f}`,
        `italic bold 11pt ${f}`,
      ])
      Promise.all(faces.map(face => document.fonts.load(face).catch(() => [])))
        .then(() => resolve())
        .catch(() => resolve())
    }
    const link = document.createElement("link")
    link.rel = "stylesheet"
    link.href = FONTS_HREF
    link.onload = done
    link.onerror = () => resolve()
    document.head.appendChild(link)
  })

  return Promise.race([fontsPromise, new Promise<void>(r => setTimeout(r, 5000))])
}

const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms))

interface Mounted {
  container: HTMLDivElement
  root: Root
}

let active: Mounted | null = null
let runId = 0

function unmount() {
  if (!active) return
  active.root.unmount()
  active.container.remove()
  document.getElementById("print-page-rules")?.remove()
  document.body.classList.remove("is-printing")
  active = null
}

// Devuelve null si otra impresión empezó mientras esta se preparaba.
async function mountDocuments(documentos: PrintDocument[]) {
  const id = ++runId
  unmount()
  await ensurePrintFonts()
  if (id !== runId) return null

  const container = document.createElement("div")
  container.className = "print-root"
  document.body.appendChild(container)
  const root = createRoot(container)
  active = { container, root }

  await new Promise<void>(resolve => {
    root.render(<PrintDocumentsView documentos={documentos} onReady={resolve} />)
  })

  const images = Array.from(container.querySelectorAll("img"))
  await Promise.race([Promise.all(images.map(img => img.decode().catch(() => undefined))), wait(8000)])
  await wait(60)
  return id === runId ? container : null
}

// Manda a la impresora (diálogo del sistema) los formatos indicados, hoja carta sin márgenes extra.
export async function printDocuments(documentos: PrintDocument[]) {
  if (!documentos.length) return
  if (!(await mountDocuments(documentos))) return

  const style = document.createElement("style")
  style.id = "print-page-rules"
  style.textContent = "@page { size: letter; margin: 0; }"
  document.head.appendChild(style)
  document.body.classList.add("is-printing")

  window.addEventListener("afterprint", () => setTimeout(unmount, 300), { once: true })
  window.print()
}

// Genera un PDF con exactamente las mismas hojas que se imprimen.
export async function exportDocumentsPDF(documentos: PrintDocument[], filename: string) {
  if (!documentos.length) return
  const container = await mountDocuments(documentos)
  if (!container) return
  try {
    const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([import("jspdf"), import("html2canvas")])
    const pdf = new jsPDF({ orientation: "portrait", unit: "in", format: "letter" })
    const sheets = Array.from(container.querySelectorAll<HTMLElement>(".print-sheet"))
    for (let i = 0; i < sheets.length; i++) {
      const canvas = await html2canvas(sheets[i], { scale: 2.5, useCORS: true, backgroundColor: "#ffffff" })
      if (i > 0) pdf.addPage()
      pdf.addImage(canvas.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, 8.5, 11)
    }
    pdf.save(filename)
  } finally {
    unmount()
  }
}
