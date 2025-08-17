# 📝 Discord Rich Presence Launcher

![Electron](https://img.shields.io/badge/Electron-2B2E3A?style=for-the-badge&logo=electron&logoColor=9FEAF9)
![Discord RPC](https://img.shields.io/badge/Discord_RPC-5865F2?style=for-the-badge&logo=discord&logoColor=white)

Aplicación de escritorio para **personalizar y gestionar tu Discord Rich Presence** fácilmente.

---

## 🚀 Características principales
✔️ Configura múltiples perfiles de presencia  
✔️ Interfaz intuitiva  
✔️ Soporte para imágenes personalizadas  
✔️ Guardado automático de configuraciones  

---

## 📦 Requisitos
- Node.js 18+  
- npm 9+  
- Cliente de **Discord** abierto  

---

## 🛠 Instalación

Clona el repositorio:
```bash
git clone https://github.com/tu-usuario/discord-rich-presence-launcher.git
cd discord-rich-presence-launcher
```

Instala las dependencias:
```bash
npm install
```

Inicia la aplicación:
```bash
npm start
```

---

## 🖥 Uso básico

**Iniciar la aplicación:**
- Ejecuta `npm start`
- La ventana principal se abrirá automáticamente  

**Crear un nuevo perfil:**
1. Completa los campos:
   - Nombre del perfil  
   - Client ID (de tu aplicación Discord)  
   - Estado (`state`)  
   - Detalles (`details`)  
2. Haz clic en **Guardar Perfil**

**Activar presencia:**
- Selecciona un perfil guardado  
- Haz clic en **Activar Presence**  
- ¡Tu Rich Presence aparecerá en Discord! 🎉  

**Detener presencia:**
- Haz clic en **Detener Presence**

---

## 🗂 Estructura de archivos
```text
discord-rich-presence-launcher/
├── src/
│   ├── index.html       # Interfaz principal
│   ├── renderer.js      # Lógica del frontend
│   └── profiles/        # Perfiles guardados (se crea automáticamente)
├── main.js              # Lógica principal de Electron
├── package.json
└── assets/
    └── icon.ico         # Ícono de la aplicación
```

---

## 🛠 Compilación para distribución

Para crear un ejecutable:
```bash
npm run build
```

Los instaladores se generarán en la carpeta `dist/`.

---

## ⚠️ Solución de problemas

**Problema:** La presencia no se muestra en Discord  
**Solución:** Verifica que:  
- Discord esté abierto  
- El **Client ID** sea correcto  
- La aplicación tenga permiso para mostrar presencia  

---

**Problema:** Error al guardar perfiles  
**Solución:** Asegúrate que la aplicación tenga permisos de escritura  

---

## 📄 Licencia
Este proyecto está bajo la licencia **MIT**.

---
