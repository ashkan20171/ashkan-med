import React from 'react';
import { Search } from 'lucide-react';

export default function EmptyState({ title = 'موردی پیدا نشد', description = 'عبارت جستجو یا فیلترها را تغییر دهید.', action }) {
  return <div className="empty-state"><span className="empty-state-icon"><Search size={22}/></span><h3>{title}</h3><p>{description}</p>{action}</div>;
}
