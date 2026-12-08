import SockJS from 'sockjs-client';
import { webSocketService } from './websocket';
import { authService } from './api';

vi.mock('sockjs-client', () => ({ default: vi.fn() }));
vi.mock('./api', () => ({ authService: { session: vi.fn() }, getCsrfToken: () => 'csrf-token' }));
vi.mock('stompjs/lib/stomp.js', () => ({ Stomp: { over: vi.fn() } }));

beforeEach(() => { webSocketService.disconnect(); vi.clearAllMocks(); });
afterEach(() => webSocketService.disconnect());

test('does not open a socket for an anonymous session', async () => {
  authService.session.mockResolvedValue({ authenticated: false });
  webSocketService.connect();
  await new Promise(resolve => setTimeout(resolve, 0));
  expect(SockJS).not.toHaveBeenCalled();
});

test('a session check resolving after sign-out cannot reopen the socket', async () => {
  let complete;
  authService.session.mockReturnValue(new Promise(resolve => { complete = resolve; }));
  webSocketService.connect();
  webSocketService.disconnect();
  complete({ authenticated: true });
  await new Promise(resolve => setTimeout(resolve, 0));
  expect(SockJS).not.toHaveBeenCalled();
});
