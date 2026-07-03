import type { VideoConfig } from '@/types'

function toEmbedUrl(url: string, autoplay: boolean) {
  const autoplayParam = autoplay ? '&autoplay=1&mute=1' : ''
  const youtubeMatch = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([\w-]+)/)
  if (youtubeMatch) return `https://www.youtube.com/embed/${youtubeMatch[1]}?rel=0${autoplayParam}`
  return null
}

export function VideoSection({ config }: { config: VideoConfig }) {
  if (!config.videoUrl) return null
  const embedUrl = toEmbedUrl(config.videoUrl, config.autoplay)

  return (
    <section className="bg-white py-16">
      <div className="max-w-4xl mx-auto px-4">
        {config.title && (
          <>
            <h2 className="text-3xl font-bold text-center mb-2">{config.title}</h2>
            <div className="w-24 h-1 bg-primary mx-auto mb-12" />
          </>
        )}

        <div className="relative aspect-video rounded-lg overflow-hidden bg-black shadow-lg">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={config.title || 'Video'}
              className="absolute inset-0 w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            // eslint-disable-next-line jsx-a11y/media-has-caption
            <video
              src={config.videoUrl}
              poster={config.thumbnail || undefined}
              controls
              autoPlay={config.autoplay}
              muted={config.autoplay}
              className="absolute inset-0 w-full h-full object-contain"
            />
          )}
        </div>
      </div>
    </section>
  )
}
