import { getPublicMenu } from '@/lib/public-menu'
import { NavigationClient } from './navigation-client'

export async function Navigation() {
  const items = await getPublicMenu('HEADER')
  return <NavigationClient items={items} />
}
