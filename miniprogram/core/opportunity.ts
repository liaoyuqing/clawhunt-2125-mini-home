export interface OpportunityItem {
  id: string;
  title: string;
  industry: string;
  region: string;
  budget: string;
}

export function filterOpportunities(list: OpportunityItem[], keyword: string): OpportunityItem[] {
  const key = keyword.trim().toLowerCase();
  if (!key) return list;
  return list.filter((item) => {
    const haystack = (item.title + ' ' + item.industry + ' ' + item.region + ' ' + item.budget).toLowerCase();
    return haystack.indexOf(key) >= 0;
  });
}
