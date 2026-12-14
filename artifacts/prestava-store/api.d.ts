import type { DataTag, DefinedInitialDataOptions, DefinedUseQueryResult, QueryClient, QueryKey, UndefinedInitialDataOptions, UseMutationOptions, UseMutationResult, UseQueryOptions, UseQueryResult } from '@tanstack/react-query';
import type { AdminLoginInput, AdminOrder, AdminOverview, AdminSession, ErrorResponse, HealthStatus, OrderConfirmation, OrderInput, OrderStatusUpdate, OrderTracking, Product, ProductInput, ProductUpdate, SettingsUpdate, StorefrontSettings, SuccessResponse, TrackOrdersParams, UploadRequest, UploadUrl } from './api.schemas';
import { customFetch } from '../custom-fetch';
import type { ErrorType, BodyType } from '../custom-fetch';
type AwaitedInput<T> = PromiseLike<T> | T;
type Awaited<O> = O extends AwaitedInput<infer T> ? T : never;
type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];
export declare const getHealthCheckUrl: () => string;
/**
 * Returns server health status
 * @summary Health check
 */
export declare const healthCheck: (options?: Parameters<typeof customFetch>[1]) => Promise<HealthStatus>;
export declare const getHealthCheckQueryKey: () => readonly ["/api/healthz"];
export declare const getHealthCheckQueryOptions: <TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export type HealthCheckQueryResult = NonNullable<Awaited<ReturnType<typeof healthCheck>>>;
export type HealthCheckQueryError = ErrorType<unknown>;
export declare function useHealthCheck<TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options: {
    query: Partial<UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>> & Pick<DefinedInitialDataOptions<Awaited<ReturnType<typeof healthCheck>>, TError, Awaited<ReturnType<typeof healthCheck>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): DefinedUseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useHealthCheck<TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>> & Pick<UndefinedInitialDataOptions<Awaited<ReturnType<typeof healthCheck>>, TError, Awaited<ReturnType<typeof healthCheck>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useHealthCheck<TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare const getGetStorefrontUrl: () => string;
/**
 * @summary Get public store settings
 */
export declare const getStorefront: (options?: Parameters<typeof customFetch>[1]) => Promise<StorefrontSettings>;
export declare const getGetStorefrontQueryKey: () => readonly ["/api/storefront"];
export declare const getGetStorefrontQueryOptions: <TData = Awaited<ReturnType<typeof getStorefront>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getStorefront>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getStorefront>>, TError, TData> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export type GetStorefrontQueryResult = NonNullable<Awaited<ReturnType<typeof getStorefront>>>;
export type GetStorefrontQueryError = ErrorType<unknown>;
export declare function useGetStorefront<TData = Awaited<ReturnType<typeof getStorefront>>, TError = ErrorType<unknown>>(options: {
    query: Partial<UseQueryOptions<Awaited<ReturnType<typeof getStorefront>>, TError, TData>> & Pick<DefinedInitialDataOptions<Awaited<ReturnType<typeof getStorefront>>, TError, Awaited<ReturnType<typeof getStorefront>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): DefinedUseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetStorefront<TData = Awaited<ReturnType<typeof getStorefront>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getStorefront>>, TError, TData>> & Pick<UndefinedInitialDataOptions<Awaited<ReturnType<typeof getStorefront>>, TError, Awaited<ReturnType<typeof getStorefront>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetStorefront<TData = Awaited<ReturnType<typeof getStorefront>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getStorefront>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare const getListProductsUrl: () => string;
/**
 * @summary List active products
 */
export declare const listProducts: (options?: Parameters<typeof customFetch>[1]) => Promise<Product[]>;
export declare const getListProductsQueryKey: () => readonly ["/api/products"];
export declare const getListProductsQueryOptions: <TData = Awaited<ReturnType<typeof listProducts>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof listProducts>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof listProducts>>, TError, TData> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export type ListProductsQueryResult = NonNullable<Awaited<ReturnType<typeof listProducts>>>;
export type ListProductsQueryError = ErrorType<unknown>;
export declare function useListProducts<TData = Awaited<ReturnType<typeof listProducts>>, TError = ErrorType<unknown>>(options: {
    query: Partial<UseQueryOptions<Awaited<ReturnType<typeof listProducts>>, TError, TData>> & Pick<DefinedInitialDataOptions<Awaited<ReturnType<typeof listProducts>>, TError, Awaited<ReturnType<typeof listProducts>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): DefinedUseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useListProducts<TData = Awaited<ReturnType<typeof listProducts>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof listProducts>>, TError, TData>> & Pick<UndefinedInitialDataOptions<Awaited<ReturnType<typeof listProducts>>, TError, Awaited<ReturnType<typeof listProducts>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useListProducts<TData = Awaited<ReturnType<typeof listProducts>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof listProducts>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare const getCreateOrderUrl: () => string;
/**
 * @summary Create a customer order
 */
export declare const createOrder: (orderInput: OrderInput, options?: Parameters<typeof customFetch>[1]) => Promise<OrderConfirmation>;
export declare const getCreateOrderMutationKey: () => readonly ["createOrder"];
export declare const getCreateOrderMutationOptions: <TError = ErrorType<ErrorResponse>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createOrder>>, TError, CreateOrderMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof createOrder>>, TError, CreateOrderMutationVariables, TContext>;
export type CreateOrderMutationResult = NonNullable<Awaited<ReturnType<typeof createOrder>>>;
export type CreateOrderMutationBody = BodyType<OrderInput>;
export type CreateOrderMutationError = ErrorType<ErrorResponse>;
export type CreateOrderMutationVariables = {
    data: BodyType<OrderInput>;
};
/**
* @summary Create a customer order
*/
export declare const useCreateOrder: <TError = ErrorType<ErrorResponse>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createOrder>>, TError, CreateOrderMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof createOrder>>, TError, CreateOrderMutationVariables, TContext>;
export declare const getTrackOrdersUrl: (params: TrackOrdersParams) => string;
/**
 * @summary Track orders by order number or phone
 */
export declare const trackOrders: (params: TrackOrdersParams, options?: Parameters<typeof customFetch>[1]) => Promise<OrderTracking[]>;
export declare const getTrackOrdersQueryKey: (params?: TrackOrdersParams) => readonly ["/api/orders/track", ...TrackOrdersParams[]];
export declare const getTrackOrdersQueryOptions: <TData = Awaited<ReturnType<typeof trackOrders>>, TError = ErrorType<ErrorResponse>>(params: TrackOrdersParams, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof trackOrders>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof trackOrders>>, TError, TData> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export type TrackOrdersQueryResult = NonNullable<Awaited<ReturnType<typeof trackOrders>>>;
export type TrackOrdersQueryError = ErrorType<ErrorResponse>;
export declare function useTrackOrders<TData = Awaited<ReturnType<typeof trackOrders>>, TError = ErrorType<ErrorResponse>>(params: TrackOrdersParams, options: {
    query: Partial<UseQueryOptions<Awaited<ReturnType<typeof trackOrders>>, TError, TData>> & Pick<DefinedInitialDataOptions<Awaited<ReturnType<typeof trackOrders>>, TError, Awaited<ReturnType<typeof trackOrders>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): DefinedUseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useTrackOrders<TData = Awaited<ReturnType<typeof trackOrders>>, TError = ErrorType<ErrorResponse>>(params: TrackOrdersParams, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof trackOrders>>, TError, TData>> & Pick<UndefinedInitialDataOptions<Awaited<ReturnType<typeof trackOrders>>, TError, Awaited<ReturnType<typeof trackOrders>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useTrackOrders<TData = Awaited<ReturnType<typeof trackOrders>>, TError = ErrorType<ErrorResponse>>(params: TrackOrdersParams, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof trackOrders>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare const getGetAdminSessionUrl: () => string;
/**
 * @summary Check admin session
 */
export declare const getAdminSession: (options?: Parameters<typeof customFetch>[1]) => Promise<AdminSession>;
export declare const getGetAdminSessionQueryKey: () => readonly ["/api/admin/session"];
export declare const getGetAdminSessionQueryOptions: <TData = Awaited<ReturnType<typeof getAdminSession>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminSession>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getAdminSession>>, TError, TData> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export type GetAdminSessionQueryResult = NonNullable<Awaited<ReturnType<typeof getAdminSession>>>;
export type GetAdminSessionQueryError = ErrorType<unknown>;
export declare function useGetAdminSession<TData = Awaited<ReturnType<typeof getAdminSession>>, TError = ErrorType<unknown>>(options: {
    query: Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminSession>>, TError, TData>> & Pick<DefinedInitialDataOptions<Awaited<ReturnType<typeof getAdminSession>>, TError, Awaited<ReturnType<typeof getAdminSession>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): DefinedUseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetAdminSession<TData = Awaited<ReturnType<typeof getAdminSession>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminSession>>, TError, TData>> & Pick<UndefinedInitialDataOptions<Awaited<ReturnType<typeof getAdminSession>>, TError, Awaited<ReturnType<typeof getAdminSession>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetAdminSession<TData = Awaited<ReturnType<typeof getAdminSession>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminSession>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare const getAdminLoginUrl: () => string;
/**
 * @summary Sign in to store administration
 */
export declare const adminLogin: (adminLoginInput: AdminLoginInput, options?: Parameters<typeof customFetch>[1]) => Promise<AdminSession>;
export declare const getAdminLoginMutationKey: () => readonly ["adminLogin"];
export declare const getAdminLoginMutationOptions: <TError = ErrorType<ErrorResponse>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof adminLogin>>, TError, AdminLoginMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof adminLogin>>, TError, AdminLoginMutationVariables, TContext>;
export type AdminLoginMutationResult = NonNullable<Awaited<ReturnType<typeof adminLogin>>>;
export type AdminLoginMutationBody = BodyType<AdminLoginInput>;
export type AdminLoginMutationError = ErrorType<ErrorResponse>;
export type AdminLoginMutationVariables = {
    data: BodyType<AdminLoginInput>;
};
/**
* @summary Sign in to store administration
*/
export declare const useAdminLogin: <TError = ErrorType<ErrorResponse>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof adminLogin>>, TError, AdminLoginMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof adminLogin>>, TError, AdminLoginMutationVariables, TContext>;
export declare const getAdminLogoutUrl: () => string;
/**
 * @summary End admin session
 */
export declare const adminLogout: (options?: Parameters<typeof customFetch>[1]) => Promise<SuccessResponse>;
export declare const getAdminLogoutMutationKey: () => readonly ["adminLogout"];
export declare const getAdminLogoutMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof adminLogout>>, TError, void, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof adminLogout>>, TError, void, TContext>;
export type AdminLogoutMutationResult = NonNullable<Awaited<ReturnType<typeof adminLogout>>>;
export type AdminLogoutMutationError = ErrorType<unknown>;
/**
* @summary End admin session
*/
export declare const useAdminLogout: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof adminLogout>>, TError, void, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof adminLogout>>, TError, void, TContext>;
export declare const getGetAdminOverviewUrl: () => string;
/**
 * @summary Get order dashboard summary
 */
export declare const getAdminOverview: (options?: Parameters<typeof customFetch>[1]) => Promise<AdminOverview>;
export declare const getGetAdminOverviewQueryKey: () => readonly ["/api/admin/overview"];
export declare const getGetAdminOverviewQueryOptions: <TData = Awaited<ReturnType<typeof getAdminOverview>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminOverview>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getAdminOverview>>, TError, TData> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export type GetAdminOverviewQueryResult = NonNullable<Awaited<ReturnType<typeof getAdminOverview>>>;
export type GetAdminOverviewQueryError = ErrorType<unknown>;
export declare function useGetAdminOverview<TData = Awaited<ReturnType<typeof getAdminOverview>>, TError = ErrorType<unknown>>(options: {
    query: Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminOverview>>, TError, TData>> & Pick<DefinedInitialDataOptions<Awaited<ReturnType<typeof getAdminOverview>>, TError, Awaited<ReturnType<typeof getAdminOverview>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): DefinedUseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetAdminOverview<TData = Awaited<ReturnType<typeof getAdminOverview>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminOverview>>, TError, TData>> & Pick<UndefinedInitialDataOptions<Awaited<ReturnType<typeof getAdminOverview>>, TError, Awaited<ReturnType<typeof getAdminOverview>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetAdminOverview<TData = Awaited<ReturnType<typeof getAdminOverview>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminOverview>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare const getListAdminOrdersUrl: () => string;
/**
 * @summary List orders for the store owner
 */
export declare const listAdminOrders: (options?: Parameters<typeof customFetch>[1]) => Promise<AdminOrder[]>;
export declare const getListAdminOrdersQueryKey: () => readonly ["/api/admin/orders"];
export declare const getListAdminOrdersQueryOptions: <TData = Awaited<ReturnType<typeof listAdminOrders>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof listAdminOrders>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof listAdminOrders>>, TError, TData> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export type ListAdminOrdersQueryResult = NonNullable<Awaited<ReturnType<typeof listAdminOrders>>>;
export type ListAdminOrdersQueryError = ErrorType<unknown>;
export declare function useListAdminOrders<TData = Awaited<ReturnType<typeof listAdminOrders>>, TError = ErrorType<unknown>>(options: {
    query: Partial<UseQueryOptions<Awaited<ReturnType<typeof listAdminOrders>>, TError, TData>> & Pick<DefinedInitialDataOptions<Awaited<ReturnType<typeof listAdminOrders>>, TError, Awaited<ReturnType<typeof listAdminOrders>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): DefinedUseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useListAdminOrders<TData = Awaited<ReturnType<typeof listAdminOrders>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof listAdminOrders>>, TError, TData>> & Pick<UndefinedInitialDataOptions<Awaited<ReturnType<typeof listAdminOrders>>, TError, Awaited<ReturnType<typeof listAdminOrders>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useListAdminOrders<TData = Awaited<ReturnType<typeof listAdminOrders>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof listAdminOrders>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare const getGetAdminOrderUrl: (orderId: number) => string;
/**
 * @summary Get an order
 */
export declare const getAdminOrder: (orderId: number, options?: Parameters<typeof customFetch>[1]) => Promise<AdminOrder>;
export declare const getGetAdminOrderQueryKey: (orderId: number) => readonly [`/api/admin/orders/${number}`];
export declare const getGetAdminOrderQueryOptions: <TData = Awaited<ReturnType<typeof getAdminOrder>>, TError = ErrorType<ErrorResponse>>(orderId: number, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminOrder>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getAdminOrder>>, TError, TData> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export type GetAdminOrderQueryResult = NonNullable<Awaited<ReturnType<typeof getAdminOrder>>>;
export type GetAdminOrderQueryError = ErrorType<ErrorResponse>;
export declare function useGetAdminOrder<TData = Awaited<ReturnType<typeof getAdminOrder>>, TError = ErrorType<ErrorResponse>>(orderId: number, options: {
    query: Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminOrder>>, TError, TData>> & Pick<DefinedInitialDataOptions<Awaited<ReturnType<typeof getAdminOrder>>, TError, Awaited<ReturnType<typeof getAdminOrder>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): DefinedUseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetAdminOrder<TData = Awaited<ReturnType<typeof getAdminOrder>>, TError = ErrorType<ErrorResponse>>(orderId: number, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminOrder>>, TError, TData>> & Pick<UndefinedInitialDataOptions<Awaited<ReturnType<typeof getAdminOrder>>, TError, Awaited<ReturnType<typeof getAdminOrder>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetAdminOrder<TData = Awaited<ReturnType<typeof getAdminOrder>>, TError = ErrorType<ErrorResponse>>(orderId: number, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminOrder>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare const getUpdateOrderStatusUrl: (orderId: number) => string;
/**
 * @summary Update an order status
 */
export declare const updateOrderStatus: (orderId: number, orderStatusUpdate: OrderStatusUpdate, options?: Parameters<typeof customFetch>[1]) => Promise<AdminOrder>;
export declare const getUpdateOrderStatusMutationKey: () => readonly ["updateOrderStatus"];
export declare const getUpdateOrderStatusMutationOptions: <TError = ErrorType<ErrorResponse>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateOrderStatus>>, TError, UpdateOrderStatusMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof updateOrderStatus>>, TError, UpdateOrderStatusMutationVariables, TContext>;
export type UpdateOrderStatusMutationResult = NonNullable<Awaited<ReturnType<typeof updateOrderStatus>>>;
export type UpdateOrderStatusMutationBody = BodyType<OrderStatusUpdate>;
export type UpdateOrderStatusMutationError = ErrorType<ErrorResponse>;
export type UpdateOrderStatusMutationVariables = {
    orderId: number;
    data: BodyType<OrderStatusUpdate>;
};
/**
* @summary Update an order status
*/
export declare const useUpdateOrderStatus: <TError = ErrorType<ErrorResponse>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateOrderStatus>>, TError, UpdateOrderStatusMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof updateOrderStatus>>, TError, UpdateOrderStatusMutationVariables, TContext>;
export declare const getGetAdminOrderReceiptUrl: (orderId: number) => string;
/**
 * @summary View a CliQ receipt
 */
export declare const getAdminOrderReceipt: (orderId: number, options?: Parameters<typeof customFetch>[1]) => Promise<Blob>;
export declare const getGetAdminOrderReceiptQueryKey: (orderId: number) => readonly [`/api/admin/orders/${number}/receipt`];
export declare const getGetAdminOrderReceiptQueryOptions: <TData = Awaited<ReturnType<typeof getAdminOrderReceipt>>, TError = ErrorType<ErrorResponse>>(orderId: number, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminOrderReceipt>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getAdminOrderReceipt>>, TError, TData> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export type GetAdminOrderReceiptQueryResult = NonNullable<Awaited<ReturnType<typeof getAdminOrderReceipt>>>;
export type GetAdminOrderReceiptQueryError = ErrorType<ErrorResponse>;
export declare function useGetAdminOrderReceipt<TData = Awaited<ReturnType<typeof getAdminOrderReceipt>>, TError = ErrorType<ErrorResponse>>(orderId: number, options: {
    query: Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminOrderReceipt>>, TError, TData>> & Pick<DefinedInitialDataOptions<Awaited<ReturnType<typeof getAdminOrderReceipt>>, TError, Awaited<ReturnType<typeof getAdminOrderReceipt>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): DefinedUseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetAdminOrderReceipt<TData = Awaited<ReturnType<typeof getAdminOrderReceipt>>, TError = ErrorType<ErrorResponse>>(orderId: number, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminOrderReceipt>>, TError, TData>> & Pick<UndefinedInitialDataOptions<Awaited<ReturnType<typeof getAdminOrderReceipt>>, TError, Awaited<ReturnType<typeof getAdminOrderReceipt>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetAdminOrderReceipt<TData = Awaited<ReturnType<typeof getAdminOrderReceipt>>, TError = ErrorType<ErrorResponse>>(orderId: number, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminOrderReceipt>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare const getListAdminProductsUrl: () => string;
/**
 * @summary List all products for editing
 */
export declare const listAdminProducts: (options?: Parameters<typeof customFetch>[1]) => Promise<Product[]>;
export declare const getListAdminProductsQueryKey: () => readonly ["/api/admin/products"];
export declare const getListAdminProductsQueryOptions: <TData = Awaited<ReturnType<typeof listAdminProducts>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof listAdminProducts>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof listAdminProducts>>, TError, TData> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export type ListAdminProductsQueryResult = NonNullable<Awaited<ReturnType<typeof listAdminProducts>>>;
export type ListAdminProductsQueryError = ErrorType<unknown>;
export declare function useListAdminProducts<TData = Awaited<ReturnType<typeof listAdminProducts>>, TError = ErrorType<unknown>>(options: {
    query: Partial<UseQueryOptions<Awaited<ReturnType<typeof listAdminProducts>>, TError, TData>> & Pick<DefinedInitialDataOptions<Awaited<ReturnType<typeof listAdminProducts>>, TError, Awaited<ReturnType<typeof listAdminProducts>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): DefinedUseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useListAdminProducts<TData = Awaited<ReturnType<typeof listAdminProducts>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof listAdminProducts>>, TError, TData>> & Pick<UndefinedInitialDataOptions<Awaited<ReturnType<typeof listAdminProducts>>, TError, Awaited<ReturnType<typeof listAdminProducts>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useListAdminProducts<TData = Awaited<ReturnType<typeof listAdminProducts>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof listAdminProducts>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare const getCreateProductUrl: () => string;
/**
 * @summary Add a product
 */
export declare const createProduct: (productInput: ProductInput, options?: Parameters<typeof customFetch>[1]) => Promise<Product>;
export declare const getCreateProductMutationKey: () => readonly ["createProduct"];
export declare const getCreateProductMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createProduct>>, TError, CreateProductMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof createProduct>>, TError, CreateProductMutationVariables, TContext>;
export type CreateProductMutationResult = NonNullable<Awaited<ReturnType<typeof createProduct>>>;
export type CreateProductMutationBody = BodyType<ProductInput>;
export type CreateProductMutationError = ErrorType<unknown>;
export type CreateProductMutationVariables = {
    data: BodyType<ProductInput>;
};
/**
* @summary Add a product
*/
export declare const useCreateProduct: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createProduct>>, TError, CreateProductMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof createProduct>>, TError, CreateProductMutationVariables, TContext>;
export declare const getUpdateProductUrl: (productId: number) => string;
/**
 * @summary Edit a product
 */
export declare const updateProduct: (productId: number, productUpdate: ProductUpdate, options?: Parameters<typeof customFetch>[1]) => Promise<Product>;
export declare const getUpdateProductMutationKey: () => readonly ["updateProduct"];
export declare const getUpdateProductMutationOptions: <TError = ErrorType<ErrorResponse>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateProduct>>, TError, UpdateProductMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof updateProduct>>, TError, UpdateProductMutationVariables, TContext>;
export type UpdateProductMutationResult = NonNullable<Awaited<ReturnType<typeof updateProduct>>>;
export type UpdateProductMutationBody = BodyType<ProductUpdate>;
export type UpdateProductMutationError = ErrorType<ErrorResponse>;
export type UpdateProductMutationVariables = {
    productId: number;
    data: BodyType<ProductUpdate>;
};
/**
* @summary Edit a product
*/
export declare const useUpdateProduct: <TError = ErrorType<ErrorResponse>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateProduct>>, TError, UpdateProductMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof updateProduct>>, TError, UpdateProductMutationVariables, TContext>;
export declare const getDeleteProductUrl: (productId: number) => string;
/**
 * @summary Delete a product
 */
export declare const deleteProduct: (productId: number, options?: Parameters<typeof customFetch>[1]) => Promise<SuccessResponse>;
export declare const getDeleteProductMutationKey: () => readonly ["deleteProduct"];
export declare const getDeleteProductMutationOptions: <TError = ErrorType<ErrorResponse>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deleteProduct>>, TError, DeleteProductMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof deleteProduct>>, TError, DeleteProductMutationVariables, TContext>;
export type DeleteProductMutationResult = NonNullable<Awaited<ReturnType<typeof deleteProduct>>>;
export type DeleteProductMutationError = ErrorType<ErrorResponse>;
export type DeleteProductMutationVariables = {
    productId: number;
};
/**
* @summary Delete a product
*/
export declare const useDeleteProduct: <TError = ErrorType<ErrorResponse>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deleteProduct>>, TError, DeleteProductMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof deleteProduct>>, TError, DeleteProductMutationVariables, TContext>;
export declare const getGetAdminSettingsUrl: () => string;
/**
 * @summary Get store settings
 */
export declare const getAdminSettings: (options?: Parameters<typeof customFetch>[1]) => Promise<StorefrontSettings>;
export declare const getGetAdminSettingsQueryKey: () => readonly ["/api/admin/settings"];
export declare const getGetAdminSettingsQueryOptions: <TData = Awaited<ReturnType<typeof getAdminSettings>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminSettings>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getAdminSettings>>, TError, TData> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export type GetAdminSettingsQueryResult = NonNullable<Awaited<ReturnType<typeof getAdminSettings>>>;
export type GetAdminSettingsQueryError = ErrorType<unknown>;
export declare function useGetAdminSettings<TData = Awaited<ReturnType<typeof getAdminSettings>>, TError = ErrorType<unknown>>(options: {
    query: Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminSettings>>, TError, TData>> & Pick<DefinedInitialDataOptions<Awaited<ReturnType<typeof getAdminSettings>>, TError, Awaited<ReturnType<typeof getAdminSettings>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): DefinedUseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetAdminSettings<TData = Awaited<ReturnType<typeof getAdminSettings>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminSettings>>, TError, TData>> & Pick<UndefinedInitialDataOptions<Awaited<ReturnType<typeof getAdminSettings>>, TError, Awaited<ReturnType<typeof getAdminSettings>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetAdminSettings<TData = Awaited<ReturnType<typeof getAdminSettings>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminSettings>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare const getUpdateAdminSettingsUrl: () => string;
/**
 * @summary Update contact, CliQ, and appearance settings
 */
export declare const updateAdminSettings: (settingsUpdate: SettingsUpdate, options?: Parameters<typeof customFetch>[1]) => Promise<StorefrontSettings>;
export declare const getUpdateAdminSettingsMutationKey: () => readonly ["updateAdminSettings"];
export declare const getUpdateAdminSettingsMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateAdminSettings>>, TError, UpdateAdminSettingsMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof updateAdminSettings>>, TError, UpdateAdminSettingsMutationVariables, TContext>;
export type UpdateAdminSettingsMutationResult = NonNullable<Awaited<ReturnType<typeof updateAdminSettings>>>;
export type UpdateAdminSettingsMutationBody = BodyType<SettingsUpdate>;
export type UpdateAdminSettingsMutationError = ErrorType<unknown>;
export type UpdateAdminSettingsMutationVariables = {
    data: BodyType<SettingsUpdate>;
};
/**
* @summary Update contact, CliQ, and appearance settings
*/
export declare const useUpdateAdminSettings: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateAdminSettings>>, TError, UpdateAdminSettingsMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof updateAdminSettings>>, TError, UpdateAdminSettingsMutationVariables, TContext>;
export declare const getRequestAdminUploadUrlUrl: () => string;
/**
 * @summary Request a product or background image upload URL
 */
export declare const requestAdminUploadUrl: (uploadRequest: UploadRequest, options?: Parameters<typeof customFetch>[1]) => Promise<UploadUrl>;
export declare const getRequestAdminUploadUrlMutationKey: () => readonly ["requestAdminUploadUrl"];
export declare const getRequestAdminUploadUrlMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof requestAdminUploadUrl>>, TError, RequestAdminUploadUrlMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof requestAdminUploadUrl>>, TError, RequestAdminUploadUrlMutationVariables, TContext>;
export type RequestAdminUploadUrlMutationResult = NonNullable<Awaited<ReturnType<typeof requestAdminUploadUrl>>>;
export type RequestAdminUploadUrlMutationBody = BodyType<UploadRequest>;
export type RequestAdminUploadUrlMutationError = ErrorType<unknown>;
export type RequestAdminUploadUrlMutationVariables = {
    data: BodyType<UploadRequest>;
};
/**
* @summary Request a product or background image upload URL
*/
export declare const useRequestAdminUploadUrl: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof requestAdminUploadUrl>>, TError, RequestAdminUploadUrlMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof requestAdminUploadUrl>>, TError, RequestAdminUploadUrlMutationVariables, TContext>;
export declare const getRequestReceiptUploadUrlUrl: () => string;
/**
 * @summary Request an order receipt upload URL
 */
export declare const requestReceiptUploadUrl: (uploadRequest: UploadRequest, options?: Parameters<typeof customFetch>[1]) => Promise<UploadUrl>;
export declare const getRequestReceiptUploadUrlMutationKey: () => readonly ["requestReceiptUploadUrl"];
export declare const getRequestReceiptUploadUrlMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof requestReceiptUploadUrl>>, TError, RequestReceiptUploadUrlMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof requestReceiptUploadUrl>>, TError, RequestReceiptUploadUrlMutationVariables, TContext>;
export type RequestReceiptUploadUrlMutationResult = NonNullable<Awaited<ReturnType<typeof requestReceiptUploadUrl>>>;
export type RequestReceiptUploadUrlMutationBody = BodyType<UploadRequest>;
export type RequestReceiptUploadUrlMutationError = ErrorType<unknown>;
export type RequestReceiptUploadUrlMutationVariables = {
    data: BodyType<UploadRequest>;
};
/**
* @summary Request an order receipt upload URL
*/
export declare const useRequestReceiptUploadUrl: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof requestReceiptUploadUrl>>, TError, RequestReceiptUploadUrlMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof requestReceiptUploadUrl>>, TError, RequestReceiptUploadUrlMutationVariables, TContext>;
export {};
//# sourceMappingURL=api.d.ts.map