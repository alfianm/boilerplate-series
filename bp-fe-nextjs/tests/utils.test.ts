import { describe, expect, it } from 'vitest';

import { cn } from '@/lib/utils';

describe('cn()', () => {
  it('menggabungkan class names dengan spasi', () => {
    expect(cn('a', 'b')).toBe('a b');
  });

  it('mendrop nilai falsy', () => {
    expect(cn('a', false, undefined, null, 'b')).toBe('a b');
  });

  it('men-deduplikasi tailwind utility yang konflik', () => {
    expect(cn('p-2', 'p-4')).toBe('p-4');
  });
});
