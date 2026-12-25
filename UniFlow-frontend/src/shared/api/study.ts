import { apiRequest } from './client';

type Capabilities = {
  accepting_requests: boolean;
  features: { id: string; enabled: boolean; available: boolean }[];
  limits: {
    max_materials_per_job: number;
    max_document_bytes: number;
    max_image_bytes: number;
    max_media_bytes: number;
    pdf_max_pages: number;
  };
};

export type StudyJob = {
  status: 'queued' | 'running' | 'cancel_requested' | 'succeeded' | 'partial' | 'cancelled' | 'failed';
  progress?: { materials_completed: number; materials_total: number };
  summary_markdown?: string;
};

export async function prepareSummary(token: string, files: File[], signal: AbortSignal, report: (text: string) => void) {
  const { features, limits, accepting_requests } = await apiRequest<Capabilities>('/study/v1/capabilities', { token, signal });
  const available = (id: string) => features.some((item) => item.id === id && item.enabled && item.available);
  if (!accepting_requests || !available('own_materials')) throw new Error('Сервис пока не принимает материалы.');
  if (files.length > limits.max_materials_per_job) throw new Error(`Выберите до ${limits.max_materials_per_job} файлов.`);
  const formats = [
    { extensions: ['pdf', 'txt', 'docx', 'xlsx'], max: limits.max_document_bytes },
    { extensions: ['png', 'jpg', 'jpeg', 'webp'], max: limits.max_image_bytes, feature: 'vision_preparation' },
    { extensions: ['wav', 'mp3', 'm4a', 'ogg', 'flac'], max: limits.max_media_bytes, feature: 'audio_transcription' },
    { extensions: ['mp4', 'mkv', 'mov', 'webm'], max: limits.max_media_bytes, feature: 'video_audio_transcription' },
  ];
  for (const file of files) {
    const extension = file.name.split('.').pop()?.toLowerCase() || '';
    const format = formats.find(({ extensions }) => extensions.includes(extension));
    if (!format || (format.feature && !available(format.feature))) throw new Error(`Формат недоступен — ${file.name}`);
    if (file.size > format.max) throw new Error(`${file.name} превышает лимит ${format.max / 1e6} МБ.`);
  }

  const ids = new Set<string>();
  for (const [index, file] of files.entries()) {
    report(`Загружаю файл ${index + 1} из ${files.length}…`);
    const body = new FormData();
    body.append('file', file);
    const result = await apiRequest<{ material_id: string }>('/study/v1/materials', { token, signal, method: 'POST', body });
    ids.add(result.material_id);
  }
  report('Создаю задание…');
  const result = await apiRequest<{ job_id: string }>('/study/v1/summaries', {
    token, signal, method: 'POST', idempotencyKey: crypto.randomUUID(), body: { material_ids: [...ids] },
  });
  return result.job_id;
}

export function getSummary(token: string, id: string, signal: AbortSignal) {
  return apiRequest<StudyJob>(`/study/v1/summaries/${id}`, { token, signal });
}

export function cancelSummary(token: string, id: string, signal: AbortSignal) {
  return apiRequest(`/study/v1/summaries/${id}/cancel`, { token, signal, method: 'POST' });
}
