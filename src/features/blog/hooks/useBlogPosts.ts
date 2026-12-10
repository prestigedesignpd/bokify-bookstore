import { useQuery } from '@tanstack/react-query'
import { fetchBlogPosts } from '../api/blog.api'

export const blogPostsQueryKey = ['blog', 'posts'] as const

export function useBlogPosts() {
  return useQuery({
    queryKey: blogPostsQueryKey,
    queryFn: fetchBlogPosts,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  })
}
