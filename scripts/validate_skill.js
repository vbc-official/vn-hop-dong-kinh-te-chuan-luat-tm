#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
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

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
