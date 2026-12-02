export interface RequestResult<T> {
  data: T;
  statusCode: number;
}

/**
 * Promise 化的 wx.request。
 * 显式按文本接收再自行 JSON.parse：mock 接口是静态 JSON 文件，
 * 响应头不一定是 application/json，不能依赖 dataType 的自动解析。
 */
export function request<T>(url: string, timeout: number): Promise<RequestResult<T>> {
  return new Promise((resolve, reject) => {
    wx.request({
      url,
      method: 'GET',
      timeout,
      dataType: 'text',
      success(res) {
        const statusCode = res.statusCode;
        if (statusCode < 200 || statusCode >= 300) {
          reject(new Error('HTTP ' + statusCode));
          return;
        }
        try {
          const text = typeof res.data === 'string' ? res.data : JSON.stringify(res.data);
          resolve({ data: JSON.parse(text) as T, statusCode });
        } catch (error) {
          reject(new Error('响应不是合法 JSON'));
        }
      },
      fail(err) {
        reject(new Error(err.errMsg || 'request:fail'));
      },
    });
  });
}
