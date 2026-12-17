import type { IApiGateway, IApiRequestOptions, IApiResponse } from '../contracts/IApiGateway';

export class HttpApiGateway implements IApiGateway {
    public async get<TData>(
        url: string,
        options?: IApiRequestOptions
    ): Promise<IApiResponse<TData>> {
        return this.request<TData>('GET', url, undefined, options);
    }

    public async post<TData, TBody = unknown>(
        url: string,
        body: TBody,
        options?: IApiRequestOptions
    ): Promise<IApiResponse<TData>> {
        return this.request<TData>('POST', url, body, options);
    }

    private async request<TData>(
        method: 'GET' | 'POST',
        url: string,
        body?: unknown,
        options?: IApiRequestOptions
    ): Promise<IApiResponse<TData>> {
        const controller = new AbortController();
        const timeoutId =
            options?.timeoutMs !== undefined
                ? setTimeout(() => controller.abort(), options.timeoutMs)
                : undefined;

        try {
            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    ...(options?.headers ?? {}),
                },
                body: body !== undefined ? JSON.stringify(body) : undefined,
                signal: options?.signal ?? controller.signal,
            });
            const data = (await response.json()) as TData;
            return {
                status: response.status,
                ok: response.ok,
                data,
            };
        } finally {
            if (timeoutId !== undefined) {
                clearTimeout(timeoutId);
            }
        }
    }
}
