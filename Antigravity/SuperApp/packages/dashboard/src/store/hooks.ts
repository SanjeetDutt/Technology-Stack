import { useDispatch, useSelector, type TypedUseSelectorHook } from 'react-redux';
import type { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';
import type { LauncherState } from './launcher.slice';

export interface DashboardRootSlice {
    launcher: LauncherState;
}

export type DashboardDispatch = ThunkDispatch<DashboardRootSlice, unknown, UnknownAction>;

export const useAppDispatch = (): DashboardDispatch => useDispatch<DashboardDispatch>();
export const useAppSelector: TypedUseSelectorHook<DashboardRootSlice> = useSelector;
