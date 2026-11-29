import WorkspaceGuardLayout from "@/components/WorkspaceGuardLayout";
export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <WorkspaceGuardLayout>{children}</WorkspaceGuardLayout>;
}
