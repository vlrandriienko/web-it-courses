import { http } from '../api/http.js';
import { RequestCache } from '../api/cache.js';
import localDb from '../../db.json';

const instructorsById = new Map(
  (localDb.instructors ?? []).map((instructor) => [String(instructor.id), instructor]),
);

function withInstructor(course) {
  const instructor = course.instructor?.name
    ? course.instructor
    : instructorsById.get(String(course.instructorId)) ?? null;
  return { ...course, instructor };
}

function buildLocalCatalog() {
  const reviewsByCourse = new Map();
  (localDb.reviews ?? []).forEach((rev) => {
    const key = String(rev.courseId);
    if (!reviewsByCourse.has(key)) reviewsByCourse.set(key, []);
    reviewsByCourse.get(key).push(rev);
  });

  return (localDb.courses ?? []).map((course) => ({
    ...withInstructor(course),
    reviews: reviewsByCourse.get(String(course.id)) ?? [],
  }));
}

export class ItemService {
  constructor(client = http, cache = new RequestCache({ ttl: 60_000 })) {
    this.client = client;
    this.cache = cache;
  }

  async getList(query = {}) {
    const {
      q = '', category = '', level = '', sort = 'rating', order = 'desc', page = 1, limit = 6,
    } = query;
    const cacheKey = RequestCache.key('/courses', { q, category, level, sort, order, page, limit });
    const cached = this.cache.get(cacheKey);
    if (cached !== null) return cached;

    try {
      const params = {
        _expand: 'instructor',
        _page: page,
        _limit: limit,
        _sort: sort,
        _order: order,
      };
      if (q) params.q = q;
      if (category) params.category = category;
      if (level) params.level = level;

      const response = await this.client.get('/courses', { params });
      const total = Number(response.headers['x-total-count'] ?? response.data.length);
      const result = {
        items: response.data.map(withInstructor),
        total,
        page,
        limit,
      };
      this.cache.set(cacheKey, result);
      return result;
    } catch {
      // Fallback для статичного хостингу (GitHub Pages), де json-server не запущений
      let items = buildLocalCatalog();

      if (q) {
        const query = q.toLowerCase();
        items = items.filter(
          (c) =>
            c.title.toLowerCase().includes(query) ||
            c.description?.toLowerCase().includes(query) ||
            c.category.toLowerCase().includes(query),
        );
      }
      if (category) {
        items = items.filter((c) => c.category === category);
      }
      if (level) {
        items = items.filter((c) => c.level === level);
      }

      const dir = order === 'asc' ? 1 : -1;
      items.sort((a, b) => {
        if (a[sort] < b[sort]) return -1 * dir;
        if (a[sort] > b[sort]) return 1 * dir;
        return 0;
      });

      const total = items.length;
      const start = (page - 1) * limit;
      return {
        items: items.slice(start, start + limit),
        total,
        page,
        limit,
        warning: 'The course API is unavailable. Showing the local catalog instead.',
      };
    }
  }

  async getById(id) {
    try {
      const response = await this.client.get(`/courses/${id}`, {
        params: { _expand: 'instructor', _embed: 'reviews' },
      });
      return withInstructor(response.data);
    } catch {
      const course = buildLocalCatalog().find((c) => String(c.id) === String(id));
      if (!course) throw new Error('Course not found');
      return { ...course, isFallback: true };
    }
  }

  async setLikes(id, likes) {
    const { data } = await this.client.patch(`/courses/${id}`, { likes });
    this.cache.clear();
    return data;
  }

  async createEnrollment(payload) {
    const response = await this.client.post('/enrollments', {
      ...payload,
      createdAt: new Date().toISOString(),
    });
    this.cache.clear();
    return response.data;
  }
}