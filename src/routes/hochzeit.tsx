import { createFileRoute } from "@tanstack/react-router";
import { InvitationPage, invitationHead, validateInvitationSearch } from "@/components/invitation/invitation-page";

export const Route = createFileRoute("/hochzeit")({
  ssr: false,
  validateSearch: validateInvitationSearch,
  head: () => invitationHead("kirche"),
  component: Page,
});

function Page() {
  const { open } = Route.useSearch();
  return <InvitationPage id="kirche" open={open === true} />;
}
