create or replace function public.save_workout_exercise(p_workout_date date, p_exercise_id uuid, p_sets jsonb)
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_workout_id uuid;
  v_workout_exercise_id uuid;
begin
  insert into workouts (user_id, workout_date)
  values (auth.uid(), p_workout_date)
  on conflict (user_id, workout_date) do nothing;

  select id into v_workout_id
  from workouts
  where user_id = auth.uid() and workout_date = p_workout_date;

  insert into workout_exercises (workout_id, exercise_id, exercise_order)
  select v_workout_id, p_exercise_id, coalesce(max(exercise_order), 0) + 1
  from workout_exercises
  where workout_id = v_workout_id
  returning id into v_workout_exercise_id;

  insert into workout_sets (workout_exercise_id, set_number, reps, weight)
  select v_workout_exercise_id, s.ord, (s.value ->> 'reps')::int, (s.value ->> 'weight')::numeric
  from jsonb_array_elements(p_sets) with ordinality as s(value, ord);
end;
$$;

grant execute on function public.save_workout_exercise(date, uuid, jsonb) to authenticated;
