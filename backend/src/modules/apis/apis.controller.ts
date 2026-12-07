import type { RequestHandler } from 'express';
import { canSeeInternal } from '../auth/auth.types.js';
import type { ApisService } from './apis.service.js';
import { ApiIdParam, CreateApiInput, ListApisQuery, UpdateApiInput } from './apis.validation.js';

// Express 5 sends errors thrown in async handlers to the error middleware.
export function createApisController(service: ApisService) {
  const list: RequestHandler = async (req, res) => {
    res.json(await service.list(ListApisQuery.parse(req.query), canSeeInternal(req.user)));
  };

  const categories: RequestHandler = async (req, res) => {
    res.json(await service.categories(canSeeInternal(req.user)));
  };

  const versions: RequestHandler = async (req, res) => {
    res.json(await service.versions(canSeeInternal(req.user)));
  };

  const get: RequestHandler = async (req, res) => {
    const { id } = ApiIdParam.parse(req.params);
    res.json(await service.getById(id, canSeeInternal(req.user)));
  };

  const create: RequestHandler = async (req, res) => {
    const api = await service.create(CreateApiInput.parse(req.body));
    res.status(201).location(`${req.baseUrl}/${api.id}`).json(api);
  };

  const update: RequestHandler = async (req, res) => {
    const { id } = ApiIdParam.parse(req.params);
    res.json(await service.update(id, UpdateApiInput.parse(req.body)));
  };

  const remove: RequestHandler = async (req, res) => {
    const { id } = ApiIdParam.parse(req.params);
    await service.remove(id);
    res.status(204).end();
  };

  return { list, categories, versions, get, create, update, remove };
}
