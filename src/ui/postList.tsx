import { Link } from "react-router";
import { formatPostDate, postPath, type PostSummary } from "../data/posts";

export default function PostList({ posts }: { posts: PostSummary[] }) {
  return (
    <ol className="flex flex-col gap-14">
      {posts.map((post) => (
        <li key={post.slug} className="flex max-w-3xl flex-col gap-2">
          <h2 className="text-[1.625rem] leading-tight font-bold tracking-[-0.02em] sm:text-[2.125rem]">
            <Link
              to={postPath(post)}
              data-umami-event={`Post ${post.slug}`}
              className="link"
            >
              {post.title}
            </Link>
          </h2>
          {post.excerpt && (
            <p className="text-[1.1875rem] text-pretty">{post.excerpt}</p>
          )}
          <time dateTime={post.publishedAt} className="text-muted text-base">
            {formatPostDate(post)}
          </time>
        </li>
      ))}
    </ol>
  );
}
