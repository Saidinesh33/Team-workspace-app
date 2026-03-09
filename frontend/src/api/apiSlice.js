import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api',
    credentials: 'include',
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('token');
      if (token) headers.set('authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ['User', 'Workspace', 'Channel', 'Message', 'Task', 'Notification'],
  endpoints: (builder) => ({
    // ── Auth ─────────────────────────────────────────────────────────────────
    register: builder.mutation({
      query: (data) => ({ url: '/auth/register', method: 'POST', body: data }),
    }),
    login: builder.mutation({
      query: (data) => ({ url: '/auth/login', method: 'POST', body: data }),
      invalidatesTags: ['User'],
    }),
    logout: builder.mutation({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
      invalidatesTags: ['User'],
    }),
    getMe: builder.query({
      query: () => '/auth/me',
      providesTags: ['User'],
    }),
    verifyEmail: builder.mutation({
      query: (data) => ({ url: '/auth/verify-email', method: 'POST', body: data }),
    }),
    forgotPassword: builder.mutation({
      query: (data) => ({ url: '/auth/forgot-password', method: 'POST', body: data }),
    }),
    resetPassword: builder.mutation({
      query: (data) => ({ url: '/auth/reset-password', method: 'POST', body: data }),
    }),

    // ── Workspaces ───────────────────────────────────────────────────────────
    getWorkspaces: builder.query({
      query: () => '/workspaces',
      providesTags: ['Workspace'],
    }),
    createWorkspace: builder.mutation({
      query: (data) => ({ url: '/workspaces', method: 'POST', body: data }),
      invalidatesTags: ['Workspace'],
    }),
    getWorkspace: builder.query({
      query: (id) => `/workspaces/${id}`,
      providesTags: ['Workspace'],
    }),
    joinWorkspace: builder.mutation({
      query: (data) => ({ url: '/workspaces/join', method: 'POST', body: data }),
      invalidatesTags: ['Workspace'],
    }),
    getActivityFeed: builder.query({
      query: (id) => `/workspaces/${id}/activity`,
    }),

    // ── Channels ─────────────────────────────────────────────────────────────
    getChannels: builder.query({
      query: (workspaceId) => `/workspaces/${workspaceId}/channels`,
      providesTags: ['Channel'],
    }),
    createChannel: builder.mutation({
      query: ({ workspaceId, ...data }) => ({
        url: `/workspaces/${workspaceId}/channels`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Channel'],
    }),

    // ── Messages ─────────────────────────────────────────────────────────────
    getMessages: builder.query({
      query: ({ channelId, before }) =>
        `/channels/${channelId}/messages${before ? `?before=${before}` : ''}`,
      providesTags: ['Message'],
    }),
    sendMessage: builder.mutation({
      query: ({ channelId, formData }) => ({
        url: `/channels/${channelId}/messages`,
        method: 'POST',
        body: formData,
      }),
    }),
    editMessage: builder.mutation({
      query: ({ messageId, content }) => ({
        url: `/messages/${messageId}`,
        method: 'PATCH',
        body: { content },
      }),
    }),
    deleteMessage: builder.mutation({
      query: (messageId) => ({ url: `/messages/${messageId}`, method: 'DELETE' }),
    }),
    reactToMessage: builder.mutation({
      query: ({ messageId, emoji }) => ({
        url: `/messages/${messageId}/react`,
        method: 'POST',
        body: { emoji },
      }),
    }),

    // ── Tasks ────────────────────────────────────────────────────────────────
    getTasks: builder.query({
      query: ({ channelId, status }) =>
        `/channels/${channelId}/tasks${status ? `?status=${status}` : ''}`,
      providesTags: ['Task'],
    }),
    createTask: builder.mutation({
      query: ({ channelId, ...data }) => ({
        url: `/channels/${channelId}/tasks`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Task'],
    }),
    updateTask: builder.mutation({
      query: ({ taskId, ...data }) => ({
        url: `/tasks/${taskId}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['Task'],
    }),
    deleteTask: builder.mutation({
      query: (taskId) => ({ url: `/tasks/${taskId}`, method: 'DELETE' }),
      invalidatesTags: ['Task'],
    }),
  }),
});

export const {
  useRegisterMutation,
  useLoginMutation,
  useLogoutMutation,
  useGetMeQuery,
  useVerifyEmailMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useGetWorkspacesQuery,
  useCreateWorkspaceMutation,
  useGetWorkspaceQuery,
  useJoinWorkspaceMutation,
  useGetActivityFeedQuery,
  useGetChannelsQuery,
  useCreateChannelMutation,
  useGetMessagesQuery,
  useSendMessageMutation,
  useEditMessageMutation,
  useDeleteMessageMutation,
  useReactToMessageMutation,
  useGetTasksQuery,
  useCreateTaskMutation,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
} = apiSlice;
