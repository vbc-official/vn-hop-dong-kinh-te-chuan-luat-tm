import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
  "id": "509",
  "slug": "vn-hop-dong-kinh-te-chuan-luat-tm",
  "title": "Soạn thảo Hợp đồng Kinh tế Mẫu Chuẩn Luật Thương mại, Bộ luật Dân sự và Kỹ thuật Trình bày A4",
  "description": "Soạn thảo Hợp đồng kinh tế/thương mại song phương chuẩn Bộ luật Dân sự 2015, Luật Thương mại 2005 và trình bày theo khổ A4, lề chuẩn, Times New Roman 13-14 chữ đen, đánh số trang ẩn trang 1.",
  "category": "Văn bản Hành chính NĐ 30/2020, Hợp đồng & Thủ tục Hành chính",
  "language": "vi",
  "nd30Compliant": true,
  "inputsRequired": [
    {
      "field": "Thông tin Bên A và Bên B",
      "detail": "Tên pháp nhân, MST, địa chỉ, người đại diện, số tài khoản ngân hàng."
    },
    {
      "field": "Đối tượng & Giá trị hợp đồng",
      "detail": "Hàng hóa/dịch vụ, đơn giá, thuế GTGT, tổng giá trị và tiến độ."
    },
    {
      "field": "Cơ chế thanh toán & Phạt",
      "detail": "Tỷ lệ tạm ứng, nghiệm thu, mức phạt tối đa 8% phần nghĩa vụ vi phạm."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Kiểm tra tư cách chủ thể và thẩm quyền ký kết",
      "actions": [
        "Đối chiếu MST, người đại diện theo pháp luật hoặc Giấy ủy quyền hợp lệ của cả hai bên.",
        "Kiểm tra điều kiện giao dịch có cần chấp thuận của HĐTV/ĐHĐCĐ hay không."
      ]
    },
    {
      "stepTitle": "Soạn thảo các điều khoản cốt lõi và trình bày A4",
      "actions": [
        "Trình bày khổ A4, lề trên/dưới 20-25 mm, trái 30-35 mm, phải 15-20 mm, Times New Roman 13-14 chữ đen, ẩn số trang 1.",
        "Soạn rõ Điều khoản Đối tượng, Giá cả & VAT, Thanh toán không dùng tiền mặt (> 5 triệu đồng), Phạt vi phạm (trần 8% theo Luật Thương mại), Bất khả kháng và Giải quyết tranh chấp."
      ]
    }
  ],
  "rules": [
    "Mức phạt vi phạm nghĩa vụ hợp đồng thương mại không quá 8% giá trị phần nghĩa vụ hợp đồng bị vi phạm (Điều 301 Luật Thương mại 2005).",
    "Thanh toán từ 5 triệu đồng trở lên phải thực hiện không dùng tiền mặt để đủ điều kiện khấu trừ VAT 2026."
  ],
  "pitfalls": [
    "Ghi mức phạt 15%-20% vượt trần 8% của Luật Thương mại dẫn đến phần vượt bị vô hiệu.",
    "Thiếu chữ ký giáp lai hoặc để khung chữ ký 2 bên rớt sang trang trắng không có nội dung."
  ],
  "checklist": [
    "Hợp đồng kinh tế hoàn chỉnh chuẩn Bộ luật Dân sự & Luật Thương mại",
    "Định dạng A4 lề chuẩn, Times New Roman 13-14, đánh số trang ẩn trang 1"
  ]
};

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
