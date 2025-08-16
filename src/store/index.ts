import { configureStore } from '@reduxjs/toolkit';
import authSlice from './slices/authSlice';
import catalogSlice from './slices/catalogSlice';
import cartSlice from './slices/cartSlice';
import orderSlice from './slices/orderSlice';
import uiSlice from './slices/uiSlice';
import vehicleSlice from './slices/vehicleSlice';

export const store = configureStore({
  reducer: {
    auth: authSlice,
    catalog: catalogSlice,
    cart: cartSlice,
    orders: orderSlice,
    ui: uiSlice,
    vehicle: vehicleSlice,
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