
"use strict";

/* =====================================
   POPEYES MANAGER - BENAVIDES
   ALMACENAMIENTO LOCAL POR DISPOSITIVO
===================================== */

const STORAGE_KEY = "popeyes_manager_benavides_v1";

/* =====================================
   FECHA ACTUAL
===================================== */

function getTodayKey() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

let currentDate = getTodayKey();

/* =====================================
   TAREAS DEL TURNO
===================================== */

const defaultTasks = [
    {
        id: "recepcion",
        title: "Recibir el turno y al equipo",
        group: "Recepción del turno"
    },
    {
        id: "cajas-anteriores",
        title: "Verificar cierre de cajas anteriores",
        group: "Recepción del turno"
    },
    {
        id: "delivery",
        title: "Colocar código en Delivery",
        group: "Recepción del turno"
    },
    {
        id: "cuadre-inicial",
        title: "Realizar cuadre de caja",
        group: "Recepción del turno"
    },
    {
        id: "freidoras",
        title: "Revisar funcionamiento de las 6 freidoras",
        group: "Recorrido inicial"
    },
    {
        id: "temperatura",
        title: "Verificar temperatura de las freidoras",
        group: "Recorrido inicial"
    },
    {
        id: "aceite",
        title: "Revisar compuestos polares del aceite",
        group: "Recorrido inicial"
    },
    {
        id: "pozas",
        title: "Revisar limpieza y abastecimiento de pozas y pits",
        group: "Recorrido inicial"
    },
    {
        id: "fechas-secos",
        title: "Revisar fechas de secos",
        group: "Control de fechas"
    },
    {
        id: "fechas-salsas",
        title: "Revisar fechas de salsas",
        group: "Control de fechas"
    },
    {
        id: "fechas-refrigeracion",
        title: "Revisar fechas de refrigeración",
        group: "Control de fechas"
    },
    {
        id: "fechas-congelacion",
        title: "Revisar fechas de congelación",
        group: "Control de fechas"
    },
    {
        id: "fechas-otros",
        title: "Revisar fechas de otros productos",
        group: "Control de fechas"
    },
    {
        id: "autornt",
        title: "Completar AUTORNT",
        group: "Reporte inicial"
    },
    {
        id: "supervisora",
        title: "Enviar estado de tienda a supervisora",
        group: "Reporte inicial"
    },
    {
        id: "recorrido",
        title: "Realizar recorrido de seguimiento",
        group: "Seguimiento del turno"
    },
    {
        id: "ventas",
        title: "Revisar ventas y transacciones",
        group: "Seguimiento del turno"
    },
    {
        id: "banos",
        title: "Revisar baños y salón",
        group: "Seguimiento del turno"
    },
    {
        id: "cocina",
        title: "Revisar cocina y estaciones",
        group: "Seguimiento del turno"
    },
    {
        id: "abastecimiento",
        title: "Verificar abastecimiento",
        group: "Seguimiento del turno"
    },
    {
        id: "incidencias",
        title: "Registrar incidencias del turno",
        group: "Seguimiento del turno"
    },
    {
        id: "preparar-inventario",
        title: "Iniciar preparación de inventario",
        group: "Inventario y SAP"
    },
    {
        id: "terminar-inventario",
        title: "Terminar inventario",
        group: "Inventario y SAP"
    },
    {
        id: "subir-sap",
        title: "Subir inventario a SAP",
        group: "Inventario y SAP"
    },
    {
        id: "guardar-temporal",
        title: "Seleccionar guardar temporal",
        group: "Inventario y SAP"
    },
    {
        id: "cerrar-ventas",
        title: "Cerrar ventas",
        group: "Cierre del día"
    },
    {
        id: "cuadrar-cajas",
        title: "Cuadrar cajas",
        group: "Cierre del día"
    },
    {
        id: "finalizar-dia",
        title: "Finalizar el día",
        group: "Cierre del día"
    }
];

/* =====================================
   CARGAR Y GUARDAR INFORMACIÓN
===================================== */

function loadStorage() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (!saved) return {};

        const parsed = JSON.parse(saved);

        if (
            !parsed ||
            typeof parsed !== "object" ||
            Array.isArray(parsed)
        ) {
            return {};
        }

        return parsed;

    } catch (error) {
        console.error("Error al cargar información:", error);
        return {};
    }
}

let allData = loadStorage();

/* =====================================
   MIGRAR NOVEDADES ANTERIORES
===================================== */

if (!Array.isArray(allData._notes)) {
    allData._notes = [];

    Object.keys(allData).forEach(key => {
        if (key === "_notes") return;

        const oldShift = allData[key];

        if (oldShift && Array.isArray(oldShift.notes)) {
            allData._notes.push(...oldShift.notes);
        }
    });
}

// Compatibilidad con registros que antes usaban dueDate
allData._notes.forEach(note => {
    if (!note.dueTime) {
        note.dueTime = "";
    }
});

/* =====================================
   GUARDAR INFORMACIÓN
===================================== */

function saveStorage() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(allData)
        );

        return true;

    } catch (error) {
        console.error("Error guardando información:", error);

        alert(
            "No se pudo guardar la información. " +
            "Comprueba el espacio disponible del navegador."
        );

        return false;
    }
}

/* =====================================
   TURNO DEL DÍA
===================================== */

function getCurrentShift() {
    if (!allData[currentDate]) {
        allData[currentDate] = {
            tasks: defaultTasks.map(task => ({
                ...task,
                completed: false
            }))
        };

        saveStorage();
    }

    const shift = allData[currentDate];

    if (!Array.isArray(shift.tasks)) {
        shift.tasks = defaultTasks.map(task => ({
            ...task,
            completed: false
        }));

        saveStorage();
    }

    return shift;
}

/* =====================================
   MOSTRAR FECHA ACTUAL
===================================== */

function showDate() {
    const dateElement = document.getElementById("current-date");

    if (!dateElement) return;

    dateElement.textContent = new Date().toLocaleDateString(
        "es-PE",
        {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );
}

/* =====================================
   CAMBIAR ESTADO DE TAREAS
===================================== */

function toggleTask(taskId) {
    const shift = getCurrentShift();

    const task = shift.tasks.find(
        item => item.id === taskId
    );

    if (!task) return;

    task.completed = !task.completed;

    task.completedAt = task.completed
        ? new Date().toISOString()
        : null;

    if (saveStorage()) {
        renderTasks();
    }
}

/* =====================================
   MOSTRAR TAREAS
===================================== */

function renderTasks() {
    const container = document.getElementById("task-list");

    if (!container) return;

    const shift = getCurrentShift();

    container.replaceChildren();

    let currentGroup = "";

    shift.tasks.forEach(task => {

        if (task.group !== currentGroup) {
            currentGroup = task.group;

            const heading = document.createElement("h3");

            heading.className = "task-group-title";
            heading.textContent = currentGroup;

            container.appendChild(heading);
        }

        const item = document.createElement("div");

        item.className = "task-item";

        const title = document.createElement("strong");

        title.textContent = task.title;

        const status = document.createElement("span");

        status.className = "task-status";

        status.textContent = task.completed
            ? "Completado"
            : "Por hacer";

        const button = document.createElement("button");

        button.type = "button";

        button.className = task.completed
            ? "task-button completed"
            : "task-button";

        button.textContent = task.completed
            ? "OK"
            : "Marcar";

        button.addEventListener("click", () => {
            toggleTask(task.id);
        });

        if (task.completed) {
            item.classList.add("task-done");
        }

        item.append(title, status, button);

        container.appendChild(item);
    });

    updateProgress();
}

/* =====================================
   ACTUALIZAR PROGRESO
===================================== */

function updateProgress() {
    const shift = getCurrentShift();

    const total = shift.tasks.length;

    const completed = shift.tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    const percentage = total > 0
        ? Math.round((completed / total) * 100)
        : 0;

    document.getElementById("completed-count").textContent =
        completed;

    document.getElementById("pending-count").textContent =
        pending;

    document.getElementById("progress-label").textContent =
        `${percentage}%`;

    document.getElementById("progress-bar").style.width =
        `${percentage}%`;
}

/* =====================================
   NOVEDADES Y ENCARGOS
===================================== */

/* REGISTRAR NOVEDAD */

function addNote(event) {
    event.preventDefault();

    const type = document.getElementById("note-type").value;

    const title = document
        .getElementById("note-title")
        .value.trim();

    const description = document
        .getElementById("note-description")
        .value.trim();

    const dueTime = document
        .getElementById("note-time")
        .value;

    if (!title) {
        alert("Escribe un título para el registro.");
        return;
    }

    const note = {
        id: "note-" + Date.now() + "-" +
            Math.random().toString(36).slice(2, 7),

        type: type,

        title: title,

        description: description,

        dueTime: dueTime,

        completed: false,

        createdAt: new Date().toISOString()
    };

    allData._notes.unshift(note);

    if (saveStorage()) {
        document.getElementById("note-form").reset();

        renderNotes();

        alert("Registro guardado correctamente.");
    } else {
        allData._notes.shift();
    }
}

/* =====================================
   CAMBIAR ESTADO DE NOVEDAD
===================================== */

function toggleNote(noteId) {
    const note = allData._notes.find(
        item => item.id === noteId
    );

    if (!note) return;

    note.completed = !note.completed;

    note.completedAt = note.completed
        ? new Date().toISOString()
        : null;

    if (saveStorage()) {
        renderNotes();
    }
}

/* =====================================
   FORMATEAR HORA
===================================== */

function formatTime(timeValue) {
    if (!timeValue) return "";

    const [hour, minute] = timeValue.split(":");

    return new Date(
        2000,
        0,
        1,
        Number(hour),
        Number(minute)
    ).toLocaleTimeString("es-PE", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true
    });
}

/* =====================================
   MOSTRAR NOVEDADES
===================================== */

function renderNotes() {
    const container = document.getElementById("notes-list");

    const counter = document.getElementById("notes-count");

    if (!container || !counter) return;

    const notes = allData._notes;

    container.replaceChildren();

    counter.textContent =
        `${notes.length} ${
            notes.length === 1 ? "registro" : "registros"
        }`;

    if (notes.length === 0) {
        const empty = document.createElement("p");

        empty.className = "empty-notes";

        empty.textContent =
            "Todavía no tienes novedades ni encargos registrados.";

        container.appendChild(empty);

        return;
    }

    // Pendientes primero, completados después
    const orderedNotes = [...notes].sort((a, b) => {

        if (a.completed !== b.completed) {
            return Number(a.completed) - Number(b.completed);
        }

        return new Date(b.createdAt) - new Date(a.createdAt);
    });

    orderedNotes.forEach(note => {

        const card = document.createElement("article");

        card.className = "note-card";

        if (note.completed) {
            card.classList.add("note-completed");
        }

        /* ENCABEZADO */

        const header = document.createElement("div");

        header.className = "note-card-header";

        const type = document.createElement("span");

        type.className = "note-type";

        type.textContent = note.type;

        const status = document.createElement("span");

        status.className = note.completed
            ? "note-status done"
            : "note-status pending";

        status.textContent = note.completed
            ? "Completado"
            : "Por hacer";

        header.append(type, status);

        /* TÍTULO */

        const title = document.createElement("h4");

        title.textContent = note.title;

        card.append(header, title);

        /* DESCRIPCIÓN */

        if (note.description) {
            const description = document.createElement("p");

            description.className = "note-description";

            description.textContent = note.description;

            card.appendChild(description);
        }

        /* HORA PROGRAMADA */

        if (note.dueTime) {
            const time = document.createElement("p");

            time.className = "note-date";

            time.textContent =
                `Hora programada: ${formatTime(note.dueTime)}`;

            card.appendChild(time);
        }

        /* FECHA DE REGISTRO */

        if (note.createdAt) {
            const created = document.createElement("p");

            created.className = "note-created";

            created.textContent =
                "Registrado: " +
                new Date(note.createdAt).toLocaleDateString("es-PE");

            card.appendChild(created);
        }

        /* BOTÓN DE ESTADO */

        const action = document.createElement("button");

        action.type = "button";

        action.className = note.completed
            ? "note-action undo"
            : "note-action";

        action.textContent = note.completed
            ? "Marcar por hacer"
            : "Marcar completado";

        action.addEventListener("click", () => {
            toggleNote(note.id);
        });

        card.appendChild(action);

        container.appendChild(card);
    });
}

/* =====================================
   CONECTAR FORMULARIO
===================================== */

function initializeNotes() {
    const form = document.getElementById("note-form");

    if (form) {
        form.addEventListener("submit", addNote);
    }

    renderNotes();
}

/* =====================================
   INICIAR APLICACIÓN
===================================== */

function initializeApp() {
    currentDate = getTodayKey();

    showDate();

    getCurrentShift();

    renderTasks();

    initializeNotes();

    saveStorage();
}

document.addEventListener(
    "DOMContentLoaded",
    initializeApp
);
