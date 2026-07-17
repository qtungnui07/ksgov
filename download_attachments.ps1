$ErrorActionPreference = "Stop"

$items = @(
    @{
        Id = "019d8cf9-a6d9-73d9-a580-0c74a68e6118"
        Path = ".\attachments\2.000712_to-khai-ghi-vao-so-ho-tich-viec-khai-sinh.docx"
    },
    @{
        Id = "019d91fb-b595-710a-b749-b7ed3e4e17f0"
        Path = ".\attachments\1.001020_to-khai-dang-ky-khai-sinh.doc"
    }
)

New-Item -ItemType Directory -Force -Path ".\attachments" | Out-Null

foreach ($item in $items) {
    $json = @{ fileId = $item.Id } | ConvertTo-Json -Compress
    Invoke-RestMethod `
        -Uri "https://dichvucong.gov.vn/api/v1/submitting/preview-attachment" `
        -Method Post `
        -ContentType "application/json; charset=UTF-8" `
        -Headers @{
            Accept = "application/octet-stream"
            Origin = "https://dichvucong.gov.vn"
        } `
        -Body ([Text.Encoding]::UTF8.GetBytes($json)) `
        -OutFile $item.Path

    $file = Get-Item -LiteralPath $item.Path
    Write-Output "Saved $($item.Path) ($($file.Length) bytes)"
}
