const { ipcRenderer } = require("electron")
const fs = require("fs")
const path = require("path")

// Elementos del DOM
const presenceForm = document.getElementById("presenceForm")
const startBtn = document.getElementById("startBtn")
const stopBtn = document.getElementById("stopBtn")
const saveBtn = document.getElementById("saveBtn")
const loadBtn = document.getElementById("loadBtn")
const savedProfiles = document.getElementById("savedProfiles")
const statusDiv = document.getElementById("status")
const profileDropdownBtn = document.getElementById("profileDropdownBtn")
const profileDropdownContent = document.getElementById("profileDropdownContent")
const currentProfileName = document.getElementById("currentProfileName")
const profileSearch = document.getElementById("profileSearch")
const newProfileBtn = document.getElementById("newProfileBtn")
const deleteBtn = document.getElementById("deleteBtn")
const statusIndicator = document.getElementById("statusIndicator")
const statusText = document.getElementById("statusText")

// Crear carpeta de perfiles si no existe
const profilesDir = path.join(__dirname, "profiles")
if (!fs.existsSync(profilesDir)) {
  fs.mkdirSync(profilesDir)
}

let currentProfile = null
let isPresenceActive = false

let presenceInterval = null

profileDropdownBtn.addEventListener("click", (e) => {
  e.stopPropagation()
  profileDropdownContent.classList.toggle("show")
  profileDropdownBtn.classList.toggle("active")
})

// Close dropdown when clicking outside
document.addEventListener("click", (e) => {
  if (!profileDropdownBtn.contains(e.target) && !profileDropdownContent.contains(e.target)) {
    profileDropdownContent.classList.remove("show")
    profileDropdownBtn.classList.remove("active")
  }
})

profileSearch.addEventListener("input", (e) => {
  const searchTerm = e.target.value.toLowerCase()
  const profileItems = savedProfiles.querySelectorAll("li")

  profileItems.forEach((item) => {
    const profileName = item.textContent.toLowerCase()
    if (profileName.includes(searchTerm)) {
      item.style.display = "flex"
    } else {
      item.style.display = "none"
    }
  })
})

function loadProfilesList() {
  savedProfiles.innerHTML = ""
  const files = fs.readdirSync(profilesDir)

  if (files.length === 0) {
    const emptyState = document.createElement("li")
    emptyState.innerHTML = '<i class="fas fa-inbox" style="opacity: 0.5;"></i> No hay perfiles guardados'
    emptyState.style.opacity = "0.6"
    emptyState.style.cursor = "default"
    savedProfiles.appendChild(emptyState)
    return
  }

  files.forEach((file) => {
    if (file.endsWith(".json")) {
      const profileName = file.replace(".json", "")
      const li = document.createElement("li")
      li.innerHTML = `<i class="fas fa-user"></i> ${profileName}`

      if (currentProfile === profileName) {
        li.classList.add("active")
      }

      li.addEventListener("click", () => {
        loadProfile(profileName)
        profileDropdownContent.classList.remove("show")
        profileDropdownBtn.classList.remove("active")
      })
      savedProfiles.appendChild(li)
    }
  })
}

function loadProfile(profileName) {
  try {
    const profilePath = path.join(profilesDir, `${profileName}.json`)
    const data = fs.readFileSync(profilePath, "utf8")
    const config = JSON.parse(data)

    // Fill form with profile data
    document.getElementById("clientId").value = config.clientId || ""
    document.getElementById("state").value = config.state || ""
    document.getElementById("details").value = config.details || ""
    document.getElementById("profileName").value = profileName

    // Update UI state
    currentProfile = profileName
    currentProfileName.textContent = profileName
    updateStatus(`Perfil "${profileName}" cargado correctamente`, "success")
    loadProfilesList() // Refresh to show active state
  } catch (error) {
    updateStatus(`Error al cargar el perfil: ${error.message}`, "error")
  }
}

newProfileBtn.addEventListener("click", () => {
  // Clear form
  document.getElementById("presenceForm").reset()
  currentProfile = null
  currentProfileName.textContent = "Nuevo Perfil"
  profileDropdownContent.classList.remove("show")
  profileDropdownBtn.classList.remove("active")
  updateStatus("Formulario limpio para crear un nuevo perfil", "info")
  loadProfilesList()
})

deleteBtn.addEventListener("click", () => {
  const profileName = document.getElementById("profileName").value.trim()

  if (!profileName) {
    updateStatus("Selecciona un perfil para eliminar", "error")
    return
  }

  if (confirm(`¿Estás seguro de que quieres eliminar el perfil "${profileName}"?`)) {
    try {
      const profilePath = path.join(profilesDir, `${profileName}.json`)
      if (fs.existsSync(profilePath)) {
        fs.unlinkSync(profilePath)

        // Clear form if deleted profile was active
        if (currentProfile === profileName) {
          document.getElementById("presenceForm").reset()
          currentProfile = null
          currentProfileName.textContent = "Seleccionar Perfil"
        }

        updateStatus(`Perfil "${profileName}" eliminado correctamente`, "success")
        loadProfilesList()
      } else {
        updateStatus("El perfil no existe", "error")
      }
    } catch (error) {
      updateStatus(`Error al eliminar el perfil: ${error.message}`, "error")
    }
  }
})

function updateStatus(message, type) {
  const statusDiv = document.getElementById("status")
  const statusDot = document.querySelector(".status-dot")

  statusDiv.textContent = message
  statusDiv.className = `status-message ${type} show`

  // Update status indicator
  if (type === "success" && message.includes("iniciada")) {
    isPresenceActive = true
    statusDot.classList.add("connected")
    statusText.textContent = "Conectado"
  } else if (type === "info" && message.includes("detenida")) {
    isPresenceActive = false
    statusDot.classList.remove("connected")
    statusText.textContent = "Desconectado"
  }

  // Auto-hide status message after 5 seconds
  setTimeout(() => {
    statusDiv.classList.remove("show")
  }, 5000)
}

saveBtn.addEventListener("click", () => {
  const profileName = document.getElementById("profileName").value.trim()
  if (!profileName) {
    updateStatus("Debes ingresar un nombre para el perfil", "error")
    return
  }
  const config = {
    profileName: profileName,
    clientId: document.getElementById("clientId").value.trim(),
    state: document.getElementById("state").value.trim(),
    details: document.getElementById("details").value.trim(),
    createdAt: new Date().toISOString(),
    lastModified: new Date().toISOString(),
  }
  ipcRenderer.send("save-profile", config)
})

// Escuchar respuesta del backend al guardar perfil
ipcRenderer.on("profile-saved", (event, result) => {
  if (result.success) {
    currentProfile = result.profileName
    currentProfileName.textContent = result.profileName
    updateStatus(`Perfil "${result.profileName}" guardado correctamente`, "success")
    loadProfilesList()
  } else {
    updateStatus(`Error al guardar el perfil: ${result.error}`, "error")
  }
})


// Iniciar la Rich Presence
startBtn.addEventListener("click", () => {
  const clientId = document.getElementById("clientId").value.trim()
  const details = document.getElementById("details").value.trim()
  let state = document.getElementById("state").value.trim()

  if (!clientId) {
    updateStatus("El Client ID es requerido", "error")
    return
  }

  const presenceData = {
    clientId: clientId,
    state: state,
    details: details
  }

  // Enviar presencia y arrancar intervalo de actualización
  ipcRenderer.send("update-presence", presenceData)
  updateStatus("Rich Presence iniciada", "success")
  isPresenceActive = true
  if (presenceInterval) clearInterval(presenceInterval)
  presenceInterval = setInterval(() => {
    // Actualizar presencia periódicamente para evitar que se cierre
    const clientId = document.getElementById("clientId").value.trim()
    const details = document.getElementById("details").value.trim()
    let state = document.getElementById("state").value.trim()
    if (!clientId || !details || !state) return
    ipcRenderer.send("update-presence", { clientId, state, details })
  }, 15000)
})

// Detener la Rich Presence
stopBtn.addEventListener("click", () => {
  ipcRenderer.send("stop-presence")
  updateStatus("Rich Presence detenida", "info")
  isPresenceActive = false
  if (presenceInterval) {
    clearInterval(presenceInterval)
    presenceInterval = null
  }
})

// Cargar un perfil existente
loadBtn && loadBtn.addEventListener("click", () => {
  const profileName = document.getElementById("profileName").value.trim()

  if (profileName) {
    loadProfile(profileName)
  } else {
    updateStatus("Ingresa el nombre de un perfil para cargar", "error")
  }
})

document.addEventListener("DOMContentLoaded", () => {
  loadProfilesList()

  // Initialize status
  updateStatus("Aplicación iniciada correctamente", "info")

  // Set initial status indicator
  const statusDot = document.querySelector(".status-dot")
  statusDot.classList.remove("connected")
  statusText.textContent = "Desconectado"
})

// Escuchar eventos desde el proceso principal
ipcRenderer.on("presence-error", (event, error) => {
  updateStatus(`Error: ${error}`, "error")
})

ipcRenderer.on("presence-stopped", () => {
  updateStatus("Rich Presence detenida correctamente", "info")
})
