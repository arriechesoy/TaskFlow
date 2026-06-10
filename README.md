# TaskFlow - Sistema de Tareas Pendientes

Sistema de gestión de tareas pendientes en calendario con interfaz moderna e innovadora.

## Características

- Calendario mensual interactivo
- Gestión completa de tareas (CRUD)
- Sistema de relevancia por colores (Baja, Media, Alta, Urgente)
- Estadísticas en tiempo real
- Interfaz moderna y cómoda con modo oscuro
- Vista doble panel (resumen + calendario)

## Tecnologías

- **Frontend**: React + Vite + date-fns + lucide-react
- **Backend**: Python + FastAPI + SQLAlchemy
- **Base de Datos**: SQLite

## Instalación

### Backend (Python)

1. Asegúrate de tener Python 3.9+ instalado
2. Instala las dependencias:

```bash
cd backend
pip install -r requirements.txt
```

3. Ejecuta el servidor:

```bash
cd api
python main.py
```

El backend estará disponible en `http://localhost:8000`

### Frontend (React)

1. Instala las dependencias:

```bash
cd frontend
npm install
```

2. Ejecuta el servidor de desarrollo:

```bash
npm run dev
```

El frontend estará disponible en `http://localhost:5173`

## Uso

1. Abre `http://localhost:5173` en tu navegador
2. Doble clic en un día para crear una tarea
3. Clic en una tarea para editar
4. Clic en el círculo para marcar como completada
5. Usa los botones de navegación para moverte entre meses

## API Endpoints

- `GET /api/tasks` - Obtener todas las tareas
- `GET /api/tasks/date/{date}` - Obtener tareas por fecha
- `POST /api/tasks` - Crear nueva tarea
- `PUT /api/tasks/{id}` - Actualizar tarea
- `PATCH /api/tasks/{id}/complete` - Marcar como completada
- `DELETE /api/tasks/{id}` - Eliminar tarea

## Colores de Relevancia

- 🟢 **Baja** (`low`)
- 🟡 **Media** (`medium`)
- 🟠 **Alta** (`high`)
- 🔴 **Urgente** (`urgent`)

## Scripts Disponibles

Frontend:
- `npm run dev` - Servidor de desarrollo
- `npm run build` - Build para producción
- `npm run preview` - Preview del build

Backend:
- `python main.py` - Servidor con recarga automática (uvicorn)
- `uvicorn main:app --reload` - Servidor con recarga automática

## Licencia

MIT
