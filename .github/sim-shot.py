import re
p='src/components/Welcome.tsx';s=open(p).read();assert 'open={!asked}' in s
open(p,'w').write(s.replace('open={!asked}','open={false}'))
p='src/components/HomeSections.tsx';s=open(p).read()
old="return open ? <HalfDoors links={SECTIONS} across={isTablet(width, height) ? 3 : 2} /> : null;";assert old in s
s=s.replace(old,"""useState(() => setTimeout(() => goTo('/tarajim'), 38000));
  const palette = usePalette();
  const demo = [{ key: 'read', label: 'قراءة' }, { key: 'recite', label: 'تسميع' }] as const;
  return <><Tabs options={demo} value="read" onChange={() => {}} palette={palette} /><Tabs options={demo} value="recite" onChange={() => {}} palette={palette} />{open ? <HalfDoors links={SECTIONS} across={isTablet(width, height) ? 3 : 2} /> : null}</>;""")
s="import { useState } from 'react';\nimport Tabs from '@/ui/Tabs';\nimport { usePalette } from '@/lib/theme';\n"+s
open(p,'w').write(s)
