import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UIState {
  theme: 'light' | 'dark';
  language: 'en' | 'hi' | 'ta';
  isLoading: boolean;
  notifications: Notification[];
  notificationSettings: {
    push: boolean;
    email: boolean;
    orders: boolean;
    promotions: boolean;
  };
  modals: {
    filterModal: boolean;
    cartModal: boolean;
    loginModal: boolean;
  };
  searchQuery: string;
  recentSearches: string[];
}

interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

const initialState: UIState = {
  theme: 'light',
  language: 'en',
  isLoading: false,
  notifications: [],
  notificationSettings: {
    push: true,
    email: true,
    orders: true,
    promotions: false,
  },
  modals: {
    filterModal: false,
    cartModal: false,
    loginModal: false,
  },
  searchQuery: '',
  recentSearches: [],
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<'light' | 'dark'>) => {
      state.theme = action.payload;
    },
    setLanguage: (state, action: PayloadAction<'en' | 'hi' | 'ta'>) => {
      state.language = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    addNotification: (state, action: PayloadAction<Omit<Notification, 'id' | 'timestamp' | 'read'>>) => {
      const notification: Notification = {
        ...action.payload,
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        read: false,
      };
      state.notifications.unshift(notification);
    },
    markNotificationAsRead: (state, action: PayloadAction<string>) => {
      const notification = state.notifications.find(n => n.id === action.payload);
      if (notification) {
        notification.read = true;
      }
    },
    removeNotification: (state, action: PayloadAction<string>) => {
      state.notifications = state.notifications.filter(n => n.id !== action.payload);
    },
    clearAllNotifications: (state) => {
      state.notifications = [];
    },
    toggleModal: (state, action: PayloadAction<keyof UIState['modals']>) => {
      state.modals[action.payload] = !state.modals[action.payload];
    },
    setModalOpen: (state, action: PayloadAction<{ modal: keyof UIState['modals']; open: boolean }>) => {
      state.modals[action.payload.modal] = action.payload.open;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    addRecentSearch: (state, action: PayloadAction<string>) => {
      const query = action.payload.trim();
      if (query && !state.recentSearches.includes(query)) {
        state.recentSearches.unshift(query);
        if (state.recentSearches.length > 10) {
          state.recentSearches = state.recentSearches.slice(0, 10);
        }
      }
    },
    clearRecentSearches: (state) => {
      state.recentSearches = [];
    },
    setNotificationSettings: (state, action: PayloadAction<Partial<UIState['notificationSettings']>>) => {
      state.notificationSettings = { ...state.notificationSettings, ...action.payload };
    },
  },
});

export const {
  setTheme,
  setLanguage,
  setLoading,
  addNotification,
  markNotificationAsRead,
  removeNotification,
  clearAllNotifications,
  toggleModal,
  setModalOpen,
  setSearchQuery,
  addRecentSearch,
  clearRecentSearches,
  setNotificationSettings,
} = uiSlice.actions;

export default uiSlice.reducer;