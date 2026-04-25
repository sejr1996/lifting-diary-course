import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import DatePicker from './DatePicker';
import { getWorkoutsForDate } from './actions';

function todayUTC() {
  return new Date().toISOString().slice(0, 10);
}

type PageProps = {
  searchParams: Promise<{ date?: string }>;
};

export default async function DashboardPage({ searchParams }: PageProps) {
  const { userId } = await auth();
  if (!userId) redirect('/');

  const { date: rawDate } = await searchParams;
  const date = rawDate ?? todayUTC();

  const workouts = await getWorkoutsForDate(date);

  return (
    <main className="max-w-2xl mx-auto px-4 py-8 flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <h1 className="text-2xl font-semibold">Workouts</h1>
        <Suspense>
          <DatePicker value={date} />
        </Suspense>
      </div>

      {workouts.length === 0 ? (
        <p className="text-gray-500 text-sm">No workouts logged for this date.</p>
      ) : (
        <ul className="flex flex-col gap-6">
          {workouts.map((workout) => (
            <li key={workout.id} className="border border-gray-200 rounded-xl p-4 flex flex-col gap-4">
              <div>
                <p className="font-semibold text-lg">{workout.name ?? 'Untitled Workout'}</p>
                <p className="text-xs text-gray-400">
                  {workout.startedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  {workout.finishedAt &&
                    ` – ${workout.finishedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
                </p>
                {workout.notes && <p className="text-sm text-gray-600 mt-1">{workout.notes}</p>}
              </div>

              {workout.exercises.length > 0 && (
                <ul className="flex flex-col gap-3">
                  {workout.exercises.map((ex) => (
                    <li key={ex.id}>
                      <p className="font-medium text-sm">{ex.name}</p>
                      {ex.sets.length > 0 && (
                        <table className="mt-1 text-xs text-gray-600 w-full">
                          <thead>
                            <tr className="text-left text-gray-400 border-b border-gray-100">
                              <th className="pr-4 pb-1 font-normal">Set</th>
                              <th className="pr-4 pb-1 font-normal">Type</th>
                              <th className="pr-4 pb-1 font-normal">Reps</th>
                              <th className="pr-4 pb-1 font-normal">Weight (kg)</th>
                              <th className="pb-1 font-normal">RPE</th>
                            </tr>
                          </thead>
                          <tbody>
                            {ex.sets.map((s) => (
                              <tr key={s.id} className="border-b border-gray-50 last:border-0">
                                <td className="pr-4 py-0.5">{s.setNumber}</td>
                                <td className="pr-4 py-0.5">{s.setType ?? '—'}</td>
                                <td className="pr-4 py-0.5">{s.reps ?? '—'}</td>
                                <td className="pr-4 py-0.5">{s.weightKg ?? '—'}</td>
                                <td className="py-0.5">{s.rpe ?? '—'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
