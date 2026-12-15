/**
 * 通用异步重试：首次失败后最多再重试 maxRetries 次。
 */
export async function retryAsync<T>(task: (attempt: number) => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown
  const attempts = Math.max(0, Math.floor(maxRetries)) + 1
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      return await task(attempt)
    } catch (error) {
      lastError = error
      if (attempt < attempts - 1) {
        await new Promise((resolve) => setTimeout(resolve, 200))
      }
    }
  }
  throw lastError
}
