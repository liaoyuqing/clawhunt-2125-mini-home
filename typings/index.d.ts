interface IAppOption {
  globalData: {
    pendingSearchFocus: boolean;
    verified: boolean;
  };
  onLaunch?: () => void;
}
