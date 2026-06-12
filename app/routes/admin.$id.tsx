import { Link, useLoaderData, useActionData, Form, useNavigation } from "@remix-run/react";
import {
  json,
  type LoaderFunctionArgs,
  type ActionFunctionArgs,
  type MetaFunction,
  redirect,
} from "@remix-run/node";
import { getClaimById, updateClaimStatus, seedSampleClaims } from "~/store/claims.server";
import { CLAIM_TYPE_LABELS, CLAIM_STATUS_LABELS } from "~/types";
import type { Claim, ClaimStatus } from "~/types";

export const meta: MetaFunction<typeof loader> = ({ data }) => {
  return [
    { title: `案件管理 - ${data?.claim?.id || "客服后台"}` },
    { name: "description", content: "管理理赔案件" },
  ];
};

export async function loader({ params }: LoaderFunctionArgs) {
  seedSampleClaims();
  const claim = getClaimById(params.id || "");

  if (!claim) {
    throw new Response("Not Found", { status: 404 });
  }

  return json({ claim });
}

export async function action({ request, params }: ActionFunctionArgs) {
  const formData = await request.formData();
  const status = formData.get("status") as ClaimStatus;
  const claimId = params.id || "";

  if (status) {
    updateClaimStatus(claimId, status);
  }

  return redirect(`/admin/${claimId}`);
}

function formatDate(dateString: string) {
  const date = new Date(dateString);
  return date.toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const statusOptions: { value: ClaimStatus; label: string; color: string }[] = [
  { value: "submitted", label: "已提交", color: "bg-blue-100 text-blue-800" },
  { value: "reviewing", label: "审核中", color: "bg-yellow-100 text-yellow-800" },
  {
    value: "materials_pending",
    label: "待补充材料",
    color: "bg-orange-100 text-orange-800",
  },
  { value: "processing", label: "处理中", color: "bg-indigo-100 text-indigo-800" },
  { value: "approved", label: "已批准", color: "bg-green-100 text-green-800" },
  { value: "rejected", label: "已拒绝", color: "bg-red-100 text-red-800" },
  { value: "completed", label: "已完成", color: "bg-emerald-100 text-emerald-800" },
];

export default function AdminClaimDetail() {
  const { claim } = useLoaderData<typeof loader>() as { claim: Claim };
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const isUpdating = navigation.state === "submitting";

  return (
    <div className="container">
      <Link to="/admin" className="back-link">
        ← 返回案件列表
      </Link>

      <div className="page-header" style={{ textAlign: "left" }}>
        <h1>
          案件管理 <span className="claim-id">{claim.id}</span>
        </h1>
        <p>
          提交时间：{formatDate(claim.createdAt)} · 更新时间：
          {formatDate(claim.updatedAt)}
        </p>
      </div>

      <div className="card">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "24px",
          }}
        >
          <div>
            <span
              className={`claim-type-badge claim-type-${claim.type}`}
              style={{ marginRight: "12px" }}
            >
              {CLAIM_TYPE_LABELS[claim.type]}
            </span>
            <span className={`status-badge status-${claim.status}`}>
              {CLAIM_STATUS_LABELS[claim.status]}
            </span>
          </div>
          <div style={{ color: "#64748b", fontSize: "14px" }}>
            当前环节：第 {claim.currentStep} 步
          </div>
        </div>

        <h3 style={{ color: "#334155", marginBottom: "16px" }}>基本信息</h3>
        <div className="detail-grid">
          <div className="detail-item">
            <div className="detail-label">航班号</div>
            <div className="detail-value">{claim.flightNumber}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">行李牌号码</div>
            <div className="detail-value">{claim.baggageTag}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">到达机场</div>
            <div className="detail-value">{claim.arrivalAirport}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">办理时限</div>
            <div className="detail-value">{claim.timeLimit}</div>
          </div>
        </div>

        {claim.damageDescription && (
          <div style={{ marginTop: "20px" }}>
            <div className="detail-label">损坏情况描述</div>
            <p
              style={{
                padding: "12px",
                background: "#f8fafc",
                borderRadius: "8px",
                marginTop: "8px",
              }}
            >
              {claim.damageDescription}
            </p>
          </div>
        )}

        {claim.delayHours && (
          <div style={{ marginTop: "20px" }}>
            <div className="detail-label">延误时间</div>
            <p
              style={{
                padding: "12px",
                background: "#f8fafc",
                borderRadius: "8px",
                marginTop: "8px",
              }}
            >
              {claim.delayHours} 小时
            </p>
          </div>
        )}
      </div>

      <div className="card">
        <h3 style={{ color: "#334155", marginBottom: "16px" }}>📊 办理进度</h3>
        <div className="timeline">
          {claim.steps.map((step) => (
            <div key={step.id} className={`timeline-item ${step.status}`}>
              <div className="timeline-dot"></div>
              <div className="timeline-content">
                <div className="timeline-title">
                  {step.name}
                  {step.status === "current" && (
                    <span
                      style={{
                        marginLeft: "8px",
                        fontSize: "12px",
                        color: "#3b82f6",
                      }}
                    >
                      (当前环节)
                    </span>
                  )}
                  {step.status === "completed" && (
                    <span
                      style={{
                        marginLeft: "8px",
                        fontSize: "12px",
                        color: "#10b981",
                      }}
                    >
                      ✓ 已完成
                    </span>
                  )}
                </div>
                <div className="timeline-desc">{step.description}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h3 style={{ color: "#334155", marginBottom: "16px" }}>📋 材料清单</h3>
        <ul className="materials-list">
          {claim.materials.map((material, index) => (
            <li key={index} className="material-item">
              <span className="material-icon">📄</span>
              <div className="material-content">
                <div className="material-name">
                  {material.name}
                  {material.required ? (
                    <span className="material-required">*必需</span>
                  ) : (
                    <span className="material-optional">可选</span>
                  )}
                </div>
                <div className="material-desc">{material.description}</div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="card">
        <h3 style={{ color: "#334155", marginBottom: "16px" }}>
          ⚙️ 更新案件状态
        </h3>
        <p style={{ color: "#64748b", marginBottom: "16px", fontSize: "14px" }}>
          更改案件状态会自动推进办理进度环节
        </p>
        <Form method="post">
          <div className="form-group">
            <label className="form-label">案件状态</label>
            <select
              name="status"
              className="form-select"
              defaultValue={claim.status}
            >
              {statusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div className="btn-group">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isUpdating}
            >
              {isUpdating ? "更新中..." : "更新状态"}
            </button>
          </div>
        </Form>
      </div>
    </div>
  );
}
