import { api } from './api';

export interface Article {
  id: number | string;
  category: string;
  categoryLabel: string;
  title: string;
  desc: string;
  views: string;
  time: string;
  badge?: string;
  content: string;
  steps: string[];
  isCustom?: boolean;
}

export interface FAQItem {
  id: string;
  category: string;
  categoryLabel: string;
  question: string;
  answer: string;
  detailedSteps: string[];
  tips: string[];
  views: number;
  initialLikes: number;
  initialDislikes: number;
  updatedAt: string;
  tags: string[];
  priorityLevel: string;
}

export const knowledgeApi = {
  getArticles: async (): Promise<Article[]> => {
    const response = await api.get('/knowledge/articles');
    return response.data;
  },

  getArticleDetail: async (id: number | string): Promise<Article> => {
    const response = await api.get(`/knowledge/articles/${id}`);
    return response.data;
  },

  getFaqs: async (): Promise<FAQItem[]> => {
    const response = await api.get('/knowledge/faqs');
    return response.data;
  }
};