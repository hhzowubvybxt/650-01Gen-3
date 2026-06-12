import { Link } from "@remix-run/react";
import type { MetaFunction } from "@remix-run/node";

export const meta: MetaFunction = () => {
  return [
    { title: "航空行李理赔指引台" },
    { name: "description", content: "快速办理行李延误、破损、遗失理赔申请" },
  ];
};

export default function Index() {
  return (
    <div className="container">
      <div className="hero">
        <h1>✈️ 航空行李理赔指引台</h1>
        <p>快速提交理赔申请，实时追踪办理进度</p>
        <div className="hero-buttons">
          <Link to="/claim" className="hero-btn hero-btn-primary">
            开始理赔申请
          </Link>
          <Link to="/admin" className="hero-btn hero-btn-secondary">
            客服后台入口
          </Link>
        </div>
      </div>

      <div className="features">
        <div className="feature-card">
          <div className="feature-icon">⏱️</div>
          <h3>快速申请</h3>
          <p>三步完成理赔申请，智能判断案件类型，自动生成材料清单</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">📋</div>
          <h3>清晰指引</h3>
          <p>根据案件类型提供详细的材料清单和办理时限说明</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">🔍</div>
          <h3>进度追踪</h3>
          <p>实时查看理赔进度，了解当前所处环节和下一步操作</p>
        </div>
      </div>

      <div className="card" style={{ marginTop: "40px" }}>
        <h2 style={{ color: "#1e3a5f", marginBottom: "16px" }}>理赔类型说明</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "20px" }}>
          <div style={{ padding: "20px", background: "#fef3c7", borderRadius: "12px" }}>
            <h3 style={{ color: "#92400e", marginBottom: "8px" }}>🟡 行李延误</h3>
            <p style={{ color: "#78350f", fontSize: "14px", lineHeight: "1.6" }}>
              行李未随航班同时到达，延误超过6小时的情况。<br />
              <strong>办理时限：</strong>21个工作日
            </p>
          </div>
          <div style={{ padding: "20px", background: "#fee2e2", borderRadius: "12px" }}>
            <h3 style={{ color: "#991b1b", marginBottom: "8px" }}>🔴 行李破损</h3>
            <p style={{ color: "#7f1d1d", fontSize: "14px", lineHeight: "1.6" }}>
              行李箱或内部物品在运输过程中发生损坏。<br />
              <strong>办理时限：</strong>30个工作日
            </p>
          </div>
          <div style={{ padding: "20px", background: "#e0e7ff", borderRadius: "12px" }}>
            <h3 style={{ color: "#3730a3", marginBottom: "8px" }}>🔵 行李遗失</h3>
            <p style={{ color: "#312e81", fontSize: "14px", lineHeight: "1.6" }}>
              行李确认遗失，无法找到的情况。<br />
              <strong>办理时限：</strong>60个工作日
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
