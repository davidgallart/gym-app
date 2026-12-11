# Gym App David Gallart

[Español](#español) · [English](#english)

## Español

App web con React, Vite y Supabase para registrar entrenos de gimnasio desde el móvil.

### Funcionalidades

**Entreno**
- Elige grupo muscular y ejercicio, con los más usados recientemente primero.
- Consulta tus 2 últimas sesiones del ejercicio y empieza con los pesos de la última ya rellenados.
- Añade o quita series y cambia la fecha del entreno.
- Aviso para guardar al completar las series y al cambiar de ejercicio con series sin guardar.
- Lo que estás escribiendo se conserva aunque recargues o cierres la app.
- Temporizador de descanso automático con campana, ajustable por ejercicio y desactivable.

**Ejercicios**
- Crea, edita y borra ejercicios, asignados a un grupo muscular.

**Peso corporal**
- Registra tu peso diario y edítalo o bórralo.
- Medias semanales, cambio semanal y mensual, y gráfica por rango de meses.

**Historial**
- Entrenos agrupados por día.
- Edita series, reordena y borra ejercicios, con un candado para evitar cambios accidentales.

**Progreso**
- Sesiones de cada ejercicio con su posición dentro del entreno.
- Gráfica de rendimiento con tendencia (mejorando, manteniendo o empeorando), por número de sesiones o por meses.

### Puesta en marcha

1. Crea un `.env` con `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
2. Ejecuta en Supabase los archivos de la carpeta `supabase/`.
3. `pnpm install` y `pnpm dev`.

## English

Web app built with React, Vite and Supabase to log gym workouts from your phone.

### Features

**Workout**
- Pick a muscle group and exercise, with the most recently used first.
- See your last 2 sessions of the exercise and start with the weights from the last one already filled in.
- Add or remove sets and change the workout date.
- Reminder to save once all sets are done, and when switching exercise with unsaved sets.
- What you are typing is kept even if you reload or close the app.
- Automatic rest timer with a bell, adjustable per exercise and can be turned off.

**Exercises**
- Create, edit and delete exercises, each assigned to a muscle group.

**Body weight**
- Log your daily weight and edit or delete it.
- Weekly averages, weekly and monthly change, and a chart by month range.

**History**
- Workouts grouped by day.
- Edit sets, reorder and delete exercises, with a lock to prevent accidental changes.

**Progress**
- Sessions for each exercise with their position within the workout.
- Performance chart with its trend (improving, maintaining or declining), by number of sessions or by months.

### Getting started

1. Create a `.env` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
2. Run the files in the `supabase/` folder in Supabase.
3. `pnpm install` and `pnpm dev`.
