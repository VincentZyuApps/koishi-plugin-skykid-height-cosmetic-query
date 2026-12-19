import type { HeightResult } from './types'

/**
 * 🧪 构造 dry-run 假数据，方便测试文字和图片输出。
 */
export function createDryRunHeightResult(code = 'AAAA-BBBB-CCCC'): HeightResult {
  return {
    code,
    message: '假数据测试模式',
    dryRun: true,
    source: 'mock',
    queriedAt: new Date('2099-09-09T09:09:09+08:00'),
    data: {
      uuid: 'dry-run-uuid-0000-1111-2222-not-real',
      body_size: '0.123456789',
      height_value: '9.876543210',
      current_height: '1.23456789',
      max_height: '0.11111111',
      min_height: '9.99999999',
      outfitIds: {
        body: '3114889986',
        hair: '2737207737',
        mask: '2954671753',
        wing: '803430286',
        neck: '3800884691',
        feet: '1532093990',
        hat: '1536064283',
        face: '3599986885',
        prop: '992885953',
        horn: '3307772112',
      },
      outfit: {
        body: '音韵季紧身棉裤',
        hair: '花憩节樱花发型',
        mask: '常驻矮人面具',
        wing: '音韵季白鸟羽翼斗篷',
        neck: '未穿戴',
        feet: '未穿戴',
        hat: '周年庆蓝帽子',
        face: '未穿戴',
        prop: '常驻靠背座椅',
        horn: '烟花节耳坠',
      },
    },
  }
}
