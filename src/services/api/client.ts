import { performance } from 'node:perf_hooks'
import { setTimeout as delay } from 'node:timers/promises'
import type { Config } from '../../config'

interface RequestOptions {
  timeout: number
  signal: AbortSignal
}

function transient(error: unknown) {
  const err = error as { response?: { status?: number }, status?: number, code?: string, name?: string }
  const status = err?.response?.status ?? err?.status
  if (status) return [408, 429, 500, 502, 503, 504].includes(status)
  return err?.name !== 'AbortError'
}

/** 每次资源获取只设一个截止时间。各次 HTTP 和重试间隔共用它，响应校验放在重试之外。 */
export async function requestApi<T>(
  config: Config,
  request: (options: RequestOptions) => Promise<T>,
  retries = 0,
): Promise<T> {
  const budget = config.imageApiTimeoutMs
  const deadline = performance.now() + budget
  const controller = new AbortController()
  const timeoutError = new Error(`FastAPI 请求超时（总计 ${budget} ms）`)
  let timer: ReturnType<typeof setTimeout> | undefined
  const expired = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(timeoutError)
      controller.abort(timeoutError)
    }, budget)
  })
  try {
    for (let attempt = 0; ; attempt++) {
      const timeout = Math.ceil(deadline - performance.now())
      if (timeout <= 0) throw timeoutError
      try {
        const response = await Promise.race([request({ timeout, signal: controller.signal }), expired])
        if (performance.now() >= deadline) throw timeoutError
        return response
      } catch (error) {
        const remaining = deadline - performance.now()
        if (controller.signal.aborted || remaining <= 0 || (error as { code?: string })?.code === 'ETIMEDOUT') throw timeoutError
        if (attempt >= retries || remaining <= 200 || !transient(error)) throw error
        await Promise.race([delay(200, undefined, { signal: controller.signal }), expired])
      }
    }
  } finally {
    clearTimeout(timer)
  }
}
