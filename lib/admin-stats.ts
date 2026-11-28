import { dbExecute, dbQuery } from "@/lib/db";
import type { RowDataPacket } from "mysql2/promise";

type CountRow = RowDataPacket & { total: number | string };
type MoneyRow = RowDataPacket & { total: number | string | null };
type MonthRow = RowDataPacket & { period: string; revenue: number | string };
type RecentInvoice = RowDataPacket & { id: number; invoice_number: string; client_name: string; total_amount: number | string; paid_amount: number | string; status: string; issue_date: string | Date; public_token: string };

function monthLabels() {
  const now = new Date();
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    return { period: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`, label: new Intl.DateTimeFormat("id-ID", { month: "short" }).format(date) };
  });
}

export async function getAdminStats() {
  try {
    await dbExecute("UPDATE invoices SET status = 'overdue' WHERE due_date < CURDATE() AND paid_amount < total_amount AND status IN ('sent', 'dp_paid')");
    const [projects, skills, messages, unread, clients, invoiceCount, revenue, outstanding, monthly, recentInvoices] = await Promise.all([
      dbQuery<CountRow[]>("SELECT COUNT(*) AS total FROM projects"),
      dbQuery<CountRow[]>("SELECT COUNT(*) AS total FROM skills"),
      dbQuery<CountRow[]>("SELECT COUNT(*) AS total FROM messages"),
      dbQuery<CountRow[]>("SELECT COUNT(*) AS total FROM messages WHERE status = 'unread'"),
      dbQuery<CountRow[]>("SELECT COUNT(*) AS total FROM clients WHERE status = 'active'"),
      dbQuery<CountRow[]>("SELECT COUNT(*) AS total FROM invoices WHERE status IN ('sent', 'dp_paid', 'paid', 'overdue')"),
      dbQuery<MoneyRow[]>("SELECT COALESCE(SUM(p.amount), 0) AS total FROM invoice_payments p JOIN invoices i ON i.id = p.invoice_id WHERE i.status <> 'cancelled'"),
      dbQuery<MoneyRow[]>("SELECT COALESCE(SUM(total_amount - paid_amount), 0) AS total FROM invoices WHERE status IN ('sent', 'dp_paid', 'overdue')"),
      dbQuery<MonthRow[]>("SELECT DATE_FORMAT(p.payment_date, '%Y-%m') AS period, COALESCE(SUM(p.amount), 0) AS revenue FROM invoice_payments p JOIN invoices i ON i.id = p.invoice_id WHERE p.payment_date >= DATE_SUB(CURDATE(), INTERVAL 5 MONTH) AND i.status <> 'cancelled' GROUP BY DATE_FORMAT(p.payment_date, '%Y-%m') ORDER BY period ASC"),
      dbQuery<RecentInvoice[]>("SELECT id, invoice_number, client_name, total_amount, paid_amount, status, issue_date, public_token FROM invoices WHERE status <> 'cancelled' ORDER BY created_at DESC LIMIT 6"),
    ]);
    const monthMap = new Map(monthly.map((row) => [row.period, Number(row.revenue) || 0]));
    const chart = monthLabels().map((month) => ({ ...month, revenue: monthMap.get(month.period) ?? 0 }));
    return {
      projects: Number(projects[0]?.total ?? 0),
      skills: Number(skills[0]?.total ?? 0),
      messages: Number(messages[0]?.total ?? 0),
      unread: Number(unread[0]?.total ?? 0),
      clients: Number(clients[0]?.total ?? 0),
      invoiceCount: Number(invoiceCount[0]?.total ?? 0),
      received: Number(revenue[0]?.total ?? 0),
      outstanding: Number(outstanding[0]?.total ?? 0),
      chart,
      recentInvoices,
      databaseReady: true,
    };
  } catch {
    return { projects: 0, skills: 0, messages: 0, unread: 0, clients: 0, invoiceCount: 0, received: 0, outstanding: 0, chart: [], recentInvoices: [], databaseReady: false };
  }
}
