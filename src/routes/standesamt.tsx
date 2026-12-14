import { createFileRoute } from "@tanstack/react-router";
import { InvitationPage, invitationHead, validateInvitationSearch } from "@/components/invitation/invitation-page";

export const Route = createFileRoute("/standesamt")({
  ssr: false,
  validateSearch: validateInvitationSearch,
  head: () => invitationHead("standesamt"),
  component: Page,
});

function Page() {
  const { open } = Route.useSearch();
  return <InvitationPage id="standesamt" open={open === true} />;
}
