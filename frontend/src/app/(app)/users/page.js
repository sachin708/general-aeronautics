"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import { ErrorState, LoadingState } from "@/components/ui/States";
import { Table, Td, Th } from "@/components/ui/Table";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { useFetch } from "@/hooks/useFetch";
import { formatDate } from "@/lib/format";
import { userService } from "@/services";

export default function UsersPage() {
  const { user: currentUser, isAdmin } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const { data, loading, error, reload } = useFetch(isAdmin ? userService.list : () => Promise.resolve({ data: [] }), String(isAdmin));

  // Only admins manage users (the API enforces this too).
  useEffect(() => {
    if (!isAdmin) router.replace("/dashboard");
  }, [isAdmin, router]);

  async function changeRole(user, role) {
    try {
      const response = await userService.changeRole(user.id, role);
      toast.success(response.message);
    } catch (err) {
      toast.error(err.message);
    }
    reload();
  }

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <>
      <PageHeader title="Users" subtitle="Everyone with an account. New sign-ups start as Employees." />

      <Card>
        <Table>
          <thead>
            <tr>
              <Th>Name</Th>
              <Th>Email</Th>
              <Th>Joined</Th>
              <Th>Role</Th>
            </tr>
          </thead>
          <tbody>
            {data.data.map((user) => {
              const isSelf = user.id === currentUser.id;
              return (
                <tr key={user.id} className="hover:bg-slate-50/60">
                  <Td className="font-medium text-slate-900">
                    {user.name} {isSelf && <Badge tone="blue">You</Badge>}
                  </Td>
                  <Td>{user.email}</Td>
                  <Td>{formatDate(user.createdAt)}</Td>
                  <Td>
                    <select
                      value={user.role}
                      disabled={isSelf}
                      title={isSelf ? "You cannot change your own role" : ""}
                      onChange={(e) => changeRole(user, e.target.value)}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm disabled:bg-slate-50 disabled:text-slate-400"
                    >
                      <option value="EMPLOYEE">Employee</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </Card>
    </>
  );
}
