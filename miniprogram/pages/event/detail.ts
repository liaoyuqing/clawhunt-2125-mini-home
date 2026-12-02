interface EventDetailData {
  id: string;
}

interface EventDetailCustom {
  onLoad: (query: Record<string, string | undefined>) => void;
}

Page<EventDetailData, EventDetailCustom>({
  data: {
    id: '',
  },

  onLoad(query: Record<string, string | undefined>) {
    this.setData({ id: (query && query.id) || '' });
  },
});
