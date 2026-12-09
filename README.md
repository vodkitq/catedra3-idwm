# Centro Médico Snoopy (catedra3-idwm)

Aplicación móvil multiplataforma desarrollada con **React Native**, **Expo**, **Expo Router** y **TypeScript estricto** para la consulta de especialidades médicas, exploración de profesionales y reserva o cancelación de horas de atención con persistencia local en formato JSON.

---

## 1. Autor

- **Estudiante:** Iván Flores (`@vodkitq`)
- **Asignatura:** Introducción al Desarrollo Web/Móvil (II Semestre 2026)
- **Institución:** Universidad Católica del Norte (UCN)
- **Docente:** José Benítez Rojas
- **Evaluación:** Cátedra III

---

## 2. Descripción

**Centro Médico Snoopy** resuelve la fricción habitual de los procesos de agendamiento médico ambulatorio, eliminando la necesidad de realizar llamadas telefónicas o trámites presenciales para consultar especialidades disponibles, revisar perfiles de profesionales, verificar horarios libres y administrar reservas.

### Características principales

- **Identidad editorial clínica propia:** Interfaz coherente para Centro Médico Snoopy (Antofagasta, Chile), con logotipo oficial integrado en cabecera, ícono y pantalla de carga, y paleta cálida de alto contraste.
- **Navegación móvil clara:** Arquitectura de pestañas inferiores (`Inicio`, `Especialidades`, `Mis Horas`) combinada con vista de detalle en pila (`Stack`) para cada profesional.
- **Diseño accesible y adaptable:** Componentes construidos bajo criterios WCAG AA, áreas táctiles mínimas de `44px`, manejo de áreas seguras (`SafeAreaView`) y teclado (`KeyboardAvoidingView`), además de soporte en iOS, Android y Web.
- **Persistencia local en JSON sin backend:** Carga semilla desde `data/db.json` y almacenamiento automático de reservas y cancelaciones en el dispositivo mediante **Zustand** y **AsyncStorage**.

---

## 3. Tecnologías

Versiones exactas declaradas en `package.json`:

| Categoría | Tecnología | Versión |
| --- | --- | --- |
| Framework móvil | React Native | `0.88.1` |
| Plataforma | Expo | `~58.1.1` |
| Navegación | Expo Router | `~58.0.34` |
| UI y Web | React / React DOM / React Native Web | `19.3.0` / `19.3.0` / `^0.21.4` |
| Lenguaje | TypeScript (`"strict": true`) | `~6.0.3` |
| Estado global | Zustand | `^5.1.0` |
| Persistencia local | `@react-native-async-storage/async-storage` | `2.2.0` |
| Iconografía | `@expo/vector-icons` (Ionicons) | `^15.0.2` |
| Áreas seguras y pantallas | `react-native-safe-area-context` / `react-native-screens` | `~5.11.1` / `~4.30.1` |
| Pruebas automatizadas | Jest + `jest-expo` + `@testing-library/react-native` | `~30.5.2` / `~58.0.16` / `^14.1.1` |

---

## 4. Instalación

### Requisitos previos

- **Node.js** (versión LTS recomendada, verificado en Node.js v24)
- **npm** (incluido con Node.js)
- **Git**
- Opcional para dispositivo físico: aplicación **Expo Go** instalada en iOS o Android

### Pasos de instalación

```bash
git clone https://github.com/vodkitq/catedra3-idwm.git
cd catedra3-idwm
npm install
```

---

## 5. Ejecución

### Iniciar el servidor de desarrollo

```bash
npx expo start
```

También se puede iniciar mediante:

```bash
npm start
```

### Probar en dispositivo móvil con Expo Go

1. Asegura que el computador y el teléfono estén conectados a la misma red Wi-Fi.
2. Ejecuta `npx expo start` y escanea el código QR mostrado en la terminal (desde la cámara nativa en iOS o desde la app **Expo Go** en Android).
3. **Nota para iOS:** si Expo Go solicita sesión al abrir el proyecto, inicia sesión previamente en la terminal con `npx expo login`.
4. **Nota de red:** si la red Wi-Fi (por ejemplo, red universitaria o corporativa) bloquea conexiones LAN directas hacia Metro, ejecuta el servidor con túnel:

```bash
npx expo start --tunnel
```

### Probar en navegador web

- Con `npx expo start` en ejecución, presiona la tecla `w` en la terminal para abrir la versión web en el navegador predeterminado.
- También puedes iniciar directamente en modo web con:

```bash
npx expo start --web
```

Para validar la compilación estática web de producción:

```bash
npx expo export --platform web
```

### Comandos de verificación automatizada

| Comando | Descripción |
| --- | --- |
| `npm run typecheck` | Ejecuta `tsc --noEmit` en modo TypeScript estricto. |
| `npm test` | Ejecuta las 5 suites de pruebas (40 casos) con Jest y React Native Testing Library. |
| `npm run check` | Ejecuta `npm run typecheck && npm test` de forma secuencial. |

### Mecanismo de persistencia JSON

La aplicación opera completamente de forma local, sin requerir servidor externo ni API REST:

1. **Semilla inicial (`data/db.json`):** al iniciar, `src/services/medicalStorage.ts` importa `data/db.json` a través de `getSeedDatabase()` para cargar las 5 especialidades, los 10 profesionales y la colección inicial de reservas (`appointments: []`).
2. **Hidratación al arranque:** `app/_layout.tsx` ejecuta `hydrate()` del store global `useMedicalStore` (`src/store/useMedicalStore.ts`) al montar la aplicación.
3. **Almacenamiento en el dispositivo (Zustand + AsyncStorage):** cada vez que el usuario confirma o cancela una reserva, el store actualiza el estado global y serializa el arreglo de citas en formato JSON mediante `JSON.stringify`, guardándolo en `@react-native-async-storage/async-storage` bajo la clave:
   - `@centromedico_snoopy:appointments_v1`
4. **Validación y recuperación segura:** al leer desde `AsyncStorage`, cada registro se verifica con el validador de tipo `isValidAppointment`. Si no existen datos previos o el contenido almacenado estuviera corrupto, la aplicación restaura de manera segura los datos iniciales de `data/db.json` e informa el estado mediante banner de retroalimentación.

---

## 6. Datos

El archivo `data/db.json` define la base de datos local tipada con la interfaz `MedicalDatabase` (`src/types/medical.ts`). Contiene tres colecciones raíz: **`specialties`** (5 registros), **`professionals`** (10 registros, 2 por cada especialidad) y **`appointments`** (inicialmente vacía `[]`). Los retratos de los 10 profesionales se almacenan localmente en `assets/professionals/` y se resuelven de forma estática mediante `src/constants/avatars.ts`.

### Colección `specialties` (5 especialidades)

Especialidades incluidas: **Medicina General**, **Pediatría**, **Dermatología**, **Traumatología** y **Cardiología**.

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `id` | `string` | Identificador único (ej. `esp-medicina-general`). |
| `name` | `string` | Nombre visible de la especialidad. |
| `shortDescription` | `string` | Resumen clínico mostrado al seleccionar el filtro. |
| `icon` | `SpecialtyIconName` | Nombre de ícono de Ionicons (`medkit-outline`, `happy-outline`, `sparkles-outline`, `bandage-outline`, `heart-outline`). |

### Colección `professionals` (10 profesionales, 2 por especialidad)

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `id` | `string` | Identificador único del profesional (ej. `prof-medicina-1`). |
| `fullName` | `string` | Nombre completo con título profesional. |
| `specialtyId` | `string` | Referencia al `id` de la especialidad. |
| `specialtyName` | `string` | Nombre de la especialidad para despliegue directo. |
| `description` | `string` | Reseña clínica y áreas de enfoque. |
| `consultationFee` | `number` | Valor de la consulta en pesos chilenos (CLP). |
| `avatarKey` | `AvatarKey` | Clave del recurso local en `assets/professionals/<avatarKey>.png`. |
| `availableDays` | `string[]` | Fechas habilitadas en formato ISO `YYYY-MM-DD`. |
| `availableSlots` | `string[]` | Bloques horarios diarios en formato 24 horas `HH:mm` (`09:00` a `17:00`). |

### Colección `appointments` (reservas persistidas en JSON)

Inicia vacía en `data/db.json` (`[]`) y se actualiza dinámicamente en AsyncStorage al reservar o cancelar horas.

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `id` | `string` | Identificador único generado al confirmar (`apt-<timestamp>-<sufijo>`). |
| `professionalId` | `string` | Identificador del profesional asignado. |
| `professionalName` | `string` | Nombre completo del profesional. |
| `specialtyId` | `string` | Identificador de la especialidad. |
| `specialtyName` | `string` | Nombre de la especialidad. |
| `patientName` | `string` | Nombre completo del paciente. |
| `patientRut` | `string` | RUT chileno normalizado y formateado (`XX.XXX.XXX-X`). |
| `patientPhone` | `string` | Teléfono de contacto (opcional en formulario). |
| `patientEmail` | `string` | Correo electrónico de contacto (opcional en formulario). |
| `date` | `string` | Fecha reservada en formato `YYYY-MM-DD`. |
| `time` | `string` | Bloque horario reservado en formato `HH:mm`. |
| `notes` | `string` | Motivo de consulta (5 a 300 caracteres). |
| `consultationFee` | `number` | Valor de consulta registrado al momento de la reserva (CLP). |
| `status` | `AppointmentStatus` | Estado de la cita: `"confirmada"`, `"cancelada"` o `"completada"`. |
| `createdAt` | `string` | Marca temporal ISO 8601 de creación de la reserva. |

### Ejemplo de estructura JSON

```json
{
  "specialties": [
    {
      "id": "esp-medicina-general",
      "name": "Medicina General",
      "shortDescription": "Evaluación integral, controles preventivos y orientación clínica inicial.",
      "icon": "medkit-outline"
    }
  ],
  "professionals": [
    {
      "id": "prof-medicina-1",
      "fullName": "Dra. Camila Rojas Navarro",
      "specialtyId": "esp-medicina-general",
      "specialtyName": "Medicina General",
      "description": "Médica cirujana con enfoque en medicina preventiva, control de enfermedades crónicas y orientación familiar.",
      "consultationFee": 28000,
      "avatarKey": "prof-medicina-1",
      "availableDays": ["2026-12-07", "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-14"],
      "availableSlots": ["09:00", "09:30", "10:30", "11:30", "15:00", "16:00", "17:00"]
    }
  ],
  "appointments": []
}
```

---

## 7. Funcionalidades

### Pantalla de inicio y navegación

- **Navegación Tabs + Stack:** barra inferior en `app/(tabs)/_layout.tsx` con las pestañas `Inicio`, `Especialidades` y `Mis Horas`, integrada con el stack raíz en `app/_layout.tsx` para la ruta dinámica `app/profesional/[id].tsx`.
- **Identidad de marca:** componente `BrandHeader` con ubicación del centro, logotipo oficial (`assets/logo-header.png`) y tarjeta de bienvenida editorial.
- **Próxima hora médica dinámica:** calcula automáticamente la siguiente cita confirmada vigente (`getNextUpcomingAppointment`) mostrando fecha en español, horario, fotografía del especialista, paciente y botón hacia `Mis Horas`; si no existen citas activas, ofrece un llamado directo para reservar.
- **Accesos rápidos e información del centro:** tarjetas interactivas hacia especialidades y mis horas (con insignia de conteo activo), listado rápido de las 5 especialidades que prefiltra el directorio y bloque informativo con dirección, horarios y teléfono del centro (`src/constants/clinic.ts`).

### Especialidades y profesionales

- **Directorio completo:** muestra las 5 especialidades y los 10 profesionales (2 por especialidad) con fotografía local, descripción, valor de consulta en CLP (`formatCurrencyCLP`) y resumen de próxima disponibilidad (`ProfessionalCard`).
- **Filtro combinado en tiempo real:** chips horizontales por especialidad (`SpecialtyChip`, con opción `Todas` y soporte de parámetro `specialtyId` desde Inicio) combinados con búsqueda por nombre normalizada (`normalizeText` en `src/lib/format.ts`, insensible a mayúsculas y tildes).
- **Rendimiento y estados de interfaz:** listado virtualizado mediante `FlatList` con separación uniforme, contador accesible de resultados, limpieza rápida de filtros y manejo explícito de estados de carga (`ActivityIndicator`), estado vacío (`EmptyState`) y errores (`FeedbackBanner`).

### Reserva de horas médicas

- **Flujo guiado en tres pasos (`app/profesional/[id].tsx`):**
  1. **Fecha de atención:** chips horizontales generados solo con fechas válidas y no pasadas de la agenda del profesional (`getProfessionalAvailableDates`).
  2. **Horario disponible:** grilla de bloques horarios que detecta y deshabilita automáticamente horarios ya reservados (`Ocupado`, vía `isSlotAvailable`) o bloques vencidos (`No disp.`, vía `isPastDateTime`).
  3. **Datos del paciente:** formulario controlado con validación en línea (`validateBookingForm` en `src/lib/validation.ts`) para nombre completo (al menos nombre y apellido), RUT chileno con formateo progresivo y validación de dígito verificador mediante algoritmo módulo 11 (`validateRut`), y motivo de consulta obligatorio (entre 5 y 300 caracteres con contador visible).
- **Confirmación y comprobante:** al confirmar, la reserva se guarda en Zustand y AsyncStorage, bloquea de inmediato el bloque horario seleccionado y despliega el comprobante completo con accesos a `Ver Mis Horas` y `Volver a Especialidades`.

### Mis Horas

- **Listado cronológico:** presenta todas las reservas confirmadas ordenadas por fecha y hora (`sortAppointmentsChronologically`) usando `FlatList` y `AppointmentCard`.
- **Cancelación segura multiplataforma:** la acción `Cancelar hora` abre el componente `ConfirmModal` (modal nativo reutilizable compatible con iOS, Android y Web) mostrando resumen de la cita antes de confirmar.
- **Liberación inmediata del horario:** al confirmar la cancelación, el estado cambia a `cancelada`, se persiste en AsyncStorage, se informa mediante `FeedbackBanner` y el bloque horario queda disponible nuevamente para futuras reservas.

### Diseño UX/UI, accesibilidad móvil y arquitectura modular

- **Tokens visuales y contraste WCAG AA:** definidos en `src/theme/tokens.ts` (primario `#1B4965`, acento `#7A4F2B`, fondo `#FAF8F5`, superficie `#FFFFFF`, texto principal `#1C252C` y estados semánticos `success`, `warning` y `error`).
- **Principios de usabilidad móvil:**
  - **Ley de Fitts:** objetivos táctiles mínimos de `44px` (`layout.minTouchTarget`) y botones principales de ancho completo.
  - **Ley de Hick:** flujo de reserva dividido en 3 pasos progresivos y filtrado focalizado por especialidad.
  - **Heurísticas de Nielsen:** visibilidad del estado del sistema (indicadores de carga, contadores y banners), prevención de errores (deshabilitación de bloques ocupados y validación temprana de RUT), confirmación explícita para cancelaciones y consistencia visual en toda la aplicación.
- **Adaptación móvil y accesibilidad:** uso de `SafeAreaProvider`, `SafeAreaView`, `useSafeAreaInsets` y `KeyboardAvoidingView` (`padding` en iOS y `height` en Android), junto con atributos `accessibilityRole`, `accessibilityLabel`, `accessibilityHint`, `accessibilityState`, `accessibilityLiveRegion` y `accessibilityViewIsModal`, ocultando elementos puramente decorativos a lectores de pantalla.

### Estructura modular del proyecto

```text
catedra3-idwm/
├── app/
│   ├── _layout.tsx                 # Stack raíz, SafeAreaProvider e hidratación del store
│   ├── (tabs)/
│   │   ├── _layout.tsx             # Barra inferior de pestañas (Inicio, Especialidades, Mis Horas)
│   │   ├── index.tsx               # Pantalla Inicio (marca, próxima cita y accesos rápidos)
│   │   ├── especialidades.tsx      # Directorio con filtros, búsqueda y FlatList
│   │   └── mis-horas.tsx           # Gestión cronológica de citas y modal de cancelación
│   └── profesional/
│       └── [id].tsx                # Perfil de profesional y flujo de reserva en 3 pasos
├── assets/
│   ├── logo-header.png             # Logotipo oficial de cabecera
│   ├── logo-icon.png               # Ícono oficial de la aplicación
│   ├── logo-splash.png             # Imagen oficial de pantalla de carga
│   └── professionals/              # 10 fotografías locales (prof-*.png)
├── data/
│   └── db.json                     # Semilla JSON (5 especialidades, 10 profesionales, appointments)
├── src/
│   ├── components/
│   │   ├── medical/                # BrandHeader, ProfessionalCard, AppointmentCard
│   │   └── ui/                     # AppButton, Badge, ConfirmModal, EmptyState, FeedbackBanner, FormField, SearchInput, SpecialtyChip
│   ├── constants/                  # avatars.ts, clinic.ts
│   ├── lib/                        # format.ts, schedule.ts, validation.ts
│   ├── services/                   # medicalStorage.ts (AsyncStorage + seed JSON)
│   ├── store/                      # useMedicalStore.ts (Zustand)
│   ├── tests/                      # 5 suites Jest/RNTL (40 pruebas automatizadas)
│   ├── theme/                      # tokens.ts (colores, espaciado, radios, tipografía, layout)
│   └── types/                      # medical.ts (contratos TypeScript estrictos)
├── app.json
├── jest.config.js
├── jest.setup.js
├── package.json
└── tsconfig.json
```

---

## 8. AI Disclosure

En cumplimiento con los criterios de transparencia académica de la asignatura, se declara el uso de herramientas de inteligencia artificial durante el desarrollo de este proyecto:

### Herramientas utilizadas

- **Google Gemini:** utilizada para la planificación arquitectónica por fases, auditoría de requisitos frente a la rúbrica de Cátedra III, conceptualización de la identidad visual y logotipo de Centro Médico Snoopy, y revisión técnica entre hitos.
- **Antigravity:** utilizada como asistente de ingeniería para la implementación de código en React Native/TypeScript, refactorización de componentes reutilizables, apoyo en la redacción de pruebas automatizadas y ejecución de verificaciones locales.

### Propósito y alcance

Las herramientas fueron empleadas como soporte en:

- Definición de la estructura base con Expo Router, TypeScript estricto y sistema de diseño basado en tokens.
- Implementación de reglas de dominio y validaciones (agenda, disponibilidad de bloques horarios y validación de RUT chileno módulo 11).
- Integración del store global con Zustand y persistencia JSON sobre AsyncStorage.
- Construcción de componentes de interfaz accesibles, redacción de las suites de pruebas unitarias y de interfaz (Jest + React Native Testing Library) y estructuración de la documentación técnica.

### Revisión y verificación realizada por el estudiante

Todo el código, la estructura de datos y la documentación fueron revisados, integrados mediante flujo de ramas Git y verificados directamente por el estudiante:

- Revisión línea por línea de los módulos generados, estructura de `data/db.json` y cumplimiento de restricciones del proyecto.
- Ejecución de la verificación automatizada `npm run check` (`tsc --noEmit` sin errores y 5 suites con 40 pruebas automatizadas aprobadas).
- Validación de compilación de producción para web mediante `npx expo export --platform web` y prueba de reproducibilidad desde clonado limpio del repositorio.
- Pruebas manuales de navegación, filtrado, reserva, persistencia y cancelación en navegador **Safari** (modo web) y en dispositivo móvil mediante **Expo Go**.
