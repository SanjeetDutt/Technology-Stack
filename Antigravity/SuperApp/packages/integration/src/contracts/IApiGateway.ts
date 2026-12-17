export interface IApiRequestOptions {
    headers?: Record<string, string>;
    signal?: AbortSignal;
    timeoutMs?: number;
}

export interface IApiResponse<TData> {
    status: number;
    ok: boolean;
    data: TData;
}

export interface IApiGateway {
    get<TData>(url: string, options?: IApiRequestOptions): Promise<IApiResponse<TData>>;
    post<TData, TBody = unknown>(
        url: string,
        body: TBody,
        options?: IApiRequestOptions
    ): Promise<IApiResponse<TData>>;
}
