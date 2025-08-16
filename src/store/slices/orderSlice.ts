import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { Order } from '@/types';
import { orderService } from '@/services/orderService';

interface OrderState {
  orders: Order[];
  currentOrder: Order | null;
  selectedOrder?: Order | null;
  totalPages: number;
  currentPage: number;
  loading: boolean;
  error: string | null;
}

const initialState: OrderState = {
  orders: [],
  currentOrder: null,
  selectedOrder: null,
  totalPages: 1,
  currentPage: 1,
  loading: false,
  error: null,
};

export const fetchOrders = createAsyncThunk('orders/fetchOrders', async () => {
  const response = await orderService.getOrders();
  return response.data;
});

export const fetchOrderById = createAsyncThunk(
  'orders/fetchOrderById',
  async (orderId: string) => {
    const response = await orderService.getOrderById(orderId);
    return response.data;
  }
);

export const createOrder = createAsyncThunk(
  'orders/createOrder',
  async (orderData: {
    items: { sparePartId: string; quantity: number }[];
    shippingAddress: any;
    paymentMethod: 'razorpay' | 'cod';
  }) => {
    const response = await orderService.createOrder(orderData);
    return response.data;
  }
);

export const updateOrderStatus = createAsyncThunk(
  'orders/updateOrderStatus',
  async (params: { orderId: string; status: string }) => {
    const response = await orderService.updateOrderStatus(params.orderId, params.status);
    return response.data;
  }
);

// Alias for fetchOrderById to match usage in screens
export const fetchOrderDetails = fetchOrderById;

export const cancelOrder = createAsyncThunk(
  'orders/cancelOrder',
  async (orderId: string) => {
    const response = await orderService.updateOrderStatus(orderId, 'cancelled');
    return response.data;
  }
);

export const trackOrder = createAsyncThunk(
  'orders/trackOrder',
  async (orderId: string) => {
    const response = await orderService.getOrderById(orderId);
    return response.data;
  }
);

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearCurrentOrder: (state) => {
      state.currentOrder = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.orders = action.payload.orders;
          state.totalPages = action.payload.totalPages;
          state.currentPage = action.payload.currentPage;
        }
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch orders';
      })
      .addCase(fetchOrderById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.currentOrder = action.payload;
        }
      })
      .addCase(fetchOrderById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch order';
      })
      .addCase(createOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.orders.unshift(action.payload);
          state.currentOrder = action.payload;
        }
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to create order';
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        if (action.payload) {
          const orderIndex = state.orders.findIndex(order => order.id === action.payload!.id);
          if (orderIndex !== -1) {
            state.orders[orderIndex] = action.payload;
          }
          if (state.currentOrder?.id === action.payload.id) {
            state.currentOrder = action.payload;
          }
        }
      });
  },
});

export const { clearCurrentOrder, clearError } = orderSlice.actions;
export default orderSlice.reducer;