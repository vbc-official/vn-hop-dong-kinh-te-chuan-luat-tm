#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="509"
SKILL_SLUG="vn-hop-dong-kinh-te-chuan-luat-tm"
REPO_URL="https://github.com/vbc-official/vn-hop-dong-kinh-te-chuan-luat-tm.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Thông tin Bên A và Bên B" "Tên pháp nhân, MST, địa chỉ, người đại diện, số tài khoản ngân hàng."
  printf '  - %s: %s\n' "Đối tượng & Giá trị hợp đồng" "Hàng hóa/dịch vụ, đơn giá, thuế GTGT, tổng giá trị và tiến độ."
  printf '  - %s: %s\n' "Cơ chế thanh toán & Phạt" "Tỷ lệ tạm ứng, nghiệm thu, mức phạt tối đa 8% phần nghĩa vụ vi phạm."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Hợp đồng kinh tế hoàn chỉnh chuẩn Bộ luật Dân sự & Luật Thương mại"
  printf '%s\n' "2. [ ] Định dạng A4 lề chuẩn, Times New Roman 13-14, đánh số trang ẩn trang 1"
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --playbook)
    printf 'Workflow Playbook for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. Kiểm tra tư cách chủ thể và thẩm quyền ký kết"
  printf '   - %s\n' "Đối chiếu MST, người đại diện theo pháp luật hoặc Giấy ủy quyền hợp lệ của cả hai bên."
  printf '   - %s\n' "Kiểm tra điều kiện giao dịch có cần chấp thuận của HĐTV/ĐHĐCĐ hay không."
  printf '%s\n' "2. Soạn thảo các điều khoản cốt lõi và trình bày A4"
  printf '   - %s\n' "Trình bày khổ A4, lề trên/dưới 20-25 mm, trái 30-35 mm, phải 15-20 mm, Times New Roman 13-14 chữ đen, ẩn số trang 1."
  printf '   - %s\n' "Soạn rõ Điều khoản Đối tượng, Giá cả & VAT, Thanh toán không dùng tiền mặt (> 5 triệu đồng), Phạt vi phạm (trần 8% theo Luật Thương mại), Bất khả kháng và Giải quyết tranh chấp."
    printf '\nRules & Guardrails:\n'
  printf '  * %s\n' "Mức phạt vi phạm nghĩa vụ hợp đồng thương mại không quá 8% giá trị phần nghĩa vụ hợp đồng bị vi phạm (Điều 301 Luật Thương mại 2005)."
  printf '  * %s\n' "Thanh toán từ 5 triệu đồng trở lên phải thực hiện không dùng tiền mặt để đủ điều kiện khấu trừ VAT 2026."
    ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
