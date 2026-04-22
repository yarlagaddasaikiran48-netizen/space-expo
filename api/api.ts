import { HYDRATE } from 'next-redux-wrapper'
import type { Action, PayloadAction } from '@reduxjs/toolkit'
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

import { RootState } from './store'
import { ApiNasaResponse, AsteroidData } from './types'


const isHydrateAction = (action: Action): action is PayloadAction<RootState> => action.type === HYDRATE

const API_URL = 'https://api.nasa.gov/neo/rest/v1/'
type DateRangeInput = string | { startDate: string; endDate?: string }

export const API = createApi({
    baseQuery: fetchBaseQuery({
        baseUrl: API_URL
    }),
    endpoints: (builder) => ({
        getAsteroidsList: builder.mutation<ApiNasaResponse, DateRangeInput>({
            query: (input) => {
                const startDate = typeof input === 'string' ? input : input.startDate
                const endDate = typeof input === 'string' ? input : input.endDate ?? input.startDate
                return `feed?api_key=${process.env.NEXT_PUBLIC_API_KEY}&start_date=${startDate}&end_date=${endDate}`
            }
        }),
        getAsteroidData: builder.mutation<AsteroidData, number>({
            query: (id) => `neo/${id}?api_key=${process.env.NEXT_PUBLIC_API_KEY}`
        })
    }),
    extractRehydrationInfo(action, { reducerPath }): any {
        if (isHydrateAction(action)) {
            return action.payload[reducerPath]
        }
    },
    reducerPath: 'api',
    tagTypes: []
})

export default API
