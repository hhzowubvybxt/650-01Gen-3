import type { Claim, ClaimFormData, ClaimType, MaterialItem, ClaimStep } from "~/types";
import { CLAIM_STEPS } from "~/types";

let claims: Claim[] = [];
let nextId = 1;

export function determineClaimType(formData: ClaimFormData): ClaimType {
  if (formData.isCompletelyLost) {
    return "lost";
  }
  if (formData.delayHours && formData.delayHours >= 6) {
    return "delay";
  }
  if (formData.damageDescription || formData.hasPhotos) {
    return "damage";
  }
  return "damage";
}

export function getMaterialsByType(type: ClaimType): MaterialItem[] {
  switch (type) {
    case "delay":
      return [
        { name: "行李牌原件", required: true, description: "托运行李时领取的行李牌" },
        { name: "登机牌", required: true, description: "航班登机牌或电子登机凭证" },
        { name: "身份证件", required: true, description: "旅客有效身份证件复印件" },
        { name: "延误证明", required: true, description: "机场或航空公司出具的行李延误证明" },
        { name: "购物发票", required: false, description: "延误期间购买生活必需品的发票" },
      ];
    case "damage":
      return [
        { name: "行李牌原件", required: true, description: "托运行李时领取的行李牌" },
        { name: "登机牌", required: true, description: "航班登机牌或电子登机凭证" },
        { name: "身份证件", required: true, description: "旅客有效身份证件复印件" },
        { name: "损坏照片", required: true, description: "行李损坏部位的清晰照片（多角度）" },
        { name: "损坏报告", required: true, description: "机场行李处出具的损坏报告" },
        { name: "购置发票", required: false, description: "损坏物品的购买发票（用于估价）" },
      ];
    case "lost":
      return [
        { name: "行李牌原件", required: true, description: "托运行李时领取的行李牌" },
        { name: "登机牌", required: true, description: "航班登机牌或电子登机凭证" },
        { name: "身份证件", required: true, description: "旅客有效身份证件复印件" },
        { name: "遗失报告", required: true, description: "机场警方或行李处出具的遗失证明" },
        { name: "行李物品清单", required: true, description: "行李箱内物品的详细清单" },
        { name: "购置发票", required: false, description: "贵重物品的购买凭证" },
      ];
  }
}

export function getTimeLimitByType(type: ClaimType): string {
  switch (type) {
    case "delay":
      return "21个工作日";
    case "damage":
      return "7个工作日内提交材料，30个工作日内完成理赔";
    case "lost":
      return "21天后确认遗失，60个工作日内完成理赔";
  }
}

function generateSteps(type: ClaimType): ClaimStep[] {
  return CLAIM_STEPS.map((step, index) => ({
    ...step,
    status: index === 0 ? "current" : "pending",
  }));
}

export function createClaim(formData: ClaimFormData): Claim {
  const type = determineClaimType(formData);
  const materials = getMaterialsByType(type);
  const timeLimit = getTimeLimitByType(type);
  const steps = generateSteps(type);

  const claim: Claim = {
    id: `CLM${String(nextId++).padStart(6, "0")}`,
    type,
    status: "submitted",
    flightNumber: formData.flightNumber,
    baggageTag: formData.baggageTag,
    arrivalAirport: formData.arrivalAirport,
    damageDescription: formData.damageDescription,
    hasPhotos: formData.hasPhotos,
    delayHours: formData.delayHours,
    isCompletelyLost: formData.isCompletelyLost,
    materials,
    timeLimit,
    currentStep: 1,
    steps,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  claims.unshift(claim);
  return claim;
}

export function getClaimById(id: string): Claim | undefined {
  return claims.find((c) => c.id === id);
}

export function getAllClaims(): Claim[] {
  return [...claims];
}

export function updateClaimStatus(id: string, status: Claim["status"]): Claim | undefined {
  const claim = claims.find((c) => c.id === id);
  if (!claim) return undefined;

  claim.status = status;
  claim.updatedAt = new Date().toISOString();

  const stepMap: Record<Claim["status"], number> = {
    submitted: 1,
    materials_pending: 2,
    reviewing: 2,
    processing: 3,
    approved: 4,
    rejected: 2,
    completed: 5,
  };

  const newStep = stepMap[status];
  if (newStep && newStep !== claim.currentStep) {
    claim.currentStep = newStep;
    claim.steps = claim.steps.map((step) => ({
      ...step,
      status:
        step.id < newStep ? "completed" : step.id === newStep ? "current" : "pending",
    }));
  }

  return claim;
}

export function seedSampleClaims() {
  if (claims.length > 0) return;

  const samples: ClaimFormData[] = [
    {
      flightNumber: "CA1234",
      baggageTag: "CA789012",
      arrivalAirport: "PEK",
      damageDescription: "",
      hasPhotos: false,
      delayHours: 8,
      isCompletelyLost: false,
    },
    {
      flightNumber: "MU5678",
      baggageTag: "MU345678",
      arrivalAirport: "SHA",
      damageDescription: "行李箱轮子破损，箱体有划痕",
      hasPhotos: true,
      isCompletelyLost: false,
    },
    {
      flightNumber: "CZ9012",
      baggageTag: "CZ901234",
      arrivalAirport: "CAN",
      damageDescription: "",
      hasPhotos: false,
      isCompletelyLost: true,
    },
  ];

  samples.forEach((sample, index) => {
    const claim = createClaim(sample);
    const statuses: Claim["status"][] = ["reviewing", "materials_pending", "processing"];
    updateClaimStatus(claim.id, statuses[index]);
  });
}
