export type ClaimType = "delay" | "damage" | "lost";

export type ClaimStatus =
  | "submitted"
  | "reviewing"
  | "materials_pending"
  | "processing"
  | "approved"
  | "rejected"
  | "completed";

export type StepStatus = "completed" | "current" | "pending";

export interface ClaimFormData {
  flightNumber: string;
  baggageTag: string;
  arrivalAirport: string;
  damageDescription: string;
  hasPhotos: boolean;
  delayHours?: number;
  isCompletelyLost?: boolean;
}

export interface Claim {
  id: string;
  type: ClaimType;
  status: ClaimStatus;
  flightNumber: string;
  baggageTag: string;
  arrivalAirport: string;
  damageDescription: string;
  hasPhotos: boolean;
  delayHours?: number;
  isCompletelyLost?: boolean;
  materials: MaterialItem[];
  timeLimit: string;
  currentStep: number;
  steps: ClaimStep[];
  createdAt: string;
  updatedAt: string;
}

export interface MaterialItem {
  name: string;
  required: boolean;
  description: string;
}

export interface ClaimStep {
  id: number;
  name: string;
  status: StepStatus;
  description: string;
}

export const CLAIM_STEPS = [
  { id: 1, name: "提交申请", description: "旅客提交理赔申请" },
  { id: 2, name: "材料审核", description: "客服审核提交的材料" },
  { id: 3, name: "事故调查", description: "行李部门调查事故原因" },
  { id: 4, name: "理赔审批", description: "财务部门审批理赔金额" },
  { id: 5, name: "赔付完成", description: "理赔款项已支付" },
];

export const CLAIM_TYPE_LABELS: Record<ClaimType, string> = {
  delay: "行李延误",
  damage: "行李破损",
  lost: "行李遗失",
};

export const CLAIM_STATUS_LABELS: Record<ClaimStatus, string> = {
  submitted: "已提交",
  reviewing: "审核中",
  materials_pending: "待补充材料",
  processing: "处理中",
  approved: "已批准",
  rejected: "已拒绝",
  completed: "已完成",
};
