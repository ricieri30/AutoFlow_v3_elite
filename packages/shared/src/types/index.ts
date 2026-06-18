/** Corpo padrao de erro da API (contrato do blueprint, secao 5). */
export interface ApiErrorBody {
  error: string;
  code: string;
  requestId: string;
}

/** Envelope de resposta paginada. */
export interface Paginated<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  pages: number;
}

/** Status da conexao do WhatsApp (gateway). */
export interface WhatsAppStatus {
  status: 'connected' | 'disconnected';
  hasQr: boolean;
}
