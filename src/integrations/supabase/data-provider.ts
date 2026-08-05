import type { DataProvider, HttpError } from '@refinedev/core'
import { dataProvider } from '@refinedev/supabase'
import { supabaseClient } from './client'

const baseDataProvider = dataProvider(supabaseClient)

function publicError(error: unknown): HttpError {
  const statusCode =
    typeof error === 'object' && error && 'statusCode' in error
      ? Number(error.statusCode)
      : 400
  return {
    message:
      statusCode === 401 || statusCode === 403
        ? '当前账号没有权限执行此操作。'
        : '操作失败，请检查输入后重试。',
    statusCode,
  }
}

async function protect<T>(operation: () => Promise<T>) {
  try {
    return await operation()
  } catch (error) {
    throw publicError(error)
  }
}

export const supabaseDataProvider: DataProvider = {
  ...baseDataProvider,
  getList: (params) => protect(() => baseDataProvider.getList(params)),
  getOne: (params) => protect(() => baseDataProvider.getOne(params)),
  create: (params) => protect(() => baseDataProvider.create(params)),
  update: (params) => protect(() => baseDataProvider.update(params)),
  deleteOne: (params) => protect(() => baseDataProvider.deleteOne(params)),
  getMany: baseDataProvider.getMany
    ? (params) => protect(() => baseDataProvider.getMany!(params))
    : undefined,
  createMany: baseDataProvider.createMany
    ? (params) => protect(() => baseDataProvider.createMany!(params))
    : undefined,
  updateMany: baseDataProvider.updateMany
    ? (params) => protect(() => baseDataProvider.updateMany!(params))
    : undefined,
  deleteMany: baseDataProvider.deleteMany
    ? (params) => protect(() => baseDataProvider.deleteMany!(params))
    : undefined,
}
