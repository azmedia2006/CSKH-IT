import { api } from './api';
import { Ticket, DashboardStats } from '../types/ticket';

export const ticketApi = {
  getTickets: async (skip = 0, limit = 100): Promise<Ticket[]> => {
    const response = await api.get('/tickets/', { params: { skip, limit } });
    return response.data;
  },
  
  getTicket: async (id: string): Promise<Ticket> => {
    const response = await api.get(`/tickets/${id}`);
    return response.data;
  },

  createTicket: async (data: Partial<Ticket>): Promise<Ticket> => {
    const response = await api.post('/tickets/', data);
    return response.data;
  },

  updateTicket: async (id: string, data: Partial<Ticket>): Promise<Ticket> => {
    const response = await api.put(`/tickets/${id}`, data);
    return response.data;
  },

  getDashboardStats: async (): Promise<DashboardStats> => {
    const response = await api.get('/dashboard/stats');
    return response.data;
  },

  getKpi: async () => {
    const response = await api.get('/reports/kpi');
    return response.data;
  },

  getChartData: async () => {
    const response = await api.get('/reports/chart-data');
    return response.data;
  },

  classifyTicket: async (id: string, description: string) => {
    const response = await api.post(`/tickets/${id}/classify`, { description });
    return response.data;
  },

  suggestReply: async (id: string, ticket_context: string) => {
    const response = await api.post(`/tickets/${id}/suggest-reply`, { ticket_context });
    return response.data;
  },

  summarizeHistory: async (id: string, comments: string[]) => {
    const response = await api.post(`/tickets/${id}/summarize`, { comments });
    return response.data;
  },

  getComments: async (id: string) => {
    const response = await api.get(`/tickets/${id}/comments`);
    return response.data;
  },

  addComment: async (id: string, content: string, is_internal = false) => {
    const response = await api.post(`/tickets/${id}/comments`, {
      content,
      is_internal
    });
    return response.data;
  },

  deleteTicket: async (id: string) => {
    const response = await api.delete(`/tickets/${id}`);
    return response.data;
  }
};
