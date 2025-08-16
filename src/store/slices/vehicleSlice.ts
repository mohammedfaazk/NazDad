import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

export interface Vehicle {
  id: string;
  year: number;
  make: string;
  model: string;
  engine?: string;
  trim?: string;
}

export interface Make {
  id: string;
  name: string;
  logo?: string;
}

export interface Model {
  id: string;
  name: string;
  makeId: string;
  year: number;
  engines?: string[];
  trims?: string[];
}

interface VehicleState {
  years: number[];
  makes: Make[];
  models: Model[];
  selectedYear: number | null;
  selectedMake: Make | null;
  selectedModel: Model | null;
  selectedVehicle: Vehicle | null;
  recentVehicles: Vehicle[];
  loading: {
    years: boolean;
    makes: boolean;
    models: boolean;
  };
  error: string | null;
}

const initialState: VehicleState = {
  years: [],
  makes: [],
  models: [],
  selectedYear: null,
  selectedMake: null,
  selectedModel: null,
  selectedVehicle: null,
  recentVehicles: [],
  loading: {
    years: false,
    makes: false,
    models: false,
  },
  error: null,
};

// Async thunks for API calls
export const fetchYears = createAsyncThunk(
  'vehicle/fetchYears',
  async () => {
    // Mock API call - replace with actual API
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let year = currentYear; year >= 1990; year--) {
      years.push(year);
    }
    return years;
  }
);

export const fetchMakes = createAsyncThunk(
  'vehicle/fetchMakes',
  async (year: number) => {
    // Mock API call - replace with actual API
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Mock data - replace with actual API response
    const mockMakes: Make[] = [
      { id: '1', name: 'Maruti Suzuki', logo: 'maruti-logo.png' },
      { id: '2', name: 'Hyundai', logo: 'hyundai-logo.png' },
      { id: '3', name: 'Tata', logo: 'tata-logo.png' },
      { id: '4', name: 'Mahindra', logo: 'mahindra-logo.png' },
      { id: '5', name: 'Honda', logo: 'honda-logo.png' },
      { id: '6', name: 'Toyota', logo: 'toyota-logo.png' },
      { id: '7', name: 'Kia', logo: 'kia-logo.png' },
      { id: '8', name: 'MG', logo: 'mg-logo.png' },
      { id: '9', name: 'Skoda', logo: 'skoda-logo.png' },
      { id: '10', name: 'Volkswagen', logo: 'vw-logo.png' },
      { id: '11', name: 'Renault', logo: 'renault-logo.png' },
      { id: '12', name: 'Nissan', logo: 'nissan-logo.png' },
      { id: '13', name: 'Ford', logo: 'ford-logo.png' },
      { id: '14', name: 'Jeep', logo: 'jeep-logo.png' },
      { id: '15', name: 'BMW', logo: 'bmw-logo.png' },
      { id: '16', name: 'Mercedes-Benz', logo: 'mercedes-logo.png' },
      { id: '17', name: 'Audi', logo: 'audi-logo.png' },
    ];
    
    return mockMakes;
  }
);

export const fetchModels = createAsyncThunk(
  'vehicle/fetchModels',
  async (params: { year: number; makeId: string }) => {
    // Mock API call - replace with actual API
    await new Promise(resolve => setTimeout(resolve, 600));
    
    // Mock data based on make - replace with actual API response
    const mockModelsMap: { [key: string]: Model[] } = {
      '1': [ // Maruti Suzuki
        { id: '1-1', name: 'Swift', makeId: '1', year: params.year, engines: ['1.2L Petrol'], trims: ['LXi', 'VXi', 'ZXi'] },
        { id: '1-2', name: 'Baleno', makeId: '1', year: params.year, engines: ['1.2L Petrol'], trims: ['Sigma', 'Delta', 'Zeta'] },
        { id: '1-3', name: 'Alto', makeId: '1', year: params.year, engines: ['0.8L Petrol'], trims: ['Std', 'LX', 'VX'] },
        { id: '1-4', name: 'Wagon R', makeId: '1', year: params.year, engines: ['1.0L Petrol', '1.2L Petrol'] },
        { id: '1-5', name: 'Vitara Brezza', makeId: '1', year: params.year, engines: ['1.5L Petrol'] },
        { id: '1-6', name: 'Ertiga', makeId: '1', year: params.year, engines: ['1.5L Petrol'] },
        { id: '1-7', name: 'Dzire', makeId: '1', year: params.year, engines: ['1.2L Petrol'] },
      ],
      '2': [ // Hyundai
        { id: '2-1', name: 'i20', makeId: '2', year: params.year, engines: ['1.2L Petrol', '1.5L Diesel'] },
        { id: '2-2', name: 'Creta', makeId: '2', year: params.year, engines: ['1.5L Petrol', '1.5L Diesel'] },
        { id: '2-3', name: 'Verna', makeId: '2', year: params.year, engines: ['1.5L Petrol', '1.5L Diesel'] },
        { id: '2-4', name: 'Venue', makeId: '2', year: params.year, engines: ['1.0L Turbo Petrol', '1.2L Petrol'] },
        { id: '2-5', name: 'Santro', makeId: '2', year: params.year, engines: ['1.1L Petrol'] },
        { id: '2-6', name: 'Grand i10 NIOS', makeId: '2', year: params.year, engines: ['1.2L Petrol'] },
      ],
      '3': [ // Tata
        { id: '3-1', name: 'Nexon', makeId: '3', year: params.year, engines: ['1.2L Turbo Petrol', '1.5L Diesel'] },
        { id: '3-2', name: 'Harrier', makeId: '3', year: params.year, engines: ['2.0L Diesel'] },
        { id: '3-3', name: 'Safari', makeId: '3', year: params.year, engines: ['2.0L Diesel'] },
        { id: '3-4', name: 'Altroz', makeId: '3', year: params.year, engines: ['1.2L Petrol', '1.5L Diesel'] },
        { id: '3-5', name: 'Tiago', makeId: '3', year: params.year, engines: ['1.2L Petrol'] },
        { id: '3-6', name: 'Tigor', makeId: '3', year: params.year, engines: ['1.2L Petrol'] },
      ],
    };
    
    return mockModelsMap[params.makeId] || [];
  }
);

export const fetchVehicleDetails = createAsyncThunk(
  'vehicle/fetchVehicleDetails',
  async (vehicleId: string) => {
    // Mock API call - replace with actual API
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Mock vehicle details - replace with actual API response
    return {
      id: vehicleId,
      year: 2023,
      make: 'Maruti Suzuki',
      model: 'Swift',
      engine: '1.2L Petrol',
      trim: 'ZXi',
    };
  }
);

const vehicleSlice = createSlice({
  name: 'vehicle',
  initialState,
  reducers: {
    setSelectedYear: (state, action: PayloadAction<number>) => {
      state.selectedYear = action.payload;
      state.selectedMake = null;
      state.selectedModel = null;
      state.selectedVehicle = null;
      state.makes = [];
      state.models = [];
      state.error = null;
    },
    
    setSelectedMake: (state, action: PayloadAction<Make | null>) => {
      state.selectedMake = action.payload;
      state.selectedModel = null;
      state.selectedVehicle = null;
      state.models = [];
      state.error = null;
    },
    
    setSelectedModel: (state, action: PayloadAction<Model | null>) => {
      state.selectedModel = action.payload;
      if (action.payload && state.selectedYear && state.selectedMake) {
        state.selectedVehicle = {
          id: action.payload.id,
          year: state.selectedYear,
          make: state.selectedMake.name,
          model: action.payload.name,
        };
      } else {
        state.selectedVehicle = null;
      }
      state.error = null;
    },
    
    setSelectedVehicle: (state, action: PayloadAction<Vehicle | null>) => {
      state.selectedVehicle = action.payload;
      if (action.payload) {
        // Add to recent vehicles (max 5)
        state.recentVehicles = [
          action.payload,
          ...state.recentVehicles.filter(v => v.id !== action.payload!.id)
        ].slice(0, 5);
      }
    },
    
    clearSelection: (state) => {
      state.selectedYear = null;
      state.selectedMake = null;
      state.selectedModel = null;
      state.selectedVehicle = null;
      state.makes = [];
      state.models = [];
      state.error = null;
    },
    
    clearError: (state) => {
      state.error = null;
    },
    
    addRecentVehicle: (state, action: PayloadAction<Vehicle>) => {
      state.recentVehicles = [
        action.payload,
        ...state.recentVehicles.filter(v => v.id !== action.payload.id)
      ].slice(0, 5);
    },
    
    removeRecentVehicle: (state, action: PayloadAction<string>) => {
      state.recentVehicles = state.recentVehicles.filter(v => v.id !== action.payload);
    },
  },
  
  extraReducers: (builder) => {
    // Fetch years
    builder
      .addCase(fetchYears.pending, (state) => {
        state.loading.years = true;
        state.error = null;
      })
      .addCase(fetchYears.fulfilled, (state, action) => {
        state.loading.years = false;
        state.years = action.payload;
      })
      .addCase(fetchYears.rejected, (state, action) => {
        state.loading.years = false;
        state.error = action.error.message || 'Failed to fetch years';
      });
    
    // Fetch makes
    builder
      .addCase(fetchMakes.pending, (state) => {
        state.loading.makes = true;
        state.error = null;
      })
      .addCase(fetchMakes.fulfilled, (state, action) => {
        state.loading.makes = false;
        state.makes = action.payload;
      })
      .addCase(fetchMakes.rejected, (state, action) => {
        state.loading.makes = false;
        state.error = action.error.message || 'Failed to fetch makes';
      });
    
    // Fetch models
    builder
      .addCase(fetchModels.pending, (state) => {
        state.loading.models = true;
        state.error = null;
      })
      .addCase(fetchModels.fulfilled, (state, action) => {
        state.loading.models = false;
        state.models = action.payload;
      })
      .addCase(fetchModels.rejected, (state, action) => {
        state.loading.models = false;
        state.error = action.error.message || 'Failed to fetch models';
      });
    
    // Fetch vehicle details
    builder
      .addCase(fetchVehicleDetails.fulfilled, (state, action) => {
        state.selectedVehicle = action.payload;
      });
  },
});

export const {
  setSelectedYear,
  setSelectedMake,
  setSelectedModel,
  setSelectedVehicle,
  clearSelection,
  clearError,
  addRecentVehicle,
  removeRecentVehicle,
} = vehicleSlice.actions;

export default vehicleSlice.reducer;