"use client";

import { useState } from "react";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { getAdminApplicants, reviewAdminApplicant } from "@/api/adminApi";
import { AdminApprovalStatus } from "@/types/admin";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button, Pagination, Spinner } from "@nextui-org/react";
import { FiCheck, FiX, FiShield } from "react-icons/fi";
import toast from "react-hot-toast";
import { isAxiosError } from "axios";

const filters = ["PENDING", "APPROVED", "REJECTED", "SUSPENDED"] as const;

export default function AdminApprovals() {
  const { admin, theme } = useAdminAuth();
  const qc = useQueryClient();
  const [status, setStatus] = useState<AdminApprovalStatus>("PENDING");
  const [page, setPage] = useState(1);
  const allowed = admin?.role === "SUPERADMIN" && admin.approval_status === "APPROVED";
  const key = ["admin-approvals", admin?.admin_id ?? admin?.id];
  const list = useQuery({
    queryKey: [...key, status, page],
    queryFn: () => getAdminApplicants(page, status),
    enabled: allowed,
  });
  const review = useMutation({
    mutationFn: ({ id, decision }: { id: string; decision: Exclude<AdminApprovalStatus, "PENDING"> }) => reviewAdminApplicant(id, decision),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: key });
      toast.success("Admin access updated");
    },
    onError: (error) => toast.error(isAxiosError(error) ? error.response?.data?.errors?.[0]?.message || "Unable to update admin access" : "Unable to update admin access"),
  });
  if (!allowed) return <p role="alert" className="text-sm">SUPERADMIN access required.</p>;
  const totalPages = Math.max(1, Math.ceil((list.data?.total ?? 0) / (list.data?.limit ?? 25)));

  return (
    <section className="space-y-5 min-w-0">
      <div className="flex items-center gap-3">
        <FiShield className="text-brand" size={22} />
        <h1 className="text-xl font-bold">Admin access requests</h1>
      </div>
      <div className="flex flex-wrap gap-2" aria-label="Approval status">
        {filters.map(filter => (
          <button key={filter} type="button" aria-pressed={status === filter}
            onClick={() => { setStatus(filter); setPage(1); }}
            className={`rounded-md border px-3 py-2 text-xs font-semibold ${status === filter ? "bg-brand text-black border-brand" : theme === "dark" ? "border-neutral-700" : "border-neutral-300"}`}>
            {filter[0] + filter.slice(1).toLowerCase()}
          </button>
        ))}
      </div>
      {list.isLoading ? <Spinner label="Loading requests" /> : list.isError ? (
        <div className="flex gap-3 items-center" role="alert">
          <span>Unable to load admin requests.</span>
          <Button size="sm" onPress={() => void list.refetch()}>Retry</Button>
        </div>
      ) : !list.data?.admins.length ? <p className="text-sm opacity-60 py-8">No {status.toLowerCase()} requests.</p> : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead className={theme === "dark" ? "bg-neutral-900" : "bg-neutral-100"}>
              <tr>{["Applicant", "Email verification", "Requested", "Actions"].map(label => <th key={label} className="px-3 py-3 text-xs font-semibold">{label}</th>)}</tr>
            </thead>
            <tbody>
              {list.data.admins.map(applicant => (
                <tr key={applicant.admin_id} className="border-b border-neutral-500/20">
                  <td className="px-3 py-3 break-all"><p className="font-medium">{applicant.username}</p><p className="text-xs opacity-60">{applicant.email}</p></td>
                  <td className="px-3 py-3 whitespace-nowrap">{applicant.isVerified ? "Verified" : "Not verified"}</td>
                  <td className="px-3 py-3 whitespace-nowrap text-xs">{new Date(applicant.createdAt).toLocaleDateString()}</td>
                  <td className="px-3 py-3">
                    <div className="flex flex-wrap gap-2">
                      {status !== "APPROVED" && <Button size="sm" radius="sm" className="bg-brand text-black" startContent={<FiCheck />} isDisabled={!applicant.isVerified || review.isLoading}
                        onPress={() => review.mutate({ id: applicant.admin_id, decision: "APPROVED" })}>Approve</Button>}
                      {status === "PENDING" && <Button size="sm" radius="sm" color="danger" variant="flat" startContent={<FiX />} isDisabled={review.isLoading}
                        onPress={() => review.mutate({ id: applicant.admin_id, decision: "REJECTED" })}>Reject</Button>}
                      {status === "APPROVED" && <Button size="sm" radius="sm" color="danger" variant="flat" isDisabled={review.isLoading}
                        onPress={() => review.mutate({ id: applicant.admin_id, decision: "SUSPENDED" })}>Suspend</Button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-4 flex justify-end">
            <Pagination page={page} total={totalPages} onChange={setPage} showControls />
          </div>
        </div>
      )}
    </section>
  );
}
