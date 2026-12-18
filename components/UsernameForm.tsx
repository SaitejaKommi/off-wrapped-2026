'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function UsernameForm({ defaultValue = '' }: { defaultValue?: string }) {
  const router = useRouter();
  const [name, setName] = useState(defaultValue);
  return (
    <form
      className="nameform"
      onSubmit={(e) => {
        e.preventDefault();
        const v = name.trim().replace(/^@/, '').replace(/^https?:\/\/github\.com\//i, '').replace(/\/$/, '');
        if (v) router.push(`/u/${encodeURIComponent(v)}`);
      }}
    >
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your GitHub username" aria-label="GitHub username" autoCapitalize="none" autoCorrect="off" spellCheck={false} />
      <button className="btn" type="submit">Generate my Wrapped</button>
    </form>
  );
}
