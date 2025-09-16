'use client';

import { BuyerHistory } from '@prisma/client';

interface HistoryItem extends BuyerHistory {
  user: {
    name: string | null;
    email: string;
  };
}

interface HistoryListProps {
  history: HistoryItem[];
}

export default function HistoryList({ history }: HistoryListProps) {
  const formatDiff = (diff: any) => {
    if (typeof diff !== 'object' || diff === null) return null;
    
    if (diff.action === 'create' || diff.action === 'created') {
      return <span className="text-green-600">Record created</span>;
    }
    
    const formatValue = (value: any) => {
      if (Array.isArray(value)) {
        return value.join(', ');
      }
      if (typeof value === 'string') {
        return value; // no quotes
      }
      if (value === null || value === undefined) {
        return '—';
      }
      return String(value);
    };
    
    return Object.entries(diff)
		.filter(([field]) => field !== 'tags')
		.map(([field, changes]: [string, any]) => {
			if (!changes || typeof changes !== 'object') return null;
			const oldVal = formatValue(changes.old);
			const newVal = formatValue(changes.new);
			return (
				<div key={field} className="text-sm">
					<span className="font-medium capitalize">{field}:</span>{' '}
					<span className="text-red-600">{oldVal}</span> →{' '}
					<span className="text-green-600">{newVal}</span>
				</div>
			);
		});
  };

  return (
    <div className="space-y-4">
      {history.map((item) => (
        <div key={item.id} className="border-l-4 border-blue-500 pl-4 py-2">
          <div className="flex justify-between items-start">
            <div>
              <p className="font-medium">
                {item.user.name || item.user.email}
              </p>
              <p className="text-sm text-gray-500">
                {new Date(item.changedAt).toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
          <div className="mt-1">
            {formatDiff(item.diff)}
            </div>
        </div>
      ))}
    </div>
  );
}