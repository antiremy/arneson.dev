import PageIntro from "../../ui/pageIntro";

// Shown when a post can't be fetched, such as when the visitor is offline.
export default function PostError() {
  return (
    <PageIntro title="Couldn't load this post">
      Check your connection, then{" "}
      {/* An empty href is this same address, loaded afresh. */}
      <a href="" className="link">
        try again
      </a>
      .
    </PageIntro>
  );
}
