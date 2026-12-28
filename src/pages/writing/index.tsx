import { usePosts } from "../../data/posts";
import PageIntro from "../../ui/pageIntro";
import PostList from "../../ui/postList";

export default function Writing() {
  const posts = usePosts();

  return (
    <>
      <PageIntro title="Writing">
        Notes on things I&apos;ve built, broken or moved, mostly from the
        homelab. There&apos;s an{" "}
        <a href="/rss.xml" data-umami-event="RSS link" className="link">
          RSS feed
        </a>
        .
      </PageIntro>
      <div className="mx-auto max-w-[73rem] px-6">
        {posts.length > 0 ? (
          <PostList posts={posts} />
        ) : (
          <p>Nothing published yet.</p>
        )}
      </div>
    </>
  );
}
