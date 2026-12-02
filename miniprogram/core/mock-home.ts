import type { HomePayload } from './types';

/**
 * 本地 mock 数据：与仓库根目录的静态 mock 接口 `api/mini/home`、
 * `api/mini/home-empty` 保持同一份内容，单元测试会比对两者，防止漂移。
 */
export const mockHomePayload: HomePayload = {
  "banners": [
    {
      "id": "bn-01",
      "title": "产业资源对接季",
      "image": "/assets/banners/banner-01.jpg",
      "target_path": "/pages/opportunity/index"
    },
    {
      "id": "bn-02",
      "title": "会员企业走访计划",
      "image": "/assets/banners/banner-02.jpg",
      "target_path": "/pages/opportunity/index"
    },
    {
      "id": "bn-03",
      "title": "企业认证通道开放",
      "image": "/assets/banners/banner-03.jpg",
      "target_path": "/pages/opportunity/index"
    }
  ],
  "entries": [
    {
      "id": "en-01",
      "title": "资源对接",
      "icon": "link-1",
      "visible_to": "all",
      "path": "/pages/opportunity/index"
    },
    {
      "id": "en-02",
      "title": "政策申报",
      "icon": "file",
      "visible_to": "all",
      "path": "/pages/policy/index"
    },
    {
      "id": "en-03",
      "title": "投融资",
      "icon": "money",
      "visible_to": "verified",
      "path": "/pages/finance/index"
    },
    {
      "id": "en-04",
      "title": "人才服务",
      "icon": "user-business",
      "visible_to": "all",
      "path": "/pages/talent/index"
    },
    {
      "id": "en-05",
      "title": "供应链",
      "icon": "layers",
      "visible_to": "all",
      "path": "/pages/supply/index"
    },
    {
      "id": "en-06",
      "title": "品牌推广",
      "icon": "chart",
      "visible_to": "all",
      "path": "/pages/brand/index"
    },
    {
      "id": "en-07",
      "title": "活动报名",
      "icon": "calendar",
      "visible_to": "all",
      "path": "/pages/event/detail?id=ev-01"
    },
    {
      "id": "en-08",
      "title": "会员权益",
      "icon": "gift",
      "visible_to": "verified",
      "path": "/pages/member/benefits"
    }
  ],
  "resources": [
    {
      "id": "rs-01",
      "title": "临港园区 2000㎡ 精装办公空间",
      "category": "园区空间",
      "org_name": "云栖园区运营",
      "cover": "/assets/resources/res-01.jpg",
      "published_at": "2026-11-28T10:00:00+08:00"
    },
    {
      "id": "rs-02",
      "title": "智能制造产业基金 A 轮跟投",
      "category": "产业资本",
      "org_name": "诚汇投资",
      "cover": "/assets/resources/res-02.jpg",
      "published_at": "2026-11-27T09:20:00+08:00"
    },
    {
      "id": "rs-03",
      "title": "专精特新申报辅导与材料预审",
      "category": "政策服务",
      "org_name": "方舟企业服务",
      "cover": "/assets/resources/res-03.jpg",
      "published_at": "2026-11-26T16:40:00+08:00"
    },
    {
      "id": "rs-04",
      "title": "数字化人才专场招聘（30 人）",
      "category": "人才服务",
      "org_name": "合众人力",
      "cover": "/assets/resources/res-04.jpg",
      "published_at": "2026-11-25T11:10:00+08:00"
    },
    {
      "id": "rs-05",
      "title": "长三角冷链仓配一体化资源",
      "category": "供应链",
      "org_name": "云链供应链",
      "cover": "/assets/resources/res-05.jpg",
      "published_at": "2026-11-24T14:30:00+08:00"
    },
    {
      "id": "rs-06",
      "title": "会员品牌联名活动策划与投放",
      "category": "品牌营销",
      "org_name": "星野文化",
      "cover": "/assets/resources/res-06.jpg",
      "published_at": "2026-11-23T08:50:00+08:00"
    }
  ],
  "events": [
    {
      "id": "ev-01",
      "title": "会员日 · 资源对接沙龙",
      "cover": "/assets/events/event-01.jpg",
      "start_at": "2026-12-18T14:00:00+08:00",
      "remaining_seats": 18,
      "total_seats": 60
    },
    {
      "id": "ev-02",
      "title": "产业链上下游闭门会",
      "cover": "/assets/events/event-02.jpg",
      "start_at": "2026-12-22T09:30:00+08:00",
      "remaining_seats": 6,
      "total_seats": 30
    },
    {
      "id": "ev-03",
      "title": "企业认证辅导专场",
      "cover": "/assets/events/event-03.jpg",
      "start_at": "2026-12-26T15:00:00+08:00",
      "remaining_seats": 31,
      "total_seats": 40
    }
  ],
  "stats": {
    "resource_count": 128,
    "member_company_count": 96
  }
};

export const mockHomeEmptyPayload: HomePayload = {
  "banners": [
    {
      "id": "bn-01",
      "title": "产业资源对接季",
      "image": "/assets/banners/banner-01.jpg",
      "target_path": "/pages/opportunity/index"
    },
    {
      "id": "bn-02",
      "title": "会员企业走访计划",
      "image": "/assets/banners/banner-02.jpg",
      "target_path": "/pages/opportunity/index"
    },
    {
      "id": "bn-03",
      "title": "企业认证通道开放",
      "image": "/assets/banners/banner-03.jpg",
      "target_path": "/pages/opportunity/index"
    }
  ],
  "entries": [
    {
      "id": "en-01",
      "title": "资源对接",
      "icon": "link-1",
      "visible_to": "all",
      "path": "/pages/opportunity/index"
    },
    {
      "id": "en-02",
      "title": "政策申报",
      "icon": "file",
      "visible_to": "all",
      "path": "/pages/policy/index"
    },
    {
      "id": "en-03",
      "title": "投融资",
      "icon": "money",
      "visible_to": "verified",
      "path": "/pages/finance/index"
    },
    {
      "id": "en-04",
      "title": "人才服务",
      "icon": "user-business",
      "visible_to": "all",
      "path": "/pages/talent/index"
    },
    {
      "id": "en-05",
      "title": "供应链",
      "icon": "layers",
      "visible_to": "all",
      "path": "/pages/supply/index"
    },
    {
      "id": "en-06",
      "title": "品牌推广",
      "icon": "chart",
      "visible_to": "all",
      "path": "/pages/brand/index"
    },
    {
      "id": "en-07",
      "title": "活动报名",
      "icon": "calendar",
      "visible_to": "all",
      "path": "/pages/event/detail?id=ev-01"
    },
    {
      "id": "en-08",
      "title": "会员权益",
      "icon": "gift",
      "visible_to": "verified",
      "path": "/pages/member/benefits"
    }
  ],
  "resources": [],
  "events": [],
  "stats": {
    "resource_count": 128,
    "member_company_count": 96
  }
};

/** mock 直出：仅当 config.USE_MOCK 为 true 时由 services/home.ts 调用，生产路径不经过本文件。 */
export function loadMockHome(): HomePayload {
  return mockHomePayload;
}

export function loadMockHomeEmpty(): HomePayload {
  return mockHomeEmptyPayload;
}