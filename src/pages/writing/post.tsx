import { useLoaderData } from "react-router";
import { formatPostDate, type Post } from "../../data/posts";
import NotFound from "../notFound";

export default function PostPage() {
  const post = useLoaderData<Post | null>();
  if (!post) return <NotFound />;

  return (
    <article className="mx-auto max-w-[73rem] px-6 pt-14">
      <h1 className="page-title max-w-[56rem] text-balance">{post.title}</h1>
      <time dateTime={post.publishedAt} className="text-muted mt-5 mb-12 block">
        {formatPostDate(post)}
      </time>
      {/* Our own Ghost's HTML, prepared by server/posts.ts. */}
      <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
    </article>
  );
}
