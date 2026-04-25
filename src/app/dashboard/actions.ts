'use server';

import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { workouts, workoutExercises, exercises, sets } from '@/db/schema';
import { eq, and, gte, lt } from 'drizzle-orm';

export type WorkoutWithDetails = {
  id: string;
  name: string | null;
  notes: string | null;
  startedAt: Date;
  finishedAt: Date | null;
  exercises: {
    id: string;
    name: string;
    orderIndex: number;
    sets: {
      id: string;
      setNumber: number;
      setType: string | null;
      reps: number | null;
      weightKg: string | null;
      durationSeconds: number | null;
      rpe: string | null;
    }[];
  }[];
};

export async function getWorkoutsForDate(date: string): Promise<WorkoutWithDetails[]> {
  const { userId } = await auth();
  if (!userId) return [];

  const dayStart = new Date(`${date}T00:00:00.000Z`);
  const dayEnd = new Date(`${date}T00:00:00.000Z`);
  dayEnd.setUTCDate(dayEnd.getUTCDate() + 1);

  const rows = await db
    .select({
      workoutId: workouts.id,
      workoutName: workouts.name,
      workoutNotes: workouts.notes,
      startedAt: workouts.startedAt,
      finishedAt: workouts.finishedAt,
      weId: workoutExercises.id,
      orderIndex: workoutExercises.orderIndex,
      exerciseName: exercises.name,
      exerciseId: exercises.id,
      setId: sets.id,
      setNumber: sets.setNumber,
      setType: sets.setType,
      reps: sets.reps,
      weightKg: sets.weightKg,
      durationSeconds: sets.durationSeconds,
      rpe: sets.rpe,
    })
    .from(workouts)
    .leftJoin(workoutExercises, eq(workoutExercises.workoutId, workouts.id))
    .leftJoin(exercises, eq(exercises.id, workoutExercises.exerciseId))
    .leftJoin(sets, eq(sets.workoutExerciseId, workoutExercises.id))
    .where(
      and(
        eq(workouts.userId, userId),
        gte(workouts.startedAt, dayStart),
        lt(workouts.startedAt, dayEnd),
      ),
    )
    .orderBy(workouts.startedAt, workoutExercises.orderIndex, sets.setNumber);

  // Collapse flat rows into nested structure
  const workoutMap = new Map<string, WorkoutWithDetails>();
  const exerciseMap = new Map<string, WorkoutWithDetails['exercises'][number]>();

  for (const row of rows) {
    if (!workoutMap.has(row.workoutId)) {
      workoutMap.set(row.workoutId, {
        id: row.workoutId,
        name: row.workoutName,
        notes: row.workoutNotes,
        startedAt: row.startedAt,
        finishedAt: row.finishedAt,
        exercises: [],
      });
    }

    if (row.weId && row.exerciseId) {
      const weKey = row.weId;
      if (!exerciseMap.has(weKey)) {
        const ex = {
          id: row.exerciseId,
          name: row.exerciseName ?? '',
          orderIndex: row.orderIndex ?? 0,
          sets: [],
        };
        exerciseMap.set(weKey, ex);
        workoutMap.get(row.workoutId)!.exercises.push(ex);
      }

      if (row.setId) {
        exerciseMap.get(weKey)!.sets.push({
          id: row.setId,
          setNumber: row.setNumber ?? 0,
          setType: row.setType,
          reps: row.reps,
          weightKg: row.weightKg,
          durationSeconds: row.durationSeconds,
          rpe: row.rpe,
        });
      }
    }
  }

  return Array.from(workoutMap.values());
}
