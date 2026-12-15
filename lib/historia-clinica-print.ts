// Estructura del formato impreso de la Historia Clínica: qué campos van en
// cada sección y con qué etiqueta. Los campos sin respuesta se imprimen como
// línea en blanco para llenarse a mano.

type AnyRecord = Record<string, any>

export interface CampoTexto {
  key: string
  label: string
  ancho?: "completo"
}

export interface CampoSiNo {
  key: string
  label: string
  detalles?: string[]
}

export interface SeccionHistoria {
  titulo: string
  campos?: CampoTexto[]
  sino?: CampoSiNo[]
}

const sn = (key: string, label: string, ...detalles: string[]): CampoSiNo => ({ key, label, detalles })
const tx = (key: string, label: string, ancho?: "completo"): CampoTexto => ({ key, label, ancho })

export const SECCIONES_HISTORIA: SeccionHistoria[] = [
  {
    titulo: "Datos del consultorio",
    campos: [
      tx("razonSocialConsultorio", "Razón social"),
      tx("consultorioAtencion", "Consultorio de atención"),
      tx("domicilioConsultorio", "Domicilio", "completo"),
      tx("telefonoConsultorio", "Teléfono"),
      tx("mediosContactoConsultorio", "Medios de contacto"),
      tx("matriz", "Matriz"),
      tx("domicilioSucursales", "Domicilio sucursales"),
      tx("telefonoSucursales", "Teléfono sucursales"),
      tx("mediosContactoSucursales", "Medios de contacto sucursales"),
      tx("odontologoTratante", "Odontólogo tratante"),
      tx("cedulaProfesional", "Cédula profesional"),
      tx("ssGto", "S.S. GTO."),
      tx("fechaLlenado", "Fecha de llenado"),
      tx("responsableRevision", "Responsable de la revisión"),
    ],
  },
  {
    titulo: "Datos personales",
    campos: [
      tx("nombre", "Nombre", "completo"),
      tx("ocupacion", "Ocupación"),
      tx("edad", "Edad"),
      tx("sexo", "Sexo"),
      tx("celular", "Celular"),
      tx("contacto", "Teléfono de contacto"),
      tx("whatsapp", "WhatsApp"),
      tx("email", "Correo electrónico"),
      tx("empresa", "Empresa"),
      tx("antiguedad", "Antigüedad"),
      tx("recomendadoPor", "Recomendado por"),
      tx("esMenor", "¿Es menor de edad?"),
      tx("nombreMadre", "Nombre de la madre"),
      tx("nombrePadre", "Nombre del padre"),
      tx("nombreTutor", "Nombre del tutor"),
      tx("autorizaConsulta", "¿Quién autoriza la consulta?"),
    ],
  },
  {
    titulo: "Historia clínica actual",
    campos: [
      tx("motivoConsulta", "Motivo de consulta", "completo"),
      tx("sintomasPaciente", "Síntomas del paciente", "completo"),
      tx("inicioSintomas", "Inicio de síntomas"),
      tx("intensidad", "Intensidad"),
      tx("frecuencia", "Frecuencia"),
    ],
    sino: [
      sn("dolor", "Dolor", "dolorDetalles"),
      sn("inflamacion", "Inflamación", "inflamacionDetalles"),
      sn("sangrado", "Sangrado", "sangradoDetalles"),
      sn("movilidad", "Movilidad", "movilidadDetalles"),
      sn("molestias", "Molestias", "molestiasDetalles"),
    ],
  },
  {
    titulo: "Datos socioeconómicos",
    campos: [
      tx("direccion", "Dirección", "completo"),
      tx("colonia", "Colonia"),
      tx("codigoPostal", "Código postal"),
      tx("personasDependientes", "Personas dependientes"),
      tx("antiguedadTrabajo", "Antigüedad en el trabajo"),
      tx("ingresoMensual", "Ingreso mensual"),
    ],
    sino: [sn("viviendaPropia", "Vivienda propia"), sn("viviendaBanoAgua", "Vivienda con baño y agua")],
  },
  {
    titulo: "Antecedentes heredofamiliares",
    sino: [
      sn("diabetesHeredofamiliar", "Diabetes"),
      sn("hipertensionHeredofamiliar", "Hipertensión"),
      sn("cardiovascularesHeredofamiliar", "Cardiovasculares"),
      sn("coagulacionHeredofamiliar", "Problemas de coagulación"),
      sn("cancerHeredofamiliar", "Cáncer"),
      sn("hereditariasHeredofamiliar", "Enfermedades hereditarias"),
      sn("otrasHeredofamiliar", "Otras"),
    ],
    campos: [tx("heredofamiliarDetalles", "Detalles", "completo")],
  },
  {
    titulo: "Antecedentes personales patológicos",
    sino: [
      sn("saludBuena", "Considera buena su salud", "saludBuenaDetalles"),
      sn("hospitalizado", "Hospitalizaciones", "hospitalizadoDetalles"),
      sn("cirugia", "Cirugías", "cirugiaDetalles"),
      sn("transfusiones", "Transfusiones", "transfusionesDetalles"),
      sn("traumatismos", "Traumatismos", "traumatismosDetalles"),
      sn("cardiopatias", "Cardiopatías", "cardiopatiasDetalles"),
      sn("respiratorias", "Enfermedades respiratorias", "respiratoriasDetalles"),
      sn("epilepsia", "Epilepsia", "epilepsiaDetalles"),
      sn("marcapasos", "Marcapasos", "marcapasosDetalles"),
      sn("protesisValvular", "Prótesis valvular", "protesisValvularDetalles"),
      sn("bifosfonatos", "Bifosfonatos", "bifosfonatosDetalles"),
      sn("oncologico", "Tratamiento oncológico", "oncologicoDetalles"),
      sn("medicoUltimoAnio", "Visitó al médico en el último año", "medicoUltimoAnioDetalles"),
      sn("alergicoMedicamento", "Alergia a medicamentos", "alergicoMedicamentoCual"),
      sn("alergiaAnestesicos", "Alergia a anestésicos", "alergiaAnestesicosDetalles"),
      sn("alergiaLatex", "Alergia al látex", "alergiaLatexDetalles"),
      sn("alergiaMaterialDental", "Alergia a material dental", "alergiaMaterialDentalDetalles"),
      sn("alergiaOtros", "Otras alergias", "alergiaOtrosDetalles"),
      sn("tomaMedicamento", "Toma algún medicamento", "tomaMedicamentoCual", "tomaMedicamentoFrecuencia"),
    ],
  },
  {
    titulo: "Hábitos",
    sino: [
      sn("tabaquismo", "Tabaquismo", "tabaquismoFrecuencia"),
      sn("alcoholismo", "Alcoholismo", "alcoholismoFrecuencia"),
      sn("drogas", "Drogas", "drogasDetalles"),
      sn("mordidaUnias", "Se muerde las uñas"),
      sn("bruxismo", "Bruxismo"),
      sn("morderObjetos", "Muerde objetos"),
      sn("succionLabial", "Succión labial"),
      sn("succionDigital", "Succión digital"),
      sn("respiracionBucal", "Respiración bucal"),
      sn("linguaPendular", "Lengua pendular"),
      sn("succionChupete", "Uso de chupón"),
      sn("usaHiloDental", "Usa hilo dental"),
      sn("enjuagueBucal", "Usa enjuague bucal"),
      sn("hipertrofiaDental", "Hipertrofia de elementos dentales"),
      sn("ingestaAlimentosCarbohidratos", "Ingesta frecuente de carbohidratos"),
    ],
    campos: [tx("cepilladoDiario", "Cepillados al día")],
  },
  {
    titulo: "Signos vitales",
    campos: [
      tx("presionArterial", "Presión arterial"),
      tx("frecuenciaCardiaca", "Frecuencia cardiaca"),
      tx("frecuenciaRespiratoria", "Frecuencia respiratoria"),
      tx("temperatura", "Temperatura"),
      tx("peso", "Peso"),
      tx("talla", "Talla"),
      tx("imc", "IMC"),
      tx("glucosa", "Glucosa"),
      tx("oxigenacion", "Oxigenación"),
    ],
  },
  {
    titulo: "Exploración extraoral",
    campos: [
      tx("facies", "Facies"),
      tx("simetriaFacial", "Simetría facial"),
      tx("gangliosLinfaticos", "Ganglios linfáticos"),
      tx("atm", "ATM"),
      tx("movilidadMandibular", "Movilidad mandibular"),
    ],
    sino: [
      sn("ruidosArticulares", "Ruidos articulares"),
      sn("limitacionApertura", "Limitación de apertura"),
      sn("dolorPalpacion", "Dolor a la palpación"),
    ],
  },
  {
    titulo: "Exploración intraoral",
    campos: [
      tx("labios", "Labios"),
      tx("mejillas", "Mejillas"),
      tx("encia", "Encía"),
      tx("paladar", "Paladar"),
      tx("pisoBoca", "Piso de boca"),
      tx("lengua", "Lengua"),
      tx("orofaringe", "Orofaringe"),
      tx("salivacion", "Salivación"),
      tx("higieneBucalIntraoral", "Higiene bucal"),
      tx("malOclusion", "Maloclusión"),
      tx("observacionesIntraoral", "Observaciones", "completo"),
    ],
    sino: [
      sn("placaBacteriana", "Placa bacteriana"),
      sn("sangradoEncias", "Sangrado de encías"),
      sn("calculos", "Cálculos"),
      sn("halitosis", "Halitosis"),
      sn("diastemas", "Diastemas"),
      sn("lineaAlba", "Línea alba"),
      sn("mordidaAbierta", "Mordida abierta"),
      sn("mordidaCruzada", "Mordida cruzada"),
      sn("anodoncia", "Anodoncia"),
      sn("supernumerarios", "Supernumerarios"),
      sn("macroglosia", "Macroglosia"),
      sn("frenilloLingual", "Frenillo lingual"),
    ],
  },
  {
    titulo: "Enfermedades sistémicas",
    sino: [
      sn("hipertension", "Hipertensión", "hipertensionDesde"),
      sn("medicamentosPresion", "Medicamentos para la presión", "medicamentosPresionCuales"),
      sn("diabetes", "Diabetes", "diabetesDesde", "diabetesMedicamentos"),
    ],
    campos: [
      tx("nivelGlucosaFecha", "Fecha de última glucosa"),
      tx("nivelGlucosaResultado", "Resultado de glucosa"),
    ],
  },
  {
    titulo: "Enfermedades infecciosas",
    sino: [sn("vih", "VIH"), sn("herpes", "Herpes"), sn("sifilis", "Sífilis"), sn("gonorrea", "Gonorrea")],
    campos: [tx("enfermedadesInfecciosasDetalles", "Detalles", "completo")],
  },
  {
    titulo: "Alteraciones renales / hepáticas",
    sino: [
      sn("dialisis", "Diálisis"),
      sn("alteracionRenal", "Alteración renal"),
      sn("alteracionHepatica", "Alteración hepática"),
      sn("hepatitis", "Hepatitis"),
    ],
    campos: [tx("alteracionesRenalesDetalles", "Detalles", "completo")],
  },
  {
    titulo: "Problemas sanguíneos",
    sino: [
      sn("hemorragiasFrecuentes", "Hemorragias frecuentes"),
      sn("problemasCoagulacion", "Problemas de coagulación"),
      sn("sangradoNarizEncias", "Sangrado de nariz o encías"),
      sn("leucemiaHemofilia", "Leucemia / hemofilia"),
      sn("aspirinasAnticoagulantes", "Aspirinas / anticoagulantes"),
    ],
    campos: [tx("problemasSanguineosDetalles", "Detalles", "completo")],
  },
  {
    titulo: "Embarazo",
    sino: [sn("embarazada", "Embarazada", "semanasGestacion"), sn("abortosLegrados", "Abortos / legrados")],
    campos: [tx("numeroHijos", "Número de hijos")],
  },
  {
    titulo: "Historia clínica dental",
    campos: [tx("ultimaVisitaDentista", "Última visita al dentista")],
    sino: [
      sn("anestesiaBoca", "Le han anestesiado la boca"),
      sn("complicacionAnestesia", "Complicación con anestesia", "complicacionAnestesiaDetalles"),
      sn("complicacionVisitaDental", "Complicación en visita dental"),
      sn("impedimentoAnestesia", "Impedimento para anestesia"),
      sn("otraCondicionMedica", "Otra condición médica", "otraCondicionMedicaDetalles"),
    ],
  },
  {
    titulo: "Periodontal",
    sino: [
      sn("periodontalSangradoSondaje", "Sangrado al sondaje"),
      sn("periodontalBolsas", "Bolsas periodontales", "periodontalBolsasDetalles"),
      sn("periodontalRetraccionGingival", "Retracción gingival", "periodontalRetraccionGingivalDetalles"),
      sn("periodontalSupuracion", "Supuración", "periodontalSupuracionDetalles"),
      sn("periodontalMovilidad", "Movilidad dental", "periodontalMovilidadDetalles"),
      sn("periodontalFurcas", "Lesión de furcas", "periodontalFurcasDetalles"),
      sn("periodontalPerdidaInsercion", "Pérdida de inserción", "periodontalPerdidaInsercionDetalles"),
      sn("periodontalGingivitis", "Gingivitis"),
      sn("periodontalPeriodontitis", "Periodontitis"),
      sn("periodontalPlaca", "Placa"),
      sn("periodontalSarro", "Sarro"),
    ],
    campos: [tx("periodontalObservaciones", "Observaciones", "completo")],
  },
  {
    titulo: "Estudios auxiliares y diagnóstico",
    sino: [
      sn("estudioRadiografia", "Radiografía", "estudioRadiografiaDetalles"),
      sn("estudioModeloEstudio", "Modelo de estudio", "estudioModeloEstudioDetalles"),
      sn("estudioFotografia", "Fotografía", "estudioFotografiaDetalles"),
      sn("estudioLaboratorio", "Laboratorio", "estudioLaboratorioDetalles"),
      sn("estudioOtro", "Otro estudio", "estudioOtroDetalles"),
    ],
    campos: [tx("diagnosticoPrimario", "Diagnóstico primario", "completo"), tx("tipoPaciente", "Tipo de paciente")],
  },
]

// Claves que no son datos clínicos (imágenes, metadatos internos o datos que
// se imprimen en otra parte del formato).
const EXCLUIDAS = new Set([
  "folio",
  "fecha",
  "version",
  "workflow_token",
  "odontogramaData",
  "odontogramaFinalData",
  "notasMedico",
  "notasOdontogramaFinal",
  "planTratamiento",
  "firmaResponsable",
  "firmaPaciente",
  "ineResponsable",
  "fotoPaciente",
])

const conocidas = new Set(
  SECCIONES_HISTORIA.flatMap(s => [
    ...(s.campos || []).map(c => c.key),
    ...(s.sino || []).flatMap(c => [c.key, ...(c.detalles || [])]),
  ]),
)

export function formatearValor(value: unknown): string {
  if (value === null || value === undefined) return ""
  if (typeof value === "boolean") return value ? "Sí" : "No"
  if (typeof value === "object") return ""
  const str = String(value).trim()
  const mapa: Record<string, string> = {
    si: "Sí",
    no: "No",
    no_recuerdo: "No recuerda",
    nunca_tomada: "Nunca se ha medido",
    masculino: "Masculino",
    femenino: "Femenino",
    interna: "Interna",
    externa: "Externa",
    nomina: "Nómina",
    bancario: "Bancario",
    particular: "Particular",
    charly: "Charly",
  }
  return mapa[str] ?? str
}

const etiqueta = (key: string) =>
  key
    .replace(/([a-záéíóúñ])([A-ZÁÉÍÓÚÑ])/g, "$1 $2")
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/^./, c => c.toUpperCase())

// Datos capturados que no están en el formato (p. ej. de versiones anteriores del cuestionario).
export function camposAdicionales(historia: AnyRecord): CampoTexto[] {
  return Object.entries(historia)
    .filter(([key, value]) => {
      // Las columnas de la base de datos (id, created_at, progreso_paso…) van en snake_case;
      // las respuestas del cuestionario, en camelCase.
      if (conocidas.has(key) || EXCLUIDAS.has(key) || key === "id" || key.includes("_")) return false
      if (typeof value === "object" || value === null || value === undefined) return false
      const str = String(value).trim()
      return str !== "" && !str.startsWith("data:") && !str.startsWith("http")
    })
    .map(([key]) => ({ key, label: etiqueta(key) }))
}

export interface DienteImpreso {
  numero: number
  tratamientos: string[]
}

export interface OdontogramaImpreso {
  dientes: Record<number, DienteImpreso>
}

export interface PlanImpreso {
  items: { descripcion: string; cantidad: number; costoUnitario: string; total: string }[]
  tipoPlan: string
  folio: string
  semanas: number
  subsidio: number
  notas: string
}

export interface HistoriaPrintData {
  folio: string
  fecha: string
  historia: AnyRecord
  odontogramaInicial: OdontogramaImpreso
  odontogramaFinal: OdontogramaImpreso
  notasMedico: string
  notasOdontogramaFinal: string
  plan: PlanImpreso | null
}

export function toHistoriaPrintData(datosCompletos: AnyRecord | null | undefined, fallback: AnyRecord = {}): HistoriaPrintData {
  const d = datosCompletos || {}
  const historia: AnyRecord = { ...fallback, ...(d.historiaClinica || {}) }
  const odontogramas = d.odontogramas || {}
  const plan = d.planTratamiento || historia.planTratamiento
  return {
    folio: formatearValor(historia.folio),
    fecha: formatearValor(historia.fecha || historia.fechaLlenado),
    historia,
    odontogramaInicial: odontogramas.inicial || historia.odontogramaData || { dientes: {} },
    odontogramaFinal: odontogramas.final || historia.odontogramaFinalData || { dientes: {} },
    notasMedico: formatearValor(d.notasMedico ?? historia.notasMedico),
    notasOdontogramaFinal: formatearValor(d.notasOdontogramaFinal ?? historia.notasOdontogramaFinal),
    plan: plan && Array.isArray(plan.items) ? plan : null,
  }
}

const numero = (value: unknown) => {
  const n = Number(String(value ?? "").replace(/[$,\s]/g, ""))
  return Number.isFinite(n) ? n : 0
}

export const totalPartida = (item: PlanImpreso["items"][number]) => numero(item.cantidad) * numero(item.costoUnitario)

// Mismos cálculos que la pantalla de plan de tratamiento.
export function totalesPlan(plan: PlanImpreso) {
  const total = plan.items.reduce((acc, item) => acc + totalPartida(item), 0)
  const subsidio = plan.tipoPlan === "interna" ? total * (plan.subsidio / 100) : 0
  const aPagar = total - subsidio
  const porSemana = plan.semanas > 0 ? aPagar / plan.semanas : 0
  return { total, subsidio, aPagar, porSemana }
}
