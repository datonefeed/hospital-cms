import Script from 'next/script'
import { getSettings } from '@/actions/setting.actions'

/**
 * Gắn Google Analytics (gtag) khi admin đã nhập ID tại Cài đặt → SEO & Analytics (seo_ga_id).
 * Không nhập ID thì không render gì. ID chỉ giữ ký tự an toàn (G-XXXX / UA-XXXX / GTM-XXXX).
 */
export async function GoogleAnalytics() {
  const { seo_ga_id } = await getSettings(['seo_ga_id'])
  const id = (seo_ga_id ?? '').trim()
  if (!id || !/^[A-Za-z0-9-]+$/.test(id)) return null

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
      <Script id="ga-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}');`}
      </Script>
    </>
  )
}
