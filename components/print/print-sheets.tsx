"use client"

import { Fragment, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import type { AutorizacionPrintData, ContratoPrintData, PrintDocument } from "@/lib/print-documents"
import {
  SECCIONES_HISTORIA,
  camposAdicionales,
  formatearValor,
  totalPartida,
  totalesPlan,
  type CampoSiNo,
  type CampoTexto,
  type HistoriaPrintData,
  type OdontogramaImpreso,
  type PlanImpreso,
  type SeccionHistoria,
} from "@/lib/historia-clinica-print"

// Fuentes de los formatos originales. Carlito y Caladea son métricamente
// idénticas a Calibri y Cambria, así que el texto ocupa el mismo espacio
// aunque el equipo no tenga Microsoft Office.
const CALIBRI = "Calibri, Carlito, 'Helvetica Neue', Arial, sans-serif"
const CAMBRIA = "Cambria, Caladea, Georgia, 'Times New Roman', serif"
const INK = "#000"

const PAGE_STYLE: CSSProperties = {
  width: "8.5in",
  height: "calc(11in - 1px)",
  position: "relative",
  overflow: "hidden",
  background: "#fff",
  color: INK,
  boxSizing: "border-box",
}

const MONEY_RE = /^\$?\s*[\d,]+(\.\d+)?$/

// Da formato de miles a importes capturados como número ("12500" → "12,500.00").
export function formatMoney(value: string) {
  if (!value || !MONEY_RE.test(value.trim())) return value
  const n = Number(value.replace(/[$,\s]/g, ""))
  if (!Number.isFinite(n)) return value
  return n.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

// Reparte un texto largo en varias líneas según su capacidad aproximada en caracteres.
function splitAcrossLines(value: string, capacities: number[]) {
  const words = value.split(/\s+/).filter(Boolean)
  const lines = capacities.map(() => "")
  let line = 0
  for (const word of words) {
    const candidate = lines[line] ? `${lines[line]} ${word}` : word
    if (candidate.length > capacities[line] && lines[line] && line < capacities.length - 1) {
      line++
      lines[line] = word
    } else {
      lines[line] = candidate
    }
  }
  return lines
}

/* ───────────── Autorización de descuentos + Consentimiento ───────────── */

interface FillProps {
  x0: number
  x1: number
  y: number
  value: string
  size?: number
  align?: "left" | "center"
}

// Texto colocado sobre una línea del formato original. Coordenadas en puntos
// (pt) medidas sobre el PDF original; `y` es el borde inferior de la línea.
// Si el texto no cabe, reduce la letra hasta que quepa en la línea.
function Fill({ x0, x1, y, value, size = 10, align = "left" }: FillProps) {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    let s = size
    el.style.fontSize = `${s}pt`
    while (s > 5 && el.scrollWidth > el.clientWidth + 0.5) {
      s -= 0.25
      el.style.fontSize = `${s}pt`
    }
  })

  if (!value) return null
  const height = size * 1.25
  return (
    <div
      ref={ref}
      style={{
        position: "absolute",
        left: `${x0 + 1.5}pt`,
        width: `${x1 - x0 - 3}pt`,
        top: `${y - 1.6 - height}pt`,
        height: `${height}pt`,
        lineHeight: `${height}pt`,
        fontFamily: CALIBRI,
        fontSize: `${size}pt`,
        color: INK,
        whiteSpace: "nowrap",
        overflow: "hidden",
        textAlign: align,
      }}
    >
      {value}
    </div>
  )
}

export function AutorizacionSheet({ data }: { data: AutorizacionPrintData }) {
  const tratamientos =
    data.tratamiento2 || data.tratamiento3
      ? [data.tratamiento, data.tratamiento2, data.tratamiento3]
      : splitAcrossLines(data.tratamiento, [38, 100, 100])

  return (
    <div className="print-sheet" style={PAGE_STYLE}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/formatos/autorizacion-consentimiento.svg"
        alt=""
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      />

      {/* Encabezado */}
      <Fill x0={164} x1={408} y={117} size={9.5} value={data.nombreColaborador} />
      <Fill x0={442} x1={576} y={117} size={9.5} value={data.fecha} align="center" />
      <Fill x0={135} x1={394} y={138} size={9.5} value={data.nombrePaciente} />
      <Fill x0={457} x1={576} y={138} size={9.5} value={data.parentesco} align="center" />
      <Fill x0={55} x1={190} y={159} size={9.5} value={data.cel} align="center" />
      <Fill x0={276} x1={451} y={159} size={9.5} value={data.telContacto} align="center" />
      <Fill x0={481} x1={576} y={159} size={9.5} value={data.edad} align="center" />

      {/* Recuadro empresa */}
      <Fill x0={104} x1={390} y={201} size={11} value={data.empresa} />
      <Fill x0={474} x1={564} y={201} size={11} value={data.antiguedad} align="center" />
      <Fill x0={121} x1={210} y={227} size={11} value={data.noNomina} align="center" />
      <Fill x0={254} x1={400} y={227} size={11} value={data.depto} align="center" />
      <Fill x0={437} x1={563} y={227} size={11} value={data.area} align="center" />

      {/* Recuadro diagnóstico / tratamiento */}
      <Fill x0={127} x1={565} y={282} size={11} value={data.diagnostico} />
      <Fill x0={133} x1={327} y={308} size={11} value={tratamientos[0]} />
      <Fill x0={350} x1={462} y={304} size={11} value={data.rs} align="center" />
      <Fill x0={45} x1={561} y={335} size={11} value={tratamientos[1]} />
      <Fill x0={45} x1={561} y={361} size={11} value={tratamientos[2]} />
      <Fill x0={134} x1={232} y={388} size={11} value={formatMoney(data.costoTotal)} align="center" />
      <Fill x0={338} x1={422} y={388} size={11} value={formatMoney(data.pagoSemanal)} align="center" />
      <Fill x0={510} x1={559} y={388} size={11} value={data.noSemanas} align="center" />
      <Fill x0={116} x1={359} y={414} size={11} value={data.noIncluye} />
      <Fill x0={476} x1={559} y={414} size={11} value={formatMoney(data.pagoEfectivo)} align="center" />

      {/* Párrafo de autorización */}
      <Fill x0={376} x1={524} y={446} size={10} value={data.empresa} align="center" />
      <Fill x0={280} x1={496} y={475} size={10} value={formatMoney(data.montoCredito)} align="center" />
      <Fill x0={86} x1={335} y={556} size={10.5} value={data.nombreFirma} align="center" />

      {/* Consentimiento informado */}
      <Fill x0={132} x1={340} y={681} size={9.5} value={data.nombrePacienteConsentimiento} align="center" />
      <Fill x0={171} x1={206} y={702} size={9.5} value={data.diaAutorizacion} align="center" />
      <Fill x0={245} x1={325} y={702} size={9.5} value={data.mesAutorizacion} align="center" />
      <Fill x0={364} x1={417} y={702} size={9.5} value={data.anioAutorizacion} align="center" />
    </div>
  )
}

// Solo el consentimiento informado, recortado del mismo PDF original (sin la autorización
// de descuentos vía nómina). Es lo que se imprime para pacientes particulares.
const CONSENT_DESDE = 563 // pt del original: justo debajo de "NOMBRE / FIRMA" de la autorización
const CONSENT_HASTA = 752 // pt del original: debajo de la línea de la penalización
const CONSENT_TOP = 40 // pt: posición en la hoja (mismo margen superior que el original)

export function ConsentimientoSheet({ data }: { data: AutorizacionPrintData }) {
  const y = (original: number) => original - CONSENT_DESDE
  return (
    <div className="print-sheet" style={PAGE_STYLE}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: `${CONSENT_TOP}pt`,
          width: "612pt",
          height: `${CONSENT_HASTA - CONSENT_DESDE}pt`,
          overflow: "hidden",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/formatos/autorizacion-consentimiento.svg"
          alt=""
          style={{ position: "absolute", left: 0, top: `-${CONSENT_DESDE}pt`, width: "612pt", height: "792pt" }}
        />
        <Fill x0={132} x1={340} y={y(681)} size={9.5} value={data.nombrePacienteConsentimiento} align="center" />
        <Fill x0={171} x1={206} y={y(702)} size={9.5} value={data.diaAutorizacion} align="center" />
        <Fill x0={245} x1={325} y={y(702)} size={9.5} value={data.mesAutorizacion} align="center" />
        <Fill x0={364} x1={417} y={y(702)} size={9.5} value={data.anioAutorizacion} align="center" />
      </div>
    </div>
  )
}

/* ───────────── Contrato de prestación de servicios ───────────── */

const BODY: CSSProperties = { fontFamily: CAMBRIA, fontSize: "11pt", lineHeight: 1.35 }
const H3: CSSProperties = {
  fontFamily: CALIBRI,
  fontSize: "11pt",
  lineHeight: 1.4,
  fontWeight: 700,
  color: "#4F81BD",
  paddingTop: "10pt",
}
const AFTER = "10pt"

const U = ({ children }: { children: ReactNode }) => <span style={{ textDecoration: "underline" }}>{children}</span>

// Espacio subrayado donde va el dato capturado (o queda en blanco para llenar/firmar a mano).
function Campo({ value = "", width, grow }: { value?: string; width?: string; grow?: boolean }) {
  return (
    <span
      style={{
        display: "inline-block",
        borderBottom: `1px solid ${INK}`,
        minHeight: "1.2em",
        lineHeight: 1.2,
        padding: "0 3pt",
        verticalAlign: "baseline",
        boxSizing: "border-box",
        ...(grow ? { flex: 1, minWidth: "1.2in" } : { width }),
      }}
    >
      {value}
    </span>
  )
}

function Linea({ children, after = AFTER }: { children: ReactNode; after?: string }) {
  return (
    <div style={{ ...BODY, display: "flex", alignItems: "baseline", gap: "4pt", paddingBottom: after }}>{children}</div>
  )
}

const CLAUSULAS = [
  "PRIMERA – OBJETO. EL PRESTADOR se obliga a brindar servicios odontológicos profesionales al PACIENTE conforme al diagnóstico, plan de tratamiento y lineamientos clínicos aceptados por ambas partes, pudiendo requerirse estudios auxiliares para su correcta ejecución.",
  "SEGUNDA – CONSENTIMIENTO INFORMADO. EL PACIENTE declara haber recibido una explicación clara, detallada y suficiente respecto de la naturaleza, beneficios, posibles complicaciones, riesgos y alternativas terapéuticas antes del inicio del tratamiento.",
  "TERCERA – HISTORIAL MÉDICO Y COLABORACIÓN. EL PACIENTE manifiesta haber informado de manera veraz su estado de salud, medicamentos, alergias y enfermedades. Se compromete a cumplir indicaciones, asistir a revisiones y mantener higiene adecuada.",
  "CUARTA – PAGO, FINANCIAMIENTO E INTERESES. El PACIENTE podrá cubrir el tratamiento al contado o mediante financiamiento. En caso de atraso se aplicará un interés moratorio del 5% mensual sobre el saldo pendiente. Los materiales, laboratorios y avances clínicos no son reembolsables.",
  "QUINTA – MODIFICACIÓN DEL PLAN DE TRATAMIENTO. El plan podrá ajustarse conforme a la evolución clínica del PACIENTE. Las modificaciones deberán documentarse y ser aceptadas por el PACIENTE.",
  "SEXTA – GARANTÍAS Y EXCLUSIONES. La garantía aplicará únicamente si el PACIENTE cumple con higiene, controles, revisiones periódicas y cuidados indicados. No existe garantía en casos de enfermedad periodontal activa, bruxismo no controlado, tabaquismo severo, uso indebido o trauma.",
  "SÉPTIMA – PRÓTESIS, ORTODONCIA E IMPLANTES. El PACIENTE entiende que la respuesta biológica, ósea y tisular puede variar. La estabilidad, estética y/o duración del tratamiento dependen de factores individuales y cooperación del PACIENTE. La retención posterior en ortodoncia es obligatoria y su omisión puede generar recaída.",
  "OCTAVA – USO DE IMÁGENES, RADIOGRAFÍAS Y REGISTROS CLÍNICOS. El PACIENTE autoriza la toma de imágenes y radiografías para expediente clínico. El uso de imagnes donde se vea la cara del paciente con fines de difusión requerirá consentimiento adicional; el uso de imagenes dentales o bucales donde no se vea la cara del paciente estará autorizada sin necesidad de otro documento.",
  "NOVENA – PRIVACIDAD Y EXPEDIENTE. La información será resguardada conforme a la Ley Federal de Protección de Datos Personales. El PACIENTE puede solicitar acceso y copias conforme a la legislación aplicable.",
  "DÉCIMA – TERMINACIÓN ANTICIPADA. En caso de cancelación del tratamiento, el PACIENTE deberá liquidar los costos de materiales, análisis, estudios y trabajos ya realizados aunque el tratamiento no concluya.",
  "DÉCIMA PRIMERA – RESPONSABILIDAD. EL PACIENTE reconoce que los resultados dependen de factores biológicos individuales y de su cumplimiento de indicaciones. No se garantizan resultados estéticos específicos salvo que se haya documentado y aceptado por escrito.",
  "DÉCIMA SEGUNDA – INTERVENCIÓN DE OTROS PROFESIONALES. El PACIENTE reconoce y acepta que ciertas fases o procedimientos podrán ser ejecutados total o parcialmente por otros odontólogos o especialistas adscritos bajo dirección clínica. La responsabilidad profesional directa recaerá sobre quien realice cada acto clínico.",
  "DÉCIMA TERCERA – LIMITACIÓN DE RESPONSABILIDAD Y RENUNCIA A ACCIONES PERSONALES. El PACIENTE acepta que la participación de distintos profesionales es parte del proceso clínico y RENUNCIA a dirigir reclamaciones o demandas personales contra el representante de la clínica por actos realizados directamente por otro profesional tratante, sin perjuicio de los derechos legales aplicables en caso de culpa comprobada.",
  "DÉCIMA CUARTA – JURISDICCIÓN. Para la interpretación y cumplimiento del presente contrato, las partes se someten expresamente a la jurisdicción de los tribunales competentes en León, Guanajuato.",
  "DÉCIMA QUINTA – TERMINO DE TRATAMIENTO. Si el tratamiento termina antes de que el paciente termine de pagar, el paciente se vee n la obligación de terminar de pagar el mismo de la misma forma que se haya acordado desde el principio.",
]

const PRESTADOR = [
  "IV. GENERALES DELPRESTADOR DEL SERVICIO:",
  "Nombre Completo: Dr. Erick Alejandro Mancilla Chio",
  "Cédula Profesional: 8176924 (Secretaría de Salubridad Pública, México)",
  "Teléfono de Contacto: 477 266 0892",
  "Correo Electrónico: dents23erick@gmail.com",
  "Domicilio Profesional 1: Calzada Tepeyac #701, Esq. Mariano Escobedo, Col. León Moderno, León, Gto.",
  "Domicilio Profesional 2: Blvd. Aeropuerto #101, Piso 11, Consultorio 1116, Col. Villas de Santa Julia, León, Gto.",
  "",
  "El PACIENTE reconoce que los datos anteriores corresponden al profesional responsable que dirige la atención, y que ha sido informado sobre su identidad, atribuciones profesionales y establecimiento clínico.",
]

interface Block {
  node: ReactNode
  keepNext?: boolean
}

function contratoBlocks(d: ContratoPrintData): Block[] {
  const anio = d.anio.length === 4 && d.anio.startsWith("20") ? d.anio.slice(2) : d.anio
  const plan = [d.planTratamiento, d.planTratamiento2].filter(Boolean).join(" ")
  const blank = <div style={{ ...BODY, paddingBottom: AFTER }}>&nbsp;</div>
  const dobleLinea = (
    <div style={{ ...BODY, paddingBottom: AFTER }}>
      &nbsp;
      <br />
      &nbsp;
    </div>
  )
  const parrafo = (children: ReactNode, extra?: CSSProperties) => (
    <div style={{ ...BODY, paddingBottom: AFTER, ...extra }}>{children}</div>
  )
  const lista = (children: ReactNode, marker: string, left: string, last: boolean) => (
    <div style={{ ...BODY, display: "flex", paddingLeft: left, paddingBottom: last ? AFTER : 0 }}>
      <span style={{ width: "0.25in", marginLeft: "-0.25in", flexShrink: 0 }}>{marker}</span>
      <span style={{ flex: 1 }}>{children}</span>
    </div>
  )
  const h3 = (children: ReactNode) => <div style={H3}>{children}</div>
  const bullets = [
    "Elaboración de su expediente clínico.",
    "Diagnóstico y tratamiento dental.",
    "Seguimiento médico y citas.",
    "Facturación y gestion de pagos.",
  ]

  return [
    {
      node: (
        <div style={{ ...BODY, textAlign: "center", paddingBottom: AFTER, lineHeight: 1 }}>
          <div style={{ width: "2in", height: "1.674in", overflow: "hidden", margin: "0 auto" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/formatos/contrato-logo.png" alt="Dent's 23" style={{ width: "2in", height: "2in", display: "block" }} />
          </div>
        </div>
      ),
    },
    {
      node: (
        <div
          style={{
            fontFamily: CALIBRI,
            fontSize: "13pt",
            lineHeight: 1.4,
            fontWeight: 700,
            color: "#4F81BD",
            textAlign: "center",
            paddingTop: "10pt",
          }}
        >
          CONTRATO DE PRESTACIÓN DE SERVICIOS ODONTOLÓGICOS
        </div>
      ),
    },
    { node: blank },
    {
      node: parrafo(
        <>
          <b><i>Suc. León Moderno</i></b>: Calzada Tepeyac #701, Esq. Mariano Escobedo, León, Gto.
        </>,
        { textAlign: "center" },
      ),
    },
    {
      node: parrafo(
        <>
          <b><i>Suc. Hospital MAC</i></b>: Blvd. Aeropuerto #101, Piso 11, Consultorio 1116, León, Gto.
        </>,
        { textAlign: "center" },
      ),
    },
    {
      node: parrafo(
        "AVISO IMPORTANTE: Este documento está realizado en base a las normas oficiales Mexicanas (NOM) para el ejercicio de la práctica odontológica y el manejo de expedients clínicos.",
      ),
    },
    {
      node: parrafo(
        "AVISO DE PRIVACIDAD: Sus datos personales serán tratados conforme a la ley de protección de datos personales. La información proporcionada será utilizada exclusivamente para:",
      ),
    },
    ...bullets.map((b, i) => ({ node: lista(b, "•", "0.5in", i === bullets.length - 1) })),
    { node: parrafo("Sus datos están protegidos y no serán compartidos con terceros sin su concentimiento.") },
    {
      node: parrafo(
        "VERACIDAD: Al completer este formulario, usted acepta que la información proporcionada es verídica y completa, y autoriza al personal medico de Dent´s 23 a utilizarla para su atención dental.",
      ),
    },
    {
      node: parrafo(
        "He leido y acepto los AVISOS LEGALES, EL AVISO DE PRIVACIDAD y las NORMAS OFICIALES (NOM) mencionadas anteriormente.",
      ),
    },
    {
      node: parrafo(
        <>
          FIRMA&nbsp;&nbsp;&nbsp;
          <Campo width="4.15in" />
        </>,
        { textAlign: "center" },
      ),
    },
    { node: dobleLinea },
    { node: h3("I. DATOS DEL PACIENTE"), keepNext: true },
    {
      node: (
        <Linea>
          <U>Nombre:</U>
          <Campo grow value={d.nombre} />
        </Linea>
      ),
    },
    {
      node: (
        <Linea>
          <U>Edad:</U>
          <Campo width="0.55in" value={d.edad} />
          <span>años</span>
          <span style={{ marginLeft: "8pt" }}>Teléfono:</span>
          <Campo grow value={d.telefono} />
          <U>Whatsapp:</U>
          <Campo grow value={d.whatsapp} />
        </Linea>
      ),
    },
    {
      node: (
        <Linea>
          <U>Correo</U>
          <Campo grow value={d.correo} />
        </Linea>
      ),
    },
    {
      node: (
        <Linea>
          <span>Domicilio:&nbsp; Calle</span>
          <Campo grow value={d.calle} />
        </Linea>
      ),
    },
    {
      node: (
        <Linea>
          <span>
            Número <U>exterior:</U>
          </span>
          <Campo grow value={d.numExterior} />
          <span>
            Número <U>interior:</U>
          </span>
          <Campo grow value={d.numInterior} />
        </Linea>
      ),
    },
    {
      node: (
        <Linea>
          <U>Colonia:</U>
          <Campo grow value={d.colonia} />
        </Linea>
      ),
    },
    {
      node: (
        <div style={{ paddingBottom: AFTER }}>
          <Linea after="0">
            <U>Ciudad:</U>
            <Campo grow value={d.ciudad} />
            <U>Estado:</U>
            <Campo grow value={d.estado} />
          </Linea>
          <div style={BODY}>&nbsp;</div>
        </div>
      ),
    },
    { node: h3("II. TRATAMIENTO PLANIFICADO"), keepNext: true },
    {
      node: (
        <Linea>
          <U>Diagnóstico Clínico:</U>
          <Campo grow value={d.diagnosticoClinico} />
        </Linea>
      ),
    },
    {
      node: (
        <Linea>
          <span>
            Plan de tratamiento<U>:</U>
          </span>
          <Campo grow value={plan} />
        </Linea>
      ),
    },
    {
      // Cruz para anotar piezas dentales (líneas ancladas en el formato original)
      node: (
        <div style={{ position: "relative" }}>
          <div style={{ ...BODY, paddingBottom: AFTER }}>RESINAS</div>
          <div style={{ ...BODY, paddingBottom: AFTER, paddingLeft: "1in" }}>____</div>
          <div style={{ ...BODY, paddingBottom: AFTER }}>&nbsp;</div>
          <div style={{ ...BODY, paddingBottom: AFTER, paddingLeft: "0.5in" }}>
            <span style={{ paddingLeft: "0.6in", textDecoration: "underline", whiteSpace: "pre" }}>     __</span>
          </div>
          <span
            style={{
              position: "absolute",
              left: "3.556in",
              top: "13.8pt",
              width: "3pt",
              height: "83.5pt",
              background: "#C0504D",
            }}
          />
          <span
            style={{
              position: "absolute",
              left: "1.375in",
              top: "53pt",
              width: "4.53in",
              height: "3pt",
              background: "#C0504D",
            }}
          />
        </div>
      ),
    },
    { node: <div style={{ ...H3 }}>&nbsp;</div> },
    { node: h3("III. PRESUPUESTO"), keepNext: true },
    {
      node: (
        <Linea>
          <span>
            Costo Total del Tratamiento <U>(MXN):</U>
          </span>
          <Campo grow value={d.costoTotal ? `$${formatMoney(d.costoTotal)}` : ""} />
        </Linea>
      ),
    },
    {
      node: (
        <Linea>
          <U>Pago semanal:</U>
          <Campo grow value={d.pagoSemanal ? `$${formatMoney(d.pagoSemanal)}` : ""} />
          <span>
            Número <U>de Semanas:</U>
          </span>
          <Campo grow value={d.numSemanas} />
        </Linea>
      ),
    },
    {
      node: (
        <Linea>
          <U>Duración Estimada del Tratamiento:</U>
          <Campo grow value={d.duracionEstimada} />
        </Linea>
      ),
    },
    {
      node: (
        <Linea>
          <U>Forma de pago para domiciliación:</U>
          <Campo grow value={d.formaPago} />
        </Linea>
      ),
    },
    {
      node: (
        <Linea>
          <U>Banco donde recibo mi nómina:</U>
          <Campo grow value={d.bancoNomina} />
        </Linea>
      ),
    },
    {
      node: (
        <Linea>
          <U>Numero de cuenta :</U>
          <Campo grow value={d.numeroCuenta} />
        </Linea>
      ),
    },
    {
      node: (
        <Linea>
          <U>Numero de cuenta clabe:</U>
          <Campo grow value={d.numeroCuentaClabe} />
        </Linea>
      ),
    },
    { node: blank },
    { node: dobleLinea },
    ...PRESTADOR.map((linea, i) => ({
      node: (
        <div style={{ ...H3, paddingTop: i === 0 ? H3.paddingTop : 0 }}>{linea || <>&nbsp;</>}</div>
      ),
      keepNext: i === 0,
    })),
    { node: h3("V. CLÁUSULAS"), keepNext: true },
    ...CLAUSULAS.map((c, i) => ({ node: lista(c, `${i + 1}.`, "0.25in", i === CLAUSULAS.length - 1) })),
    {
      node: (
        <div>
          {h3("VI. ACEPTACIÓN Y FIRMAS")}
          {parrafo(
            <>
              Declaro haber leído y comprendido la totalidad del presente contrato y que he recibido explicaciones claras a
              mis preguntas.
              <br />
              &nbsp;
            </>,
          )}
          <Linea>
            <U>PACIENTE:</U>
            <Campo width="3.4in" value={d.pacienteNombre} />
          </Linea>
          <Linea>
            <U>FIRMA:</U>
            <Campo grow />
          </Linea>
          <Linea>
            <span>LUGAR Y FECHA:</span>
            <U>León, Guanajuato a</U>
            <Campo width="0.5in" value={d.dia} />
            <U>de</U>
            <Campo width="1.3in" value={d.mes} />
            <U>del 20</U>
            <Campo width="0.45in" value={anio} />
          </Linea>
          <Linea>
            <U>PRESTADOR: Dr. Erick Alejandro Mancilla Chio&nbsp;&nbsp;FIRMA:</U>
            <Campo grow />
          </Linea>
          <Linea>
            <U>MEDICO QUE LLENA ESTE DOCUMENTO:</U>
            <Campo grow value={d.medicoLlena} />
          </Linea>
          <Linea>
            <U>FIRMA:</U>
            <Campo grow />
          </Linea>
        </div>
      ),
    },
  ]
}

// Reparte bloques en hojas carta: mide cada bloque y abre hoja nueva cuando ya no cabe.
function PaginatedSheets({
  blocks,
  pageStyle,
  contentWidth,
  contentHeightPx,
  footer,
  onReady,
  dataKey,
}: {
  blocks: Block[]
  pageStyle: CSSProperties
  contentWidth: string
  contentHeightPx: number
  footer?: (page: number, total: number) => ReactNode
  onReady?: () => void
  dataKey: string
}) {
  const measureRef = useRef<HTMLDivElement>(null)
  const [pages, setPages] = useState<number[][] | null>(null)

  useLayoutEffect(() => {
    setPages(null)
  }, [dataKey])

  useLayoutEffect(() => {
    if (pages || !measureRef.current) return
    const heights = Array.from(measureRef.current.children).map(el => el.getBoundingClientRect().height)
    const result: number[][] = [[]]
    let used = 0
    heights.forEach((h, i) => {
      const current = result[result.length - 1]
      const needed = blocks[i].keepNext && heights[i + 1] !== undefined ? h + heights[i + 1] : h
      if (current.length && used + needed > contentHeightPx) {
        result.push([])
        used = 0
      }
      result[result.length - 1].push(i)
      used += h
    })
    setPages(result)
  })

  useEffect(() => {
    if (pages) onReady?.()
  }, [pages, onReady])

  if (!pages) {
    return (
      <div ref={measureRef} style={{ width: contentWidth, position: "absolute", visibility: "hidden" }} aria-hidden>
        {blocks.map((b, i) => (
          <Fragment key={i}>{b.node}</Fragment>
        ))}
      </div>
    )
  }

  return (
    <>
      {pages.map((indices, p) => (
        <div key={p} className="print-sheet" style={pageStyle}>
          {indices.map(i => (
            <Fragment key={i}>{blocks[i].node}</Fragment>
          ))}
          {footer?.(p + 1, pages.length)}
        </div>
      ))}
    </>
  )
}

// Página carta con los márgenes del documento Word original (1" arriba/abajo, 1.25" a los lados).
const CONTRATO_PAGE: CSSProperties = { ...PAGE_STYLE, padding: "1in 1.25in" }

export function ContratoSheet({ data, onReady }: { data: ContratoPrintData; onReady?: () => void }) {
  return (
    <PaginatedSheets
      blocks={contratoBlocks(data)}
      pageStyle={CONTRATO_PAGE}
      contentWidth="6in"
      contentHeightPx={9 * 96}
      onReady={onReady}
      dataKey={JSON.stringify(data)}
    />
  )
}

/* ───────────── Historia clínica ───────────── */

const AZUL = "#1F4E79"
const HC_TEXT: CSSProperties = { fontFamily: CALIBRI, fontSize: "9.5pt", lineHeight: 1.3, color: INK }
const HC_PAGE: CSSProperties = { ...PAGE_STYLE, padding: "0.55in 0.6in 0.8in" }

const COLOR_TRATAMIENTO: Record<string, string> = {
  RS: "#1D4ED8",
  EXT: "#DC2626",
  QX: "#EA580C",
  END: "#7E22CE",
  CORONA: "#A16207",
  LIMPIEZA: "#15803D",
}

const ARRIBA = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28]
const ABAJO = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38]

function chunk<T>(items: T[], size: number) {
  const out: T[][] = []
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size))
  return out
}

function TituloSeccion({ children }: { children: ReactNode }) {
  return (
    <div style={{ paddingTop: "8pt", paddingBottom: "3pt" }}>
      <div
        style={{
          ...HC_TEXT,
          fontWeight: 700,
          fontSize: "10pt",
          color: AZUL,
          textTransform: "uppercase",
          letterSpacing: "0.04em",
          borderBottom: `1.5pt solid ${AZUL}`,
          paddingBottom: "1.5pt",
        }}
      >
        {children}
      </div>
    </div>
  )
}

function CampoHC({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ ...HC_TEXT, display: "flex", alignItems: "baseline", gap: "4pt", flex: 1, minWidth: 0 }}>
      <span style={{ fontWeight: 700, whiteSpace: "nowrap" }}>{label}:</span>
      <span style={{ flex: 1, minWidth: "0.6in", borderBottom: "0.75pt solid #555", minHeight: "1.3em", wordBreak: "break-word" }}>
        {value}
      </span>
    </div>
  )
}

function Casilla({ marcada }: { marcada: boolean }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: "8.5pt",
        height: "8.5pt",
        border: "0.75pt solid #333",
        fontSize: "8pt",
        fontWeight: 700,
        lineHeight: 1,
        verticalAlign: "-1pt",
      }}
    >
      {marcada ? "X" : ""}
    </span>
  )
}

function SiNoHC({ campo, historia }: { campo: CampoSiNo; historia: Record<string, any> }) {
  const valor = historia[campo.key]
  const detalle = (campo.detalles || []).map(k => formatearValor(historia[k])).filter(Boolean).join(" · ")
  const otro = valor && valor !== "si" && valor !== "no" ? formatearValor(valor) : ""
  return (
    <div style={{ ...HC_TEXT, flex: 1, minWidth: 0, display: "flex", gap: "5pt", alignItems: "baseline" }}>
      <span style={{ flex: 1 }}>
        {campo.label}
        {(detalle || otro) && <span style={{ color: "#333", fontStyle: "italic" }}> — {[otro, detalle].filter(Boolean).join(" · ")}</span>}
      </span>
      <span style={{ whiteSpace: "nowrap", fontSize: "8.5pt" }}>
        Sí <Casilla marcada={valor === "si" || valor === true} /> No <Casilla marcada={valor === "no" || valor === false} />
      </span>
    </div>
  )
}

const fila = (children: ReactNode, gap = "14pt") => (
  <div style={{ display: "flex", gap, paddingBottom: "3.5pt", alignItems: "flex-start" }}>{children}</div>
)

function seccionBlocks(seccion: SeccionHistoria, historia: Record<string, any>): Block[] {
  const blocks: Block[] = [{ node: <TituloSeccion>{seccion.titulo}</TituloSeccion>, keepNext: true }]
  const campos = seccion.campos || []
  // "Detalles" y "Observaciones" complementan las preguntas Sí/No, así que van al final.
  const esComplemento = (c: CampoTexto) => /(Detalles|Observaciones)$|^observaciones/.test(c.key)
  const completos = campos.filter(c => c.ancho === "completo" && !esComplemento(c))
  const complementos = campos.filter(c => c.ancho === "completo" && esComplemento(c))
  const pares = chunk(campos.filter(c => c.ancho !== "completo"), 2)
  const completo = (c: CampoTexto) => ({ node: fila(<CampoHC label={c.label} value={formatearValor(historia[c.key])} />) })

  completos.forEach(c => blocks.push(completo(c)))
  pares.forEach(par =>
    blocks.push({
      node: fila(
        <>
          {par.map(c => (
            <CampoHC key={c.key} label={c.label} value={formatearValor(historia[c.key])} />
          ))}
          {par.length === 1 && <div style={{ flex: 1 }} />}
        </>,
      ),
    }),
  )
  chunk(seccion.sino || [], 2).forEach(par =>
    blocks.push({
      node: fila(
        <>
          {par.map(c => (
            <SiNoHC key={c.key} campo={c} historia={historia} />
          ))}
          {par.length === 1 && <div style={{ flex: 1 }} />}
        </>,
        "22pt",
      ),
    }),
  )
  complementos.forEach(c => blocks.push(completo(c)))
  return blocks
}

function OdontogramaImpresoView({ titulo, data, notas }: { titulo: string; data: OdontogramaImpreso; notas: string }) {
  const dientes = data?.dientes || {}
  const fila = (numeros: number[], arriba: boolean) => (
    <div style={{ display: "flex" }}>
      {numeros.map((n, i) => {
        const tx = (dientes[n]?.tratamientos || []).filter(Boolean)
        return (
          <div
            key={n}
            style={{
              flex: 1,
              height: "0.48in",
              border: "0.75pt solid #777",
              borderLeft: i === 8 ? `2pt solid ${AZUL}` : "0.75pt solid #777",
              marginLeft: i === 0 ? 0 : "-0.75pt",
              marginTop: arriba ? 0 : "-0.75pt",
              display: "flex",
              flexDirection: arriba ? "column" : "column-reverse",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "1.5pt 0",
              background: tx.length ? "#F3F6FA" : "#fff",
            }}
          >
            <span style={{ ...HC_TEXT, fontSize: "8pt", fontWeight: 700, color: "#444" }}>{n}</span>
            <span style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              {tx.map(t => (
                <span key={t} style={{ ...HC_TEXT, fontSize: "6.5pt", fontWeight: 700, lineHeight: 1.05, color: COLOR_TRATAMIENTO[t] || INK }}>
                  {t === "LIMPIEZA" ? "LIMP" : t === "CORONA" ? "COR" : t}
                </span>
              ))}
            </span>
          </div>
        )
      })}
    </div>
  )
  return (
    <div style={{ paddingBottom: "4pt" }}>
      <TituloSeccion>{titulo}</TituloSeccion>
      <div style={{ ...HC_TEXT, fontSize: "8pt", display: "flex", justifyContent: "space-between", color: "#444", paddingBottom: "2pt" }}>
        <span>Derecha del paciente</span>
        <span>Izquierda del paciente</span>
      </div>
      {fila(ARRIBA, true)}
      {fila(ABAJO, false)}
      <div style={{ ...HC_TEXT, fontSize: "7.5pt", display: "flex", gap: "10pt", paddingTop: "3pt", flexWrap: "wrap" }}>
        {[
          ["RS", "Resina"],
          ["EXT", "Extracción"],
          ["QX", "Cirugía"],
          ["END", "Endodoncia"],
          ["COR", "Corona"],
          ["LIMP", "Limpieza"],
        ].map(([code, label], i) => (
          <span key={code}>
            <b style={{ color: Object.values(COLOR_TRATAMIENTO)[i] }}>{code}</b> {label}
          </span>
        ))}
      </div>
      <div style={{ paddingTop: "5pt" }}>
        <CampoHC label="Notas" value={notas} />
      </div>
    </div>
  )
}

const pesos = (n: number) => `$${n.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

function PlanTratamientoView({ plan }: { plan: PlanImpreso | null }) {
  const celda: CSSProperties = { ...HC_TEXT, border: "0.75pt solid #777", padding: "2.5pt 5pt" }
  const items = plan?.items || []
  const totales = plan ? totalesPlan(plan) : null
  return (
    <div style={{ paddingBottom: "4pt" }}>
      <TituloSeccion>Plan de tratamiento y presupuesto</TituloSeccion>
      {fila(
        <>
          <CampoHC label="Tipo de plan" value={formatearValor(plan?.tipoPlan)} />
          <CampoHC label="Folio" value={formatearValor(plan?.folio)} />
        </>,
      )}
      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "2pt" }}>
        <thead>
          <tr style={{ background: "#E8EEF5" }}>
            <th style={{ ...celda, textAlign: "left" }}>Tratamiento</th>
            <th style={{ ...celda, width: "0.8in" }}>Cantidad</th>
            <th style={{ ...celda, width: "1.2in" }}>Costo unitario</th>
            <th style={{ ...celda, width: "1.2in" }}>Total</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, i) => {
            const total = totalPartida(item)
            return (
              <tr key={i}>
                <td style={celda}>{item.descripcion}</td>
                <td style={{ ...celda, textAlign: "center" }}>{item.cantidad || ""}</td>
                <td style={{ ...celda, textAlign: "right" }}>{item.costoUnitario ? pesos(Number(String(item.costoUnitario).replace(/[$,\s]/g, "")) || 0) : ""}</td>
                <td style={{ ...celda, textAlign: "right" }}>{total ? pesos(total) : ""}</td>
              </tr>
            )
          })}
          {totales && (
            <>
              <tr>
                <td colSpan={3} style={{ ...celda, textAlign: "right", fontWeight: 700 }}>Total del tratamiento</td>
                <td style={{ ...celda, textAlign: "right", fontWeight: 700 }}>{pesos(totales.total)}</td>
              </tr>
              {plan?.tipoPlan === "interna" && (
                <tr>
                  <td colSpan={3} style={{ ...celda, textAlign: "right" }}>Subsidio ({plan.subsidio}%)</td>
                  <td style={{ ...celda, textAlign: "right" }}>-{pesos(totales.subsidio)}</td>
                </tr>
              )}
              <tr>
                <td colSpan={3} style={{ ...celda, textAlign: "right", fontWeight: 700 }}>Monto a pagar</td>
                <td style={{ ...celda, textAlign: "right", fontWeight: 700 }}>{pesos(totales.aPagar)}</td>
              </tr>
              <tr>
                <td colSpan={3} style={{ ...celda, textAlign: "right" }}>
                  Pago semanal ({plan?.semanas || 0} semanas)
                </td>
                <td style={{ ...celda, textAlign: "right" }}>{pesos(totales.porSemana)}</td>
              </tr>
            </>
          )}
        </tbody>
      </table>
      <div style={{ paddingTop: "5pt" }}>
        <CampoHC label="Notas del plan" value={formatearValor(plan?.notas)} />
      </div>
    </div>
  )
}

function historiaBlocks(d: HistoriaPrintData): Block[] {
  const h = d.historia
  const blocks: Block[] = [
    {
      node: (
        <div style={{ display: "flex", alignItems: "center", gap: "12pt", paddingBottom: "6pt", borderBottom: `2pt solid ${AZUL}` }}>
          <div style={{ width: "0.95in", height: "0.8in", overflow: "hidden", flexShrink: 0 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/formatos/contrato-logo.png" alt="Dent's 23" style={{ width: "0.95in", height: "0.95in", display: "block" }} />
          </div>
          <div style={{ flex: 1, textAlign: "center" }}>
            <div style={{ ...HC_TEXT, fontSize: "15pt", fontWeight: 700, color: AZUL, letterSpacing: "0.03em" }}>
              HISTORIA CLÍNICA ODONTOLÓGICA
            </div>
            <div style={{ ...HC_TEXT, fontSize: "8.5pt", color: "#333" }}>
              Suc. León Moderno: Calzada Tepeyac #701, Esq. Mariano Escobedo, León, Gto.
              <br />
              Suc. Hospital MAC: Blvd. Aeropuerto #101, Piso 11, Consultorio 1116, León, Gto.
            </div>
          </div>
          <div style={{ ...HC_TEXT, width: "1.45in", border: `1pt solid ${AZUL}`, flexShrink: 0 }}>
            <div style={{ padding: "3pt 5pt", borderBottom: `0.75pt solid ${AZUL}` }}>
              <b>Folio:</b> {d.folio}
            </div>
            <div style={{ padding: "3pt 5pt" }}>
              <b>Fecha:</b> {d.fecha}
            </div>
          </div>
        </div>
      ),
    },
  ]

  SECCIONES_HISTORIA.forEach(seccion => blocks.push(...seccionBlocks(seccion, h)))

  const extra = camposAdicionales(h)
  if (extra.length) {
    blocks.push(...seccionBlocks({ titulo: "Otros datos capturados", campos: extra }, h))
  }

  blocks.push({ node: <OdontogramaImpresoView titulo="Odontograma inicial" data={d.odontogramaInicial} notas={d.notasMedico} /> })
  blocks.push({
    node: <OdontogramaImpresoView titulo="Odontograma posterior a estudios auxiliares" data={d.odontogramaFinal} notas={d.notasOdontogramaFinal} />,
  })
  blocks.push({ node: <PlanTratamientoView plan={d.plan} /> })

  const firma = (titulo: string, nombre: string, extraLinea?: string) => (
    <div style={{ flex: 1, textAlign: "center" }}>
      <div style={{ ...HC_TEXT, minHeight: "1.3em" }}>{nombre}</div>
      <div style={{ borderTop: "0.75pt solid #000", marginTop: "30pt", paddingTop: "2pt", ...HC_TEXT, fontSize: "8.5pt" }}>
        {titulo}
        {extraLinea && <div>{extraLinea}</div>}
      </div>
    </div>
  )
  const responsable = formatearValor(h.esMenor) === "Sí" ? formatearValor(h.nombreTutor || h.nombreMadre || h.nombrePadre) : formatearValor(h.nombre)
  blocks.push({
    node: (
      <div style={{ paddingTop: "10pt" }}>
        <TituloSeccion>Firmas</TituloSeccion>
        <p style={{ ...HC_TEXT, paddingBottom: "4pt" }}>
          Declaro bajo protesta de decir verdad que la información proporcionada en esta historia clínica es verídica y completa.
        </p>
        <div style={{ display: "flex", gap: "40pt", paddingTop: "18pt" }}>
          {firma("Nombre y firma del paciente o responsable", responsable)}
          {firma(
            "Nombre y firma del odontólogo tratante",
            formatearValor(h.odontologoTratante),
            h.cedulaProfesional ? `Céd. Prof. ${formatearValor(h.cedulaProfesional)}` : undefined,
          )}
        </div>
      </div>
    ),
  })
  return blocks
}

export function HistoriaClinicaSheet({ data, onReady }: { data: HistoriaPrintData; onReady?: () => void }) {
  const nombre = formatearValor(data.historia.nombre)
  return (
    <PaginatedSheets
      blocks={historiaBlocks(data)}
      pageStyle={HC_PAGE}
      contentWidth="7.3in"
      contentHeightPx={9.65 * 96}
      onReady={onReady}
      dataKey={JSON.stringify(data)}
      footer={(page, total) => (
        <div
          style={{
            ...HC_TEXT,
            position: "absolute",
            left: "0.6in",
            right: "0.6in",
            bottom: "0.4in",
            fontSize: "7.5pt",
            color: "#555",
            display: "flex",
            justifyContent: "space-between",
            borderTop: "0.5pt solid #aaa",
            paddingTop: "2pt",
          }}
        >
          <span>
            Dent&apos;s 23 · Historia clínica{nombre ? ` · ${nombre}` : ""}
            {data.folio ? ` · Folio ${data.folio}` : ""}
          </span>
          <span>
            Página {page} de {total}
          </span>
        </div>
      )}
    />
  )
}

const PAGINADOS = new Set(["contrato", "historia"])

export function PrintDocumentsView({ documentos, onReady }: { documentos: PrintDocument[]; onReady?: () => void }) {
  const pendientes = useRef(documentos.filter(d => PAGINADOS.has(d.id)).length)
  const avisado = useRef(false)

  const marcarListo = useRef(() => {
    pendientes.current -= 1
    if (pendientes.current <= 0 && !avisado.current) {
      avisado.current = true
      onReady?.()
    }
  }).current

  useEffect(() => {
    if (pendientes.current === 0 && !avisado.current) {
      avisado.current = true
      onReady?.()
    }
  }, [onReady])

  return (
    <>
      {documentos.map((doc, i) =>
        doc.id === "historia" && doc.historia ? (
          <HistoriaClinicaSheet key={i} data={doc.historia} onReady={marcarListo} />
        ) : doc.id === "autorizacion" && doc.autorizacion ? (
          <AutorizacionSheet key={i} data={doc.autorizacion} />
        ) : doc.id === "consentimiento" && doc.autorizacion ? (
          <ConsentimientoSheet key={i} data={doc.autorizacion} />
        ) : doc.id === "contrato" && doc.contrato ? (
          <ContratoSheet key={i} data={doc.contrato} onReady={marcarListo} />
        ) : null,
      )}
    </>
  )
}
