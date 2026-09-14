export enum Priority {
  P1 = 'P1',
  P2 = 'P2',
  P3 = 'P3',
  P4 = 'P4',
}

export enum TicketStatus {
  NEW = 'NEW',
  PROCESSING = 'PROCESSING',
  WAITING_CUSTOMER = 'WAITING_CUSTOMER',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED',
}

export interface Ticket {
  id: string;
  ticket_code: string;
  title: string;
  description: string;
  category_id: string;
  category_name?: string;
  requester_name?: string;
  priority: Priority;
  ai_suggested_priority?: Priority;
  ai_confidence_score?: number;
  status: TicketStatus;
  requester_id: string;
  assigned_agent_id?: string;
  assigned_agent_name?: string | null;
  first_response_due_at?: string;
  first_responded_at?: string;
  resolution_due_at?: string;
  resolved_at?: string;
  closed_at?: string;
  is_escalated?: boolean;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  new_tickets: number;
  processing_tickets: number;
  sla_warning_tickets: number;
  sla_overdue_tickets: number;
}
