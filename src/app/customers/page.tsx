import { CustomersGrid } from "@/components/customers-grid"
import { Page, PageHeader } from "@/shell"

export const metadata = { title: "Customers" }

/**
 * A table page is the default panel mode: one white panel, the title in the
 * panel's one header row, and the grid in the centered page column (max
 * width 1080) with its toolbar directly above the table. The table scrolls
 * inside itself.
 */
export default function CustomersPage() {
  return (
    <Page table>
      <PageHeader title="Customers" />
      <CustomersGrid />
    </Page>
  )
}
