import { AuthService } from '../auth/auth.service';

describe('AuthService', () => {
  it('login returns access token', async () => {
    const dummyUser = { id: '1', email: 'a@a.com', role: 'Admin', organization: { id: 'org1' } };
    const mockUsers: any = {};
    const mockJwt: any = { sign: jest.fn().mockReturnValue('token-123') };
    const svc = new AuthService(mockUsers as any, mockJwt as any);
    const res = await svc.login(dummyUser as any);
    expect(res).toHaveProperty('accessToken', 'token-123');
  });
});
