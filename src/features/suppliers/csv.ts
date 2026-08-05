import type { Supplier } from './types'

const headers = [
  '供应商名称',
  '供应商编码',
  '联系人',
  '手机号',
  '邮箱',
  '城市',
  '状态',
  '合同到期日',
  '创建时间',
  '备注',
]

function escapeCsv(value: string | null) {
  const text = value ?? ''
  return `"${text.replace(/"/g, '""')}"`
}

export function suppliersToCsv(rows: Supplier[]) {
  const lines = rows.map((row) =>
    [
      row.name,
      row.code,
      row.contact_name,
      row.phone,
      row.email,
      row.city,
      row.status,
      row.contract_expired_at,
      row.created_at,
      row.remark,
    ]
      .map(escapeCsv)
      .join(',')
  )
  return `\uFEFF${headers.map(escapeCsv).join(',')}\r\n${lines.join('\r\n')}`
}

export function downloadSuppliersCsv(rows: Supplier[]) {
  const blob = new Blob([suppliersToCsv(rows)], {
    type: 'text/csv;charset=utf-8',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `suppliers-${new Date().toISOString().slice(0, 10)}.csv`
  link.click()
  URL.revokeObjectURL(url)
}
