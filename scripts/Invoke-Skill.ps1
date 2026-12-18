<#
.SYNOPSIS
PowerShell runner for standalone skill repository vn-hop-dong-kinh-te-chuan-luat-tm.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/vn-hop-dong-kinh-te-chuan-luat-tm'
)

$ErrorActionPreference = 'Stop'
$SkillId = '509'
$SkillSlug = 'vn-hop-dong-kinh-te-chuan-luat-tm'
$RepoUrl = 'https://github.com/vbc-official/vn-hop-dong-kinh-te-chuan-luat-tm.git'

$RequiredInputs = @(
    @{ Field = 'Thông tin Bên A và Bên B'; Detail = 'Tên pháp nhân, MST, địa chỉ, người đại diện, số tài khoản ngân hàng.' },
    @{ Field = 'Đối tượng & Giá trị hợp đồng'; Detail = 'Hàng hóa/dịch vụ, đơn giá, thuế GTGT, tổng giá trị và tiến độ.' },
    @{ Field = 'Cơ chế thanh toán & Phạt'; Detail = 'Tỷ lệ tạm ứng, nghiệm thu, mức phạt tối đa 8% phần nghĩa vụ vi phạm.' }
)
$Checklist = @(
    'Hợp đồng kinh tế hoàn chỉnh chuẩn Bộ luật Dân sự & Luật Thương mại',
    'Định dạng A4 lề chuẩn, Times New Roman 13-14, đánh số trang ẩn trang 1'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Soạn thảo Hợp đồng Kinh tế Mẫu Chuẩn Luật Thương mại, Bộ luật Dân sự và Kỹ thuật Trình bày A4'
            Category = 'Văn bản Hành chính NĐ 30/2020, Hợp đồng & Thủ tục Hành chính'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
