'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';

export default function DatePicker({ value }: { value: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const params = new URLSearchParams(searchParams.toString());
    params.set('date', e.target.value);
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <input
      type="date"
      value={value}
      onChange={handleChange}
      className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
    />
  );
}
