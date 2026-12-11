import { http } from '../api/http.js';

export class ItemService {
  constructor(client = http, resource = 'courses') {
    this.client = client;
    this.resource = resource;
  }

  async getList({
    q = '',
    category = '',
    level = '',
    sort = 'rating',
    order = 'desc',
    page = 1,
    limit = 6,
  } = {}) {
    const params = {
      _page: page,
      _limit: limit,
      _sort: sort,
      _order: order,
      _expand: 'instructor',
    };

    if (q) params.q = q;
    if (category) params.category = category;
    if (level) params.level = level;

    const response = await this.client.get(`/${this.resource}`, { params });
    const total = Number(response.headers['x-total-count'] ?? 0);

    return {
      items: response.data,
      total,
      page,
      limit,
    };
  }

  async getById(id) {
    const { data } = await this.client.get(`/${this.resource}/${id}`, {
      params: { _expand: 'instructor', _embed: 'reviews' },
    });
    return data;
  }

  async createEnrollment(payload) {
    const { data } = await this.client.post('/enrollments', {
      ...payload,
      createdAt: new Date().toISOString(),
    });
    return data;
  }
}