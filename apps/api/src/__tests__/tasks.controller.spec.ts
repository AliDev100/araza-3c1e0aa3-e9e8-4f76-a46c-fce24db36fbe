import { TasksController } from '../tasks/tasks.controller';

describe('TasksController (unit)', () => {
  it('forwards calls to service', async () => {
    const svc: any = { create: jest.fn().mockResolvedValue({ id: '1' }), list: jest.fn().mockResolvedValue([]), update: jest.fn().mockResolvedValue({}), delete: jest.fn().mockResolvedValue({}) };
    const user = { id: 'u1' } as any;
    const usersServiceMock: any = { findById: jest.fn().mockResolvedValue(user) };
    const ctrl = new (require('../tasks/tasks.controller').TasksController)(svc as any, usersServiceMock as any);
    await ctrl.create({ title: 'x', category: 'Work' } as any, { user } as any);
    expect(svc.create).toHaveBeenCalled();
    await ctrl.list({ user } as any);
    expect(svc.list).toHaveBeenCalled();
  });
});
