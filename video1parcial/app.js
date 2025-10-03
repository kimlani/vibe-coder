// ============================================
// CONSTANTES Y VARIABLES GLOBALES
// ============================================

const STORAGE_KEY = "veterinary_patients"
let editingPatientId = null
const Swal = window.Swal // Declare the Swal variable

// ============================================
// FUNCIONES PURAS - UTILIDADES
// ============================================

/**
 * Genera un ID único basado en timestamp
 * @returns {string} ID único
 */
const generateId = () => `patient_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

/**
 * Formatea una fecha en formato legible (DD/MM/YYYY)
 * @param {string} dateString - Fecha en formato YYYY-MM-DD
 * @returns {string} Fecha formateada
 */
const formatDate = (dateString) => {
  const date = new Date(dateString + "T00:00:00")
  const day = String(date.getDate()).padStart(2, "0")
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const year = date.getFullYear()
  return `${day}/${month}/${year}`
}

/**
 * Normaliza texto para búsqueda (sin acentos, minúsculas)
 * @param {string} text - Texto a normalizar
 * @returns {string} Texto normalizado
 */
const normalizeText = (text) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")

// ============================================
// FUNCIONES PURAS - GESTIÓN DE DATOS
// ============================================

/**
 * Obtiene todos los pacientes del localStorage
 * @returns {Array} Array de pacientes
 */
const getPatients = () => {
  const data = localStorage.getItem(STORAGE_KEY)
  return data ? JSON.parse(data) : []
}

/**
 * Guarda pacientes en localStorage (función pura que retorna el resultado)
 * @param {Array} patients - Array de pacientes
 * @returns {Array} Array de pacientes guardados
 */
const savePatients = (patients) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(patients))
  return patients
}

/**
 * Crea un nuevo objeto paciente
 * @param {Object} data - Datos del paciente
 * @returns {Object} Objeto paciente
 */
const createPatient = (data) => ({
  id: generateId(),
  petName: data.petName,
  ownerName: data.ownerName,
  ownerEmail: data.ownerEmail,
  admissionDate: data.admissionDate,
  symptoms: data.symptoms,
  createdAt: new Date().toISOString(),
})

/**
 * Agrega un nuevo paciente al array
 * @param {Array} patients - Array actual de pacientes
 * @param {Object} newPatient - Nuevo paciente a agregar
 * @returns {Array} Nuevo array con el paciente agregado
 */
const addPatient = (patients, newPatient) => [...patients, newPatient]

/**
 * Actualiza un paciente existente
 * @param {Array} patients - Array de pacientes
 * @param {string} id - ID del paciente a actualizar
 * @param {Object} updatedData - Datos actualizados
 * @returns {Array} Nuevo array con el paciente actualizado
 */
const updatePatient = (patients, id, updatedData) =>
  patients.map((patient) => (patient.id === id ? { ...patient, ...updatedData } : patient))

/**
 * Elimina un paciente del array
 * @param {Array} patients - Array de pacientes
 * @param {string} id - ID del paciente a eliminar
 * @returns {Array} Nuevo array sin el paciente eliminado
 */
const deletePatient = (patients, id) => patients.filter((patient) => patient.id !== id)

/**
 * Filtra pacientes por nombre de mascota
 * @param {Array} patients - Array de pacientes
 * @param {string} searchTerm - Término de búsqueda
 * @returns {Array} Array de pacientes filtrados
 */
const filterPatients = (patients, searchTerm) => {
  if (!searchTerm.trim()) return patients

  const normalizedSearch = normalizeText(searchTerm)
  return patients.filter((patient) => normalizeText(patient.petName).includes(normalizedSearch))
}

// ============================================
// FUNCIONES DE RENDERIZADO
// ============================================

/**
 * Genera el HTML para una tarjeta de paciente
 * @param {Object} patient - Objeto paciente
 * @returns {string} HTML de la tarjeta
 */
const createPatientCardHTML = (patient) => `
    <div class="patient-card" data-id="${patient.id}">
        <h5>
            <i class="bi bi-heart-fill text-danger"></i>
            ${patient.petName}
        </h5>
        <div class="patient-info">
            <p>
                <i class="bi bi-person text-primary"></i>
                <strong>Propietario:</strong> <span>${patient.ownerName}</span>
            </p>
            <p>
                <i class="bi bi-envelope text-info"></i>
                <strong>Email:</strong> <span>${patient.ownerEmail}</span>
            </p>
            <p>
                <i class="bi bi-calendar-check text-success"></i>
                <strong>Fecha de Alta:</strong> <span>${formatDate(patient.admissionDate)}</span>
            </p>
            <p>
                <i class="bi bi-clipboard2-pulse text-warning"></i>
                <strong>Síntomas:</strong> <span>${patient.symptoms}</span>
            </p>
        </div>
        <div class="action-buttons">
            <button class="btn btn-warning" onclick="handleEdit('${patient.id}')">
                <i class="bi bi-pencil-fill"></i> Editar
            </button>
            <button class="btn btn-danger" onclick="handleDelete('${patient.id}')">
                <i class="bi bi-trash-fill"></i> Eliminar
            </button>
        </div>
    </div>
`

/**
 * Renderiza la lista de pacientes en el DOM
 * @param {Array} patients - Array de pacientes a renderizar
 */
const renderPatients = (patients) => {
  const container = document.getElementById("patients-list")
  const countBadge = document.getElementById("patient-count")

  // Actualizar contador
  countBadge.textContent = patients.length

  // Renderizar lista
  if (patients.length === 0) {
    container.innerHTML = `
            <div class="empty-state">
                <i class="bi bi-inbox"></i>
                <p>No hay pacientes registrados</p>
                <small>Agrega tu primer paciente usando el formulario</small>
            </div>
        `
  } else {
    container.innerHTML = patients.map(createPatientCardHTML).join("")
  }
}

/**
 * Actualiza la vista con los pacientes actuales
 */
const updateView = () => {
  const patients = getPatients()
  const searchTerm = document.getElementById("search-input").value
  const filteredPatients = filterPatients(patients, searchTerm)
  renderPatients(filteredPatients)
}

// ============================================
// FUNCIONES DE FORMULARIO
// ============================================

/**
 * Obtiene los datos del formulario
 * @returns {Object} Datos del formulario
 */
const getFormData = () => ({
  petName: document.getElementById("pet-name").value.trim(),
  ownerName: document.getElementById("owner-name").value.trim(),
  ownerEmail: document.getElementById("owner-email").value.trim(),
  admissionDate: document.getElementById("admission-date").value,
  symptoms: document.getElementById("symptoms").value.trim(),
})

/**
 * Limpia el formulario
 */
const clearForm = () => {
  document.getElementById("patient-form").reset()
  editingPatientId = null
  document.getElementById("form-title").textContent = "Agregar Nuevo Paciente"
  document.getElementById("submit-btn").innerHTML = '<i class="bi bi-plus-lg"></i> Agregar Paciente'
  document.getElementById("cancel-btn").classList.add("d-none")
}

/**
 * Carga datos de un paciente en el formulario para edición
 * @param {Object} patient - Paciente a editar
 */
const loadPatientToForm = (patient) => {
  document.getElementById("pet-name").value = patient.petName
  document.getElementById("owner-name").value = patient.ownerName
  document.getElementById("owner-email").value = patient.ownerEmail
  document.getElementById("admission-date").value = patient.admissionDate
  document.getElementById("symptoms").value = patient.symptoms

  editingPatientId = patient.id
  document.getElementById("form-title").textContent = "Editar Paciente"
  document.getElementById("submit-btn").innerHTML = '<i class="bi bi-check-lg"></i> Actualizar Paciente'
  document.getElementById("cancel-btn").classList.remove("d-none")

  // Scroll al formulario
  document.getElementById("patient-form").scrollIntoView({ behavior: "smooth" })
}

// ============================================
// MANEJADORES DE EVENTOS
// ============================================

/**
 * Maneja el envío del formulario
 * @param {Event} e - Evento del formulario
 */
const handleSubmit = (e) => {
  e.preventDefault()

  const formData = getFormData()
  const patients = getPatients()

  if (editingPatientId) {
    // Actualizar paciente existente
    const updatedPatients = updatePatient(patients, editingPatientId, formData)
    savePatients(updatedPatients)

    Swal.fire({
      icon: "success",
      title: "¡Actualizado!",
      text: "El paciente ha sido actualizado correctamente",
      timer: 2000,
      showConfirmButton: false,
    })
  } else {
    // Agregar nuevo paciente
    const newPatient = createPatient(formData)
    const updatedPatients = addPatient(patients, newPatient)
    savePatients(updatedPatients)

    Swal.fire({
      icon: "success",
      title: "¡Agregado!",
      text: "El paciente ha sido agregado correctamente",
      timer: 2000,
      showConfirmButton: false,
    })
  }

  clearForm()
  updateView()
}

/**
 * Maneja la edición de un paciente
 * @param {string} id - ID del paciente a editar
 */
const handleEdit = (id) => {
  const patients = getPatients()
  const patient = patients.find((p) => p.id === id)

  if (patient) {
    loadPatientToForm(patient)
  }
}

/**
 * Maneja la eliminación de un paciente
 * @param {string} id - ID del paciente a eliminar
 */
const handleDelete = (id) => {
  Swal.fire({
    title: "¿Estás seguro?",
    text: "Esta acción no se puede deshacer",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#dc3545",
    cancelButtonColor: "#6c757d",
    confirmButtonText: "Sí, eliminar",
    cancelButtonText: "Cancelar",
  }).then((result) => {
    if (result.isConfirmed) {
      const patients = getPatients()
      const updatedPatients = deletePatient(patients, id)
      savePatients(updatedPatients)

      Swal.fire({
        icon: "success",
        title: "¡Eliminado!",
        text: "El paciente ha sido eliminado correctamente",
        timer: 2000,
        showConfirmButton: false,
      })

      updateView()
    }
  })
}

/**
 * Maneja la cancelación de edición
 */
const handleCancel = () => {
  clearForm()
}

/**
 * Maneja la búsqueda en tiempo real
 * @param {Event} e - Evento del input
 */
const handleSearch = (e) => {
  updateView()
}

/**
 * Maneja la exportación a PDF
 */
const handleExportPDF = () => {
  const patients = getPatients()

  if (patients.length === 0) {
    Swal.fire({
      icon: "warning",
      title: "Sin pacientes",
      text: "No hay pacientes para exportar",
      confirmButtonText: "Entendido",
    })
    return
  }

  const { jsPDF } = window.jspdf
  const doc = new jsPDF()

  // Título
  doc.setFontSize(18)
  doc.setTextColor(13, 110, 253)
  doc.text("Lista de Pacientes Veterinarios", 105, 20, { align: "center" })

  // Fecha de generación
  doc.setFontSize(10)
  doc.setTextColor(100)
  doc.text(`Generado: ${new Date().toLocaleDateString("es-ES")}`, 105, 28, { align: "center" })

  let yPosition = 40

  patients.forEach((patient, index) => {
    // Verificar si necesitamos una nueva página
    if (yPosition > 250) {
      doc.addPage()
      yPosition = 20
    }

    // Número de paciente
    doc.setFontSize(14)
    doc.setTextColor(0)
    doc.text(`Paciente #${index + 1}`, 20, yPosition)
    yPosition += 8

    // Información del paciente
    doc.setFontSize(11)
    doc.setTextColor(50)

    doc.text(`Mascota: ${patient.petName}`, 25, yPosition)
    yPosition += 6

    doc.text(`Propietario: ${patient.ownerName}`, 25, yPosition)
    yPosition += 6

    doc.text(`Email: ${patient.ownerEmail}`, 25, yPosition)
    yPosition += 6

    doc.text(`Fecha de Alta: ${formatDate(patient.admissionDate)}`, 25, yPosition)
    yPosition += 6

    doc.text(`Síntomas:`, 25, yPosition)
    yPosition += 6

    // Dividir síntomas en líneas si es muy largo
    const symptomsLines = doc.splitTextToSize(patient.symptoms, 160)
    doc.text(symptomsLines, 25, yPosition)
    yPosition += symptomsLines.length * 6 + 10

    // Línea separadora
    doc.setDrawColor(200)
    doc.line(20, yPosition, 190, yPosition)
    yPosition += 10
  })

  // Guardar PDF
  doc.save(`pacientes_veterinarios_${Date.now()}.pdf`)

  Swal.fire({
    icon: "success",
    title: "¡PDF Generado!",
    text: "El archivo PDF se ha descargado correctamente",
    timer: 2000,
    showConfirmButton: false,
  })
}

// ============================================
// INICIALIZACIÓN
// ============================================

/**
 * Inicializa la aplicación
 */
const init = () => {
  // Cargar pacientes iniciales
  updateView()

  // Event Listeners
  document.getElementById("patient-form").addEventListener("submit", handleSubmit)
  document.getElementById("cancel-btn").addEventListener("click", handleCancel)
  document.getElementById("search-input").addEventListener("input", handleSearch)
  document.getElementById("export-pdf-btn").addEventListener("click", handleExportPDF)

  // Establecer fecha actual como predeterminada
  const today = new Date().toISOString().split("T")[0]
  document.getElementById("admission-date").value = today
}

// Iniciar aplicación cuando el DOM esté listo
document.addEventListener("DOMContentLoaded", init)

// Exponer funciones globales necesarias para onclick
window.handleEdit = handleEdit
window.handleDelete = handleDelete


