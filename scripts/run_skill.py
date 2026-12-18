#!/usr/bin/env python3
"""Python runner and input validator for vn-hop-dong-kinh-te-chuan-luat-tm."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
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
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
