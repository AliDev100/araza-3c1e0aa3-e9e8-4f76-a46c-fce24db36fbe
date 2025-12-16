import { TasksService } from '../tasks/tasks.service';

describe('TasksService (unit)', () => {
  it('throws when viewer tries to create', async () => {
    const svc = new TasksService({} as any, {} as any, { save: jest.fn() } as any);
    const viewer: any = { role: 'Viewer', organization: { id: 'org1' }, id: 'u1' };
    await expect(svc.create({ title: 'x', category: 'Work' } as any, viewer)).rejects.toBeDefined();
  });
});
