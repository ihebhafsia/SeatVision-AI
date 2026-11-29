import { describe, it, expect } from 'vitest';
import { cn } from '@/lib/utils';

describe('cn utility', () => {
  it('merges class names correctly', () => {
    const result = cn('text-sm', 'font-bold', { 'text-red-500': true, 'bg-blue-500': false });
    expect(result).toBe('text-sm font-bold text-red-500');
  });

  it('resolves conflicting tailwind classes', () => {
    const result = cn('px-2 py-1', 'px-4');
    expect(result).toBe('py-1 px-4');
  });
});
