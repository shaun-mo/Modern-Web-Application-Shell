"use client"

import { Copy } from "lucide-react"

import { CUSTOMERS, STATUS_TONE, type Customer } from "@/data/demo"
import {
  DataGrid,
  StatusPill,
  type DataGridColumn,
  type DataGridCrud,
} from "@/shell"

const money = (value: number) => "$" + value.toLocaleString("en-US")

const COLUMNS: DataGridColumn<Customer>[] = [
  {
    id: "name",
    header: "Name",
    cell: (row) => <span className="font-medium">{row.name}</span>,
    sortValue: (row) => row.name,
    isRowHeader: true,
    width: "24%",
  },
  {
    id: "company",
    header: "Company",
    cell: (row) => row.company,
    sortValue: (row) => row.company,
  },
  {
    id: "plan",
    header: "Plan",
    cell: (row) => row.plan,
    sortValue: (row) => row.plan,
    filterValue: (row) => row.plan,
  },
  {
    id: "status",
    header: "Status",
    cell: (row) => <StatusPill tone={STATUS_TONE[row.status]}>{row.status}</StatusPill>,
    sortValue: (row) => row.status,
    filterValue: (row) => row.status,
  },
  {
    id: "mrr",
    header: "MRR",
    cell: (row) => money(row.mrr),
    sortValue: (row) => row.mrr,
    align: "end",
  },
  {
    id: "email",
    header: "Email",
    cell: (row) => row.email,
    defaultHidden: true,
  },
  {
    id: "since",
    header: "Customer since",
    cell: (row) => row.since,
    sortValue: (row) => row.since || null,
    defaultHidden: true,
  },
]

const CRUD: DataGridCrud<Customer> = {
  singular: "customer",
  blank: () => ({
    id: "c" + Date.now(),
    name: "",
    company: "",
    email: "",
    plan: "Starter",
    status: "Trial",
    mrr: 0,
    since: new Date().toISOString().slice(0, 10),
  }),
  fields: [
    { id: "name", label: "Name", required: true, get: (r) => r.name, set: (r, v) => ({ ...r, name: v }) },
    { id: "company", label: "Company", get: (r) => r.company, set: (r, v) => ({ ...r, company: v }) },
    { id: "email", label: "Email", type: "email", get: (r) => r.email, set: (r, v) => ({ ...r, email: v }) },
    {
      id: "plan",
      label: "Plan",
      options: ["Starter", "Team", "Business"].map((p) => ({ value: p, label: p })),
      get: (r) => r.plan,
      set: (r, v) => ({ ...r, plan: v as Customer["plan"] }),
    },
    {
      id: "status",
      label: "Status",
      options: ["Active", "Trial", "Paused"].map((s) => ({ value: s, label: s })),
      get: (r) => r.status,
      set: (r, v) => ({ ...r, status: v as Customer["status"] }),
    },
  ],
}

/**
 * The customers table on the shell's `DataGrid`. Create, edit and delete
 * change the rows in the browser only: pass `onRowsChange` to save them.
 */
export function CustomersGrid() {
  return (
    <DataGrid
      label="Customers"
      noun="customers"
      rows={CUSTOMERS}
      columns={COLUMNS}
      getRowId={(row) => row.id}
      searchText={(row) => [row.name, row.company, row.email].join(" ")}
      searchPlaceholder="Search customers"
      defaultSort={{ column: "name", direction: "ascending" }}
      crud={CRUD}
      emptyState="No customers yet."
      rowActions={(row) => [
        {
          id: "copy-email",
          label: "Copy email",
          icon: <Copy />,
          onAction: () => void navigator.clipboard?.writeText(row.email),
        },
      ]}
    />
  )
}
