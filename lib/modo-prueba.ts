// Modo prueba: carga un paciente ficticio en este navegador para recorrer el flujo
// y probar la impresión sin guardar nada en el CRM.

export const DEMO_HISTORIA_ID = "modo-prueba"
const FLAG = "modoPrueba"
// Borrador de la historia clínica en modo prueba (separado del borrador real)
export const DRAFT_PRUEBA = "historiaClinicaDraftPrueba"
// NIP de pruebas: al final de la historia clínica cambia el registro a modo prueba
// (no se guarda en el CRM). No pertenece a ningún médico real.
export const NIP_PRUEBA = "0028"

const KEYS = [
  FLAG,
  DRAFT_PRUEBA,
  "historiaClinicaData",
  "historiaClinicaId",
  "historiaClinicaWorkflowToken",
  "tipoPaciente",
  "planTratamiento",
  "notasMedico",
  "odontogramaFinalData",
  "notasOdontogramaFinal",
  "odontogramaTratamiento",
  "odontogramaDiagnostico",
  "autorizacionConsentimientoData",
  "contratoBancarioData",
]

export function isModoPrueba(historiaClinicaId?: string | null) {
  if (historiaClinicaId) return historiaClinicaId === DEMO_HISTORIA_ID
  if (typeof window === "undefined") return false
  return localStorage.getItem(FLAG) === "1" || localStorage.getItem("historiaClinicaId") === DEMO_HISTORIA_ID
}

// Arranca el modo prueba desde el inicio del sistema: la historia clínica se llena
// a mano (o con datos de ejemplo) y nada se guarda en el CRM.
export function empezarModoPrueba() {
  salirModoPrueba()
  localStorage.setItem(FLAG, "1")
}

// Activa el modo prueba a mitad de una historia clínica (con el NIP de pruebas).
export function activarModoPrueba() {
  localStorage.setItem(FLAG, "1")
}

const hoy = () => {
  const d = new Date()
  return {
    dia: String(d.getDate()),
    mes: ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"][d.getMonth()],
    anio: String(d.getFullYear()),
    corta: `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`,
  }
}

export const DEMO_PLAN = {
  items: [
    { descripcion: "EXTRACCIONES", cantidad: 0, costoUnitario: "", total: "" },
    { descripcion: "ENDODONCIA", cantidad: 1, costoUnitario: "3500", total: "" },
    { descripcion: "RESINAS", cantidad: 3, costoUnitario: "800", total: "" },
    { descripcion: "CORONA", cantidad: 1, costoUnitario: "4500", total: "" },
    { descripcion: "CIRUGÍA", cantidad: 1, costoUnitario: "2500", total: "" },
    { descripcion: "LIMPIEZA DENTAL", cantidad: 1, costoUnitario: "700", total: "" },
    { descripcion: "PERIODONTAL", cantidad: 0, costoUnitario: "", total: "" },
  ],
  tipoPlan: "interna",
  folio: "PT-PRUEBA",
  semanas: 18,
  subsidio: 50,
  notas: "Paciente de prueba — datos ficticios.",
}

const ODONTOGRAMA_INICIAL = {
  dientes: {
    16: { numero: 16, tratamientos: ["RS"] },
    26: { numero: 26, tratamientos: ["RS"] },
    46: { numero: 46, tratamientos: ["RS"] },
    36: { numero: 36, tratamientos: ["END", "CORONA"] },
    38: { numero: 38, tratamientos: ["EXT"] },
    11: { numero: 11, tratamientos: ["LIMPIEZA"] },
  },
}

const ODONTOGRAMA_FINAL = {
  dientes: {
    36: { numero: 36, tratamientos: ["END", "CORONA"] },
    38: { numero: 38, tratamientos: ["QX"] },
  },
}

const NOMBRE = "PACIENTE DE PRUEBA LÓPEZ"
const TRATAMIENTO = "RS: 16, 26, 46 | END: 36 | CORONA: 36 | QX: 38 | LIMPIEZA DENTAL COMPLETA"
const DIAGNOSTICO = "Caries profunda en 36, tercer molar 38 incluido, gingivitis generalizada leve"

// Respuestas de ejemplo de la historia clínica (para "Llenar con datos de ejemplo").
export function datosEjemploHistoria() {
  const f = hoy()
  const nombre = NOMBRE
  const diagnostico = DIAGNOSTICO
  return {
    folio: "D23-PRUEBA",
    fecha: f.corta,
    fechaLlenado: f.corta,
    razonSocialConsultorio: "Erick Alejandro Mancilla Elijo",
    consultorioAtencion: "Punto Escobedo",
    odontologoTratante: "Dra. Humbelina Huerta Barajas",
    cedulaProfesional: "5609960",
    nombre,
    ocupacion: "Operador de producción",
    edad: "34",
    sexo: "femenino",
    celular: "477 000 0000",
    whatsapp: "477 000 0000",
    email: "prueba@ejemplo.com",
    empresa: "EMPRESA DE PRUEBA S.A. DE C.V.",
    antiguedad: "5 años",
    esMenor: "no",
    motivoConsulta: "Dolor en molar inferior izquierdo al masticar desde hace dos semanas",
    dolor: "si",
    dolorDetalles: "Al masticar y con frío",
    inflamacion: "no",
    sangrado: "si",
    sangradoDetalles: "Al cepillarse",
    direccion: "Calle de Prueba 123",
    colonia: "Centro",
    codigoPostal: "37000",
    viviendaPropia: "si",
    diabetesHeredofamiliar: "si",
    heredofamiliarDetalles: "Madre con diabetes tipo 2",
    saludBuena: "si",
    alergicoMedicamento: "si",
    alergicoMedicamentoCual: "Penicilina",
    tomaMedicamento: "no",
    tabaquismo: "no",
    bruxismo: "si",
    presionArterial: "120/80",
    frecuenciaCardiaca: "72",
    temperatura: "36.5",
    peso: "68 kg",
    talla: "1.62 m",
    glucosa: "98 mg/dL",
    hipertension: "no",
    diabetes: "no",
    embarazada: "no",
    ultimaVisitaDentista: "Hace 2 años",
    periodontalGingivitis: "si",
    periodontalObservaciones: "Gingivitis generalizada leve",
    estudioRadiografia: "si",
    estudioRadiografiaDetalles: "Panorámica",
    diagnosticoPrimario: diagnostico,
    tipoPaciente: "bancario",
  }
}

export const DEMO_EXTRAS = {
  odontogramaData: ODONTOGRAMA_INICIAL,
  odontogramaFinalData: ODONTOGRAMA_FINAL,
  notasMedico: "Sensibilidad en 36. Se sugiere radiografía periapical.",
  notasOdontogramaFinal: "Tercer molar 38 incluido, requiere cirugía.",
  planTratamiento: DEMO_PLAN,
}

// Carga el paciente ficticio en el navegador (reemplaza cualquier registro en curso).
export function iniciarModoPrueba() {
  const f = hoy()
  const nombre = NOMBRE
  const tratamiento = TRATAMIENTO
  const diagnostico = DIAGNOSTICO

  const historia = { ...datosEjemploHistoria(), ciudad: "León", ...DEMO_EXTRAS }

  const autorizacion = {
    nombreColaborador: nombre,
    fecha: f.corta,
    nombrePaciente: nombre,
    parentesco: "Titular",
    cel: "477 000 0000",
    telContacto: "477 111 1111",
    edad: "34",
    empresa: historia.empresa,
    antiguedad: "5 años",
    noNomina: "000123",
    depto: "Producción",
    area: "Ensamble",
    diagnostico,
    tratamiento: tratamiento,
    tratamiento2: "",
    tratamiento3: "",
    rs: "3",
    costoTotal: "13600",
    pagoSemanal: "377.78",
    noSemanas: "18",
    noIncluye: "Radiografías",
    pagoEfectivo: "0",
    montoCredito: "6800",
    personaDesignada: "",
    nombreFirma: nombre,
    medicoTratante: "DRA. HUMBELINA HUERTA",
    diaAutorizacion: f.dia,
    mesAutorizacion: f.mes,
    anioAutorizacion: f.anio,
    nombrePacienteConsentimiento: nombre,
    firmaPacienteConsentimiento: "",
    aceptaNoCancelacion: true,
    aceptaConsentimiento: true,
    aceptaAutorizacion: true,
  }

  const contrato = {
    nombre,
    edad: "34",
    telefono: "477 000 0000",
    whatsapp: "477 000 0000",
    correo: "prueba@ejemplo.com",
    calle: "Calle de Prueba",
    numExterior: "123",
    numInterior: "B",
    colonia: "Centro",
    ciudad: "León",
    estado: "Guanajuato",
    diagnosticoClinico: diagnostico,
    planTratamiento: tratamiento,
    planTratamiento2: "",
    costoTotal: "13600",
    pagoSemanal: "377.78",
    numSemanas: "18",
    duracionEstimada: "4 meses",
    formaPago: "Descuento vía nómina",
    bancoNomina: "BANCO DE PRUEBA",
    numeroCuenta: "0000000000",
    numeroCuentaClabe: "000000000000000000",
    firmaPaciente: nombre,
    lugarFecha: "",
    dia: f.dia,
    mes: f.mes,
    anio: f.anio,
    medicoLlena: "DRA. HUMBELINA HUERTA",
    aceptaAvisos: true,
    aceptaTerminos: true,
  }

  localStorage.setItem(FLAG, "1")
  localStorage.setItem("historiaClinicaData", JSON.stringify(historia))
  localStorage.setItem("historiaClinicaId", DEMO_HISTORIA_ID)
  localStorage.setItem("historiaClinicaWorkflowToken", DEMO_HISTORIA_ID)
  localStorage.setItem("tipoPaciente", "bancario")
  localStorage.setItem("planTratamiento", JSON.stringify(DEMO_PLAN))
  localStorage.setItem("notasMedico", historia.notasMedico)
  localStorage.setItem("odontogramaFinalData", JSON.stringify(ODONTOGRAMA_FINAL))
  localStorage.setItem("notasOdontogramaFinal", historia.notasOdontogramaFinal)
  localStorage.setItem("odontogramaTratamiento", tratamiento)
  localStorage.setItem("odontogramaDiagnostico", diagnostico)
  localStorage.setItem("autorizacionConsentimientoData", JSON.stringify(autorizacion))
  localStorage.setItem("contratoBancarioData", JSON.stringify(contrato))
}

// Borra el paciente ficticio (o cualquier registro en curso) de este navegador.
export function salirModoPrueba() {
  KEYS.forEach(k => localStorage.removeItem(k))
}
