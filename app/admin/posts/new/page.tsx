'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'
import type { Category } from '@prisma/client'
import { EditorTopbar } from '@/components/news/editor-topbar'
import { EditorMain } from '@/components/news/editor-main'
import { PublishingSidebar } from '@/components/news/publishing-sidebar'
import { FeaturedImageCard } from '@/components/news/featured-image-card'
import { PriorityCard } from '@/components/news/priority-card'
import { CategoriesCard } from '@/components/news/categories-card'
import { TagsCard } from '@/components/news/tags-card'
import { SeoCard } from '@/components/news/seo-card'
import { createPost, getCategories, getPostById, updatePost } from '@/actions/post.actions'
import type { Status } from '@/types'

type UiStatus = 'draft' | 'published' | 'scheduled'

const STATUS_TO_PRISMA: Record<UiStatus, Status> = { draft: 'DRAFT', published: 'PUBLISHED', scheduled: 'SCHEDULED' }
const STATUS_FROM_PRISMA: Record<Status, UiStatus> = { DRAFT: 'draft', PUBLISHED: 'published', SCHEDULED: 'scheduled' }

function NewsEditorPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const initialId = searchParams.get('id')

  const [postId, setPostId] = useState<string | null>(initialId)
  const [loading, setLoading] = useState(!!initialId)
  const [categories, setCategories] = useState<Category[]>([])

  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [content, setContent] = useState('')
  const [status, setStatus] = useState<UiStatus>('draft')
  const [publishDate, setPublishDate] = useState(new Date().toISOString().split('T')[0])
  const [publishTime, setPublishTime] = useState('09:00')
  const [image, setImage] = useState<string | null>(null)
  const [pinned, setPinned] = useState(false)
  const [featured, setFeatured] = useState(false)
  const [bannerUntil, setBannerUntil] = useState('') // yyyy-mm-dd hoặc ''
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const [tags, setTags] = useState<string[]>([])
  const [metaTitle, setMetaTitle] = useState('')
  const [metaDescription, setMetaDescription] = useState('')
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => toast.error('Không thể tải danh sách chuyên mục.'))
  }, [])

  useEffect(() => {
    if (!initialId) return
    getPostById(initialId)
      .then((post) => {
        if (post) {
          setTitle(post.title)
          setSlug(post.slug)
          setContent(post.content)
          setStatus(STATUS_FROM_PRISMA[post.status])
          setImage(post.thumbnail ?? null)
          setPinned(post.pinned)
          setFeatured(post.featured)
          setBannerUntil(post.bannerUntil ? new Date(post.bannerUntil).toISOString().split('T')[0] : '')
          setCategoryId(post.categoryId)
          setTags(post.tags.map((t) => t.tag.name))
          setMetaTitle(post.seoTitle ?? '')
          setMetaDescription(post.seoDesc ?? '')
          if (post.publishedAt) {
            const d = new Date(post.publishedAt)
            setPublishDate(d.toISOString().split('T')[0])
            setPublishTime(d.toTimeString().slice(0, 5))
          }
        }
        setLoading(false)
      })
      .catch(() => {
        setLoading(false)
        setLoadError(true)
        toast.error('Không thể tải bài viết. Vui lòng tải lại trang.')
      })
  }, [initialId])

  const buildFormData = (nextStatus: UiStatus) => ({
    title,
    slug,
    content,
    thumbnail: image ?? undefined,
    status: STATUS_TO_PRISMA[nextStatus],
    pinned,
    featured,
    bannerUntil: bannerUntil || null,
    publishAt: nextStatus === 'scheduled' ? new Date(`${publishDate}T${publishTime || '00:00'}`).toISOString() : undefined,
    categoryId,
    tagNames: tags,
    seoTitle: metaTitle || undefined,
    seoDesc: metaDescription || undefined,
  })

  const persist = async (nextStatus: UiStatus) => {
    if (!title.trim()) {
      toast.error('Vui lòng nhập tiêu đề bài viết')
      return null
    }
    const data = buildFormData(nextStatus)
    try {
      if (postId) {
        const updated = await updatePost(postId, data)
        setStatus(nextStatus)
        setSlug(updated.slug)
        return updated
      }
      const created = await createPost(data)
      if ('error' in created) {
        toast.error(created.error)
        return null
      }
      setPostId(created.id)
      setSlug(created.slug)
      setStatus(nextStatus)
      router.replace(`/admin/posts/new?id=${created.id}`)
      return created
    } catch {
      toast.error('Có lỗi xảy ra, vui lòng thử lại.')
      return null
    }
  }

  const handleSaveDraft = async () => {
    const result = await persist('draft')
    if (result) toast.success('Đã lưu nháp!')
  }

  const handlePreview = () => {
    if (slug) {
      window.open(`/tin-tuc/${slug}`, '_blank')
    } else {
      toast.error('Vui lòng lưu nháp trước khi xem trước.')
    }
  }

  const handlePublish = async () => {
    // Tôn trọng lựa chọn ở ô Trạng thái: 'Lên lịch' -> lưu SCHEDULED kèm thời điểm hẹn.
    const target: UiStatus = status === 'scheduled' ? 'scheduled' : 'published'
    const result = await persist(target)
    if (result) toast.success(target === 'scheduled' ? 'Đã lên lịch đăng bài!' : 'Bài viết đã được đăng!')
  }

  const handleCategoryChange = (id: string) => {
    setCategoryId(id || null) // '' (sau khi xóa mục đang chọn) -> null
  }

  const reloadCategories = () => getCategories().then(setCategories)

  const handleAddTag = (tag: string) => {
    if (!tags.includes(tag)) {
      setTags([...tags, tag])
    }
  }

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag))
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center gap-2 text-gray-500">
        <Loader2 size={18} className="animate-spin" />
        Đang tải bài viết...
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="flex h-screen items-center justify-center text-gray-500">
        Không thể tải bài viết. Vui lòng tải lại trang.
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Topbar */}
        <EditorTopbar onSaveDraft={handleSaveDraft} onPreview={handlePreview} onPublish={handlePublish} />

        {/* Content area — chừa chỗ bên phải (mr-96) cho panel fixed, tránh bị đè */}
        <div className="flex flex-1 mt-16 overflow-hidden mr-96">
          {/* Main editor */}
          <EditorMain
            title={title}
            slug={slug}
            content={content}
            onTitleChange={setTitle}
            onSlugChange={setSlug}
            onContentChange={setContent}
          />
        </div>
      </div>

      {/* Right panels (một sidebar duy nhất: xuất bản + ảnh + chuyên mục + tags + SEO) */}
      <div className="fixed right-0 top-16 bottom-0 w-96 bg-white border-l border-gray-200 overflow-y-auto">
        <PublishingSidebar
          status={status}
          publishDate={publishDate}
          publishTime={publishTime}
          onStatusChange={setStatus}
          onPublishDateChange={setPublishDate}
          onPublishTimeChange={setPublishTime}
          onPublish={handlePublish}
        />
        <FeaturedImageCard image={image} onImageSelect={setImage} onImageRemove={() => setImage(null)} />
        <PriorityCard
          pinned={pinned}
          onPinnedChange={setPinned}
          featured={featured}
          onFeaturedChange={setFeatured}
          bannerUntil={bannerUntil}
          onBannerUntilChange={setBannerUntil}
        />
        <CategoriesCard
          categories={categories}
          selectedCategoryId={categoryId}
          onCategoryChange={handleCategoryChange}
          onCategoriesReload={reloadCategories}
        />
        <TagsCard tags={tags} onAddTag={handleAddTag} onRemoveTag={handleRemoveTag} />
        <SeoCard
          metaTitle={metaTitle}
          metaDescription={metaDescription}
          onMetaTitleChange={setMetaTitle}
          onMetaDescriptionChange={setMetaDescription}
        />
      </div>
    </div>
  )
}

export default function NewsEditorPage() {
  return (
    <Suspense fallback={null}>
      <NewsEditorPageContent />
    </Suspense>
  )
}
