import React from "react";
import { useEffect, useRef, useState } from "react";
import { ListPlus, Save } from "lucide-react";
import ExerciseRow from "./ExerciseRow";
import { useToast } from "../../shared/components/ToastProvider";
import { getExercisesForPicker } from "../../shared/api/exerciseService";
import { saveWorkoutExercise } from "../../shared/api/workoutService";
import { toIsoDate } from "../../shared/lib/date";
import "../../styles/modules/workout.css";

const DRAFT_KEY = "gym-current-exercise-draft";
const DRAFT_TTL_MS = 2 * 60 * 60 * 1000;

function emptyExercise() {
  return {
    exerciseId: "",
    sets: [
      { weight: "", reps: "" },
    ],
  };
}

function loadDraft() {
  try {
    const rawDraft = localStorage.getItem(DRAFT_KEY);
    if (!rawDraft) return null;

    const draft = JSON.parse(rawDraft);
    const isExpired = Date.now() - Number(draft.savedAt ?? 0) > DRAFT_TTL_MS;

    if (isExpired) {
      localStorage.removeItem(DRAFT_KEY);
      return null;
    }

    return draft;
  } catch {
    localStorage.removeItem(DRAFT_KEY);
    return null;
  }
}

function saveDraft(workoutDate, exercise) {
  localStorage.setItem(
    DRAFT_KEY,
    JSON.stringify({
      savedAt: Date.now(),
      workoutDate,
      exercise,
    })
  );
}

function getSaveErrorMessage(error) {
  const message = String(error?.message ?? "");

  if (/failed to fetch|network|load failed/i.test(message)) {
    return "Sin conexión. No se ha guardado, pero tus series siguen aquí: vuelve a intentarlo.";
  }

  return message || "No se ha podido guardar el ejercicio";
}

export default function WorkoutPage({ onGoToExercises }) {
  const [initialDraft] = useState(loadDraft);
  const [exercises, setExercises] = useState([]);
  const [workoutDate, setWorkoutDate] = useState(initialDraft?.workoutDate || toIsoDate());
  const [currentExercise, setCurrentExercise] = useState(initialDraft?.exercise || emptyExercise());
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const firstDraftWrite = useRef(true);
  const { showToast } = useToast();

  useEffect(() => {
    loadExercises();
  }, []);

  useEffect(() => {
    if (firstDraftWrite.current) {
      firstDraftWrite.current = false;
      return;
    }

    saveDraft(workoutDate, currentExercise);
  }, [workoutDate, currentExercise]);

  async function loadExercises({ silent = false } = {}) {
    try {
      const data = await getExercisesForPicker();
      setExercises(data);
    } catch (error) {
      if (!silent) showToast(error.message, "error");
    }
  }

  function updateExercise(_index, value) {
    setCurrentExercise(value);
  }

  function resetCurrentExercise() {
    setCurrentExercise(emptyExercise());
    localStorage.removeItem(DRAFT_KEY);
  }

  async function saveCurrentExercise() {
    if (savingRef.current) return false;
    savingRef.current = true;
    setSaving(true);

    try {
      await saveWorkoutExercise({
        workoutDate,
        exerciseId: currentExercise.exerciseId,
        sets: currentExercise.sets,
      });
      showToast("Ejercicio guardado en el entrenamiento de hoy", "success");
      loadExercises({ silent: true });
      return true;
    } catch (error) {
      showToast(getSaveErrorMessage(error), "error");
      return false;
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  async function handleSaveWorkout() {
    const saved = await saveCurrentExercise();
    if (saved) resetCurrentExercise();
  }

  async function handleSaveAndSwitchExercise(nextExerciseId) {
    const saved = await saveCurrentExercise();
    if (saved) setCurrentExercise({ ...emptyExercise(), exerciseId: nextExerciseId });
    return saved;
  }

  return (
    <div className="page">
      {exercises.length === 0 && (
        <section className="card empty-workout-card">
          <h3>No tienes ejercicios</h3>
          <p>Primero crea al menos un ejercicio para poder registrar un entreno.</p>
          <button className="primary-button full-width-button" onClick={onGoToExercises}>
            <ListPlus size={18} /> Ir a ejercicios
          </button>
        </section>
      )}

      {exercises.length > 0 && (
        <ExerciseRow
          index={0}
          item={currentExercise}
          exercises={exercises}
          onChange={updateExercise}
          onRemove={resetCurrentExercise}
          singleMode
          onSaveAndSwitchExercise={handleSaveAndSwitchExercise}
          onRequestSave={handleSaveWorkout}
          workoutDate={workoutDate}
          onWorkoutDateChange={setWorkoutDate}
          onGoToExercises={onGoToExercises}
        />
      )}

      <div className="sticky-save-bar sticky-save-bar-single">
        
        <button className="btn primary-button success-button save-button-full" onClick={handleSaveWorkout} disabled={saving || exercises.length === 0}>
          <Save size={18} /> {saving ? "Guardando..." : "Guardar ejercicio"}
        </button>
      </div>
    </div>
  );
}
