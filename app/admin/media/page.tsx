import { getMedia } from '@/actions/media.actions'
import { MediaLibrary } from '@/components/media/media-library'

export const dynamic = 'force-dynamic'

export default async function MediaLibraryPage() {
  const media = await getMedia()
  return <MediaLibrary initialMedia={media} />
}
