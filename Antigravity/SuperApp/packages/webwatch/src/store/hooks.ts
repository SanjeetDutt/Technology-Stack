import { useDispatch, useSelector, type TypedUseSelectorHook } from 'react-redux';
import type { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';
import type { WebWatchState } from './webwatch.slice';

export interface WebWatchRootSlice {
    webwatch: WebWatchState;
}

export type WebWatchDispatch = ThunkDispatch<WebWatchRootSlice, unknown, UnknownAction>;

export const useAppDispatch = (): WebWatchDispatch => useDispatch<WebWatchDispatch>();
export const useAppSelector: TypedUseSelectorHook<WebWatchRootSlice> = useSelector;
