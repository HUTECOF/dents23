import { toHistoriaPrintData, type HistoriaPrintData } from "./historia-clinica-print"

// Normaliza los datos capturados (formularios digitales y CRM) a los campos
// exactos de los formatos impresos oficiales.

export interface AutorizacionPrintData {
  nombreColaborador: string
  fecha: string
  nombrePaciente: string
  parentesco: string
  cel: string
  telContacto: string
  edad: string
  empresa: string
  antiguedad: string
  noNomina: string
  depto: string
  area: string
  diagnostico: string
  tratamiento: string
  tratamiento2: string
  tratamiento3: string
  rs: string
  costoTotal: string
  pagoSemanal: string
  noSemanas: string
  noIncluye: string
  pagoEfectivo: string
  montoCredito: string
  nombreFirma: string
  nombrePacienteConsentimiento: string
  diaAutorizacion: string
  mesAutorizacion: string
  anioAutorizacion: string
}

export interface ContratoPrintData {
  nombre: string
  edad: string
  telefono: string
  whatsapp: string
  correo: string
  calle: string
  numExterior: string
  numInterior: string
  colonia: string
  ciudad: string
  estado: string
  diagnosticoClinico: string
  planTratamiento: string
  planTratamiento2: string
  costoTotal: string
  pagoSemanal: string
  numSemanas: string
  duracionEstimada: string
  formaPago: string
  bancoNomina: string
  numeroCuenta: string
  numeroCuentaClabe: string
  pacienteNombre: string
  dia: string
  mes: string
  anio: string
  medicoLlena: string
}

export type PrintDocumentId = "historia" | "autorizacion" | "consentimiento" | "contrato"

export interface PrintDocument {
  id: PrintDocumentId
  historia?: HistoriaPrintData
  autorizacion?: AutorizacionPrintData
  contrato?: ContratoPrintData
}

export const PRINT_DOCUMENT_LABELS: Record<PrintDocumentId, { titulo: string; detalle: string }> = {
  historia: {
    titulo: "Historia clínica",
    detalle: "Hojas carta · con odontogramas y plan de tratamiento",
  },
  autorizacion: {
    titulo: "Autorización de descuentos y consentimiento informado",
    detalle: "1 hoja carta · formato original",
  },
  consentimiento: {
    titulo: "Consentimiento informado",
    detalle: "1 hoja carta · sin autorización de descuentos (paciente particular)",
  },
  contrato: {
    titulo: "Contrato de prestación de servicios odontológicos",
    detalle: "Hojas carta · formato original",
  },
}

// Los pacientes particulares nunca firman la autorización de descuentos vía nómina:
// solo se les imprime el consentimiento informado.
export const esParticular = (tipoPaciente: unknown) => String(tipoPaciente || "").toLowerCase() === "particular"

const consentimientoOAutorizacion = (particular: boolean): PrintDocumentId =>
  particular ? "consentimiento" : "autorizacion"

const text = (...values: unknown[]) => {
  for (const value of values) {
    if (value === null || value === undefined) continue
    const str = String(value).trim()
    if (str) return str
  }
  return ""
}

type AnyRecord = Record<string, any>

// Versiones anteriores del formulario guardaban el campo RS en `pagoEfectivo`
// y "PAGO EN EFECTIVO" en `personaDesignada`.
function camposRsYEfectivo(seccion: AnyRecord) {
  if ("rs" in seccion) {
    return { rs: text(seccion.rs), pagoEfectivo: text(seccion.pagoEfectivo) }
  }
  return { rs: text(seccion.pagoEfectivo), pagoEfectivo: text(seccion.personaDesignada) }
}

export function toAutorizacionPrintData(
  seccion: AnyRecord | null | undefined,
  fallback: { paciente?: AnyRecord | null; historia?: AnyRecord | null; contrato?: AnyRecord | null } = {},
): AutorizacionPrintData {
  const s = seccion || {}
  const p = fallback.paciente || {}
  const h = fallback.historia || {}
  const c = fallback.contrato || {}
  const nombre = text(s.nombrePaciente, p.nombre_completo, h.nombre)

  return {
    nombreColaborador: text(s.nombreColaborador, c.colaborador_nombre),
    fecha: text(s.fecha, c.fecha_autorizacion),
    nombrePaciente: nombre,
    parentesco: text(s.parentesco),
    cel: text(s.cel, c.celular_paciente, h.celular, p.telefono),
    telContacto: text(s.telContacto, c.telefono_contacto, h.telefono),
    edad: text(s.edad, c.paciente_edad, p.edad, h.edad),
    empresa: text(s.empresa, c.empresa, p.empresa, h.empresa),
    antiguedad: text(s.antiguedad, c.antiguedad, p.antiguedad, h.antiguedad),
    noNomina: text(s.noNomina, c.numero_nomina),
    depto: text(s.depto, c.departamento),
    area: text(s.area, c.area),
    diagnostico: text(s.diagnostico, c.diagnostico),
    tratamiento: text(s.tratamiento, c.tratamiento),
    tratamiento2: text(s.tratamiento2),
    tratamiento3: text(s.tratamiento3),
    ...camposRsYEfectivo(s),
    costoTotal: text(s.costoTotal, c.costo_total),
    pagoSemanal: text(s.pagoSemanal, c.pago_semanal),
    noSemanas: text(s.noSemanas, c.numero_semanas),
    noIncluye: text(s.noIncluye),
    montoCredito: text(s.montoCredito),
    nombreFirma: text(s.nombreFirma, nombre),
    nombrePacienteConsentimiento: text(s.nombrePacienteConsentimiento, nombre),
    diaAutorizacion: text(s.diaAutorizacion),
    mesAutorizacion: text(s.mesAutorizacion),
    anioAutorizacion: text(s.anioAutorizacion),
  }
}

export function toContratoPrintData(
  seccion: AnyRecord | null | undefined,
  fallback: { paciente?: AnyRecord | null; historia?: AnyRecord | null; contrato?: AnyRecord | null } = {},
): ContratoPrintData {
  const s = seccion || {}
  const p = fallback.paciente || {}
  const h = fallback.historia || {}
  const c = fallback.contrato || {}
  const nombre = text(s.nombre, p.nombre_completo, h.nombre)

  return {
    nombre,
    edad: text(s.edad, p.edad, h.edad),
    telefono: text(s.telefono, h.celular, p.telefono, h.telefono),
    whatsapp: text(s.whatsapp),
    correo: text(s.correo, p.email, h.email),
    calle: text(s.calle, p.direccion, h.direccion),
    numExterior: text(s.numExterior),
    numInterior: text(s.numInterior),
    colonia: text(s.colonia, h.colonia),
    ciudad: text(s.ciudad, h.ciudad),
    estado: text(s.estado),
    diagnosticoClinico: text(s.diagnosticoClinico, c.diagnostico),
    planTratamiento: text(s.planTratamiento, c.tratamiento),
    planTratamiento2: text(s.planTratamiento2),
    costoTotal: text(s.costoTotal, c.costo_total),
    pagoSemanal: text(s.pagoSemanal, c.pago_semanal),
    numSemanas: text(s.numSemanas, c.numero_semanas),
    duracionEstimada: text(s.duracionEstimada),
    formaPago: text(s.formaPago),
    bancoNomina: text(s.bancoNomina),
    numeroCuenta: text(s.numeroCuenta),
    numeroCuentaClabe: text(s.numeroCuentaClabe),
    pacienteNombre: text(s.firmaPaciente, nombre),
    dia: text(s.dia),
    mes: text(s.mes),
    anio: text(s.anio),
    medicoLlena: text(s.medicoLlena),
  }
}

// Arma todos los documentos imprimibles de un expediente del CRM.
export function buildPatientPrintDocuments(input: {
  paciente?: AnyRecord | null
  historia?: AnyRecord | null
  contrato?: AnyRecord | null
}) {
  const datos: AnyRecord = input.historia?.datos_completos || {}
  const historiaCapturada: AnyRecord = datos.historiaClinica || input.historia || {}
  const fallback = { paciente: input.paciente, historia: historiaCapturada, contrato: input.contrato }

  const autorizacionSeccion = datos.autorizacionConsentimiento || datos.contrato
  const contratoSeccion = datos.contratoBancario
  const particular = esParticular(historiaCapturada.tipoPaciente || input.historia?.tipo_paciente)
  const consentimientoId = consentimientoOAutorizacion(particular)

  return {
    documentos: [
      { id: "historia", historia: toHistoriaPrintData(datos, historiaCapturada) },
      { id: consentimientoId, autorizacion: toAutorizacionPrintData(autorizacionSeccion, fallback) },
      { id: "contrato", contrato: toContratoPrintData(contratoSeccion, fallback) },
    ] as PrintDocument[],
    capturados: {
      historia: Boolean(datos.historiaClinica || input.historia),
      [consentimientoId]: Boolean(autorizacionSeccion || input.contrato || datos.consentimiento),
      contrato: Boolean(contratoSeccion),
    } as Partial<Record<PrintDocumentId, boolean>>,
  }
}

const leerLocal = (key: string): AnyRecord => {
  try {
    return JSON.parse(localStorage.getItem(key) || "{}") || {}
  } catch {
    return {}
  }
}

// Documentos del registro en curso en este navegador (historia clínica, autorización
// con consentimiento y, si se llenó, el contrato). `autorizacion` sobrescribe campos capturados.
export function buildRegistroPrintDocuments(autorizacion: AnyRecord = {}): PrintDocument[] {
  const historia = leerLocal("historiaClinicaData")
  const particular = esParticular(localStorage.getItem("tipoPaciente") || historia.tipoPaciente)
  const docs: PrintDocument[] = [
    { id: "historia", historia: toHistoriaPrintData({}, historia) },
    {
      id: consentimientoOAutorizacion(particular),
      autorizacion: toAutorizacionPrintData({ ...leerLocal("autorizacionConsentimientoData"), ...autorizacion }, { historia }),
    },
  ]
  if (!particular && localStorage.getItem("contratoBancarioData")) {
    docs.push({ id: "contrato", contrato: toContratoPrintData(leerLocal("contratoBancarioData"), { historia }) })
  }
  return docs
}
