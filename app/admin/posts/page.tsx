import { ArticlesManagement } from '@/components/admin/articles-management'
import { getCategories, getPosts } from '@/actions/post.actions'

export const dynamic = 'force-dynamic'

export default async function PostsPage() {
  const [posts, categories] = await Promise.all([getPosts(), getCategories()])

  return <ArticlesManagement posts={posts} categories={categories} />
}
