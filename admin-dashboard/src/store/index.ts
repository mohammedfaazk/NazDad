import { configureStore } from '@reduxjs/toolkit';
import authSlice from './slices/authSlice';
import dashboardSlice from './slices/dashboardSlice';
import brandsSlice from './slices/brandsSlice';
import sparePartsSlice from './slices/sparePartsSlice';
import ordersSlice from './slices/ordersSlice';
import usersSlice from './slices/usersSlice';
import uiSlice from './slices/uiSlice';

export const store = configureStore({
  reducer: {
    auth: authSlice,
    dashboard: dashboardSlice,
    brands: brandsSlice,
    spareParts: sparePartsSlice,
    orders: ordersSlice,
    users: usersSlice,
    ui: uiSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;