import { Link } from "react-router";
import PageIntro from "../ui/pageIntro";

export default function NotFound() {
  return (
    <>
      <PageIntro title="Not found">
        There&apos;s no page at this address.
      </PageIntro>
      <p className="mx-auto max-w-[73rem] px-6">
        <Link to="/" className="link" data-umami-event="Back to home">
          Back to home
        </Link>
      </p>
    </>
  );
}
