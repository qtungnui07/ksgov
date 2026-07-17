param(
    [string]$OutputPath = ".\birth_procedures_raw.json"
)

$ErrorActionPreference = "Stop"
$baseUrl = "https://dichvucong.gov.vn/api/v1"
$headers = @{
    Accept  = "application/json;odata=verbose"
    Origin  = "https://dichvucong.gov.vn"
    Referer = "https://dichvucong.gov.vn/dvc-ket-qua-thu-tuc?keyword=khai+sinh"
}

function Invoke-DvcPost {
    param(
        [Parameter(Mandatory)] [string]$Path,
        [Parameter(Mandatory)] [hashtable]$Payload
    )

    $json = $Payload | ConvertTo-Json -Depth 20 -Compress
    $response = Invoke-RestMethod `
        -Uri "$baseUrl$Path" `
        -Method Post `
        -ContentType "application/json; charset=UTF-8" `
        -Headers $headers `
        -Body ([Text.Encoding]::UTF8.GetBytes($json))

    if ($response.code -ne "OK") {
        throw "DVC API error at ${Path}: $($response.message)"
    }
    return $response.data
}

$search = Invoke-DvcPost `
    -Path "/submitting/formality/list-all-public-formality-by-citizen" `
    -Payload @{
        limit          = 100
        lastId         = ""
        q              = "khai sinh"
        categoryId     = ""
        departmentCode = ""
    }

$records = @()
foreach ($item in $search.items) {
    $detail = Invoke-DvcPost `
        -Path "/configuring/formality/get-formality-by-citizen" `
        -Payload @{ id = $item.id }

    $records += [ordered]@{
        searchItem = $item
        detail     = $detail
        sourceUrl  = "https://dichvucong.gov.vn/thu-tuc-hanh-chinh/$($item.id)"
    }
}

$result = [ordered]@{
    sourceSearchUrl = "https://dichvucong.gov.vn/dvc-ket-qua-thu-tuc?keyword=khai+sinh"
    extractedAt     = (Get-Date).ToUniversalTime().ToString("o")
    query           = "khai sinh"
    total           = $search.total
    records         = $records
}

$result | ConvertTo-Json -Depth 30 | Set-Content -LiteralPath $OutputPath -Encoding utf8
Write-Output "Saved $($records.Count) records to $OutputPath"
