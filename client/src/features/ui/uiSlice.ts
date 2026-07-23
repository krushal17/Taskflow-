import { createSlice } from '@reduxjs/toolkit';

interface UiState {
  darkMode: boolean;
  boardView: boolean;
}

function getInitialDarkMode(): boolean {
  const stored = localStorage.getItem('darkMode');
  if (stored !== null) {
    return stored === 'true';
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

const initialState: UiState = {
  darkMode: getInitialDarkMode(),
  boardView: localStorage.getItem('boardView') === 'true',
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleDarkMode(state) {
      state.darkMode = !state.darkMode;
      localStorage.setItem('darkMode', String(state.darkMode));
    },
    toggleBoardView(state) {
      state.boardView = !state.boardView;
      localStorage.setItem('boardView', String(state.boardView));
    },
  },
});

export const { toggleDarkMode, toggleBoardView } = uiSlice.actions;
export default uiSlice.reducer;
