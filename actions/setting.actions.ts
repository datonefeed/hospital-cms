'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'

export async function getSetting(key: string): Promise<string | null> {
  const setting = await prisma.setting.findUnique({ where: { key } })
  return setting?.value ?? null
}

export async function getSettings(keys: string[]): Promise<Record<string, string>> {
  const settings = await prisma.setting.findMany({ where: { key: { in: keys } } })
  return Object.fromEntries(settings.map((s) => [s.key, s.value]))
}

export async function saveSetting(key: string, value: string) {
  const setting = await prisma.setting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  })
  revalidatePath('/admin/settings')
  revalidatePath('/')
  return setting
}

export async function saveSettings(data: Record<string, string>) {
  await prisma.$transaction(
    Object.entries(data).map(([key, value]) =>
      prisma.setting.upsert({ where: { key }, update: { value }, create: { key, value } }),
    ),
  )
  revalidatePath('/admin/settings')
  revalidatePath('/')
}
