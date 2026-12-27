import type { AssistantChatResponse } from '../../../shared/api';

export function AssistantResources({ reply }: { reply: AssistantChatResponse }) {
  const seen = new Set<string>();
  const resources = [];

  for (const group of ['sources', 'results'] as const) {
    for (const item of reply[group]) {
      if (seen.has(item.resource_id)) continue;
      seen.add(item.resource_id);
      resources.push(
        <a className="ai-result" key={item.resource_id} href={item.url} target="_blank" rel="noopener noreferrer">
          <strong>{group === 'sources' && 'Источник: '}{item.title}</strong>
          <span>{item.url}</span>
        </a>
      );
    }
  }

  return <>{resources}</>;
}
