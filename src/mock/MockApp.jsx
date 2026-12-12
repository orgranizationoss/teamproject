import { createBrowserRouter, RouterProvider, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useCallback, useEffect, useRef, useState } from 'react';
import '../App.css';
import './mock.css';
import Login from '../pages/Login';
import Home from '../pages/Home';
import AuthProvider from '../auth/AuthProvider';
import RequireAuth from '../auth/RequireAuth';
import Navbar from '../components/Navbar';
import { emptyData } from './model';
import { transact } from './storage';
import { Booking, EventDetail, EventEditor, EventVenue, Events, Manager, Tickets } from './Pages';

function Screens({ data, mutate }) {
  const location = useLocation();
  useEffect(() => {
    if (location.hash === '#clubs') document.getElementById('clubs')?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);
  const protectedPage = element => <RequireAuth>{element}</RequireAuth>;
  return <><Navbar /><Routes>
    <Route path="/" element={<Home data={data} />} />
    <Route path="/home" element={<Navigate to="/" replace />} />
    <Route path="/login" element={<Login />} />
    <Route path="/events" element={<Events data={data} />} />
    <Route path="/events/:id" element={<EventDetail data={data} />} />
    <Route path="/events/:id/book" element={protectedPage(<Booking key={location.pathname} data={data} mutate={mutate} />)} />
    <Route path="/manage" element={<Manager data={data} mutate={mutate} />} />
    <Route path="/manage/new" element={<EventEditor key="new" data={data} mutate={mutate} />} />
    <Route path="/manage/:id/edit" element={<EventEditor key={location.pathname} data={data} mutate={mutate} />} />
    <Route path="/tickets" element={protectedPage(<Tickets data={data} mutate={mutate} />)} />
    <Route path="/tickets/:id" element={protectedPage(<Tickets data={data} mutate={mutate} />)} />
    <Route path="/map" element={<EventVenue data={data} />} />
    <Route path="/event" element={<Navigate to="/events" replace />} />
    <Route path="/booking" element={<Navigate to="/events" replace />} />
    <Route path="/confirmation" element={<Navigate to="/tickets" replace />} />
    <Route path="/chatbot" element={<main className="mock-page"><h1>공연 문의</h1><p>공연 상세 화면의 문의 링크를 통해 주최 동아리에 연락할 수 있습니다.</p></main>} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></>;
}
function Workspace() {
  const [data, setData] = useState(emptyData); const [ready, setReady] = useState(false); const [error, setError] = useState('');
  const channel = useRef(null);
  const refresh = useCallback(async () => { try { setData(await transact()); setReady(true); setError(''); } catch (e) { setError(e.message); } }, []);
  useEffect(() => {
    let active = true;
    transact().then(value => { if (active) { setData(value); setReady(true); } }).catch(e => { if (active) setError(e.message); });
    if ('BroadcastChannel' in window) { channel.current = new BroadcastChannel('campus-stage-updates'); channel.current.onmessage = refresh; }
    window.addEventListener('focus', refresh);
    return () => { active = false; channel.current?.close(); window.removeEventListener('focus', refresh); };
  }, [refresh]);
  async function mutate(change) { const result = await transact(change); setData(result); channel.current?.postMessage('changed'); return result; }
  if (!ready || error) return <main className="mock-page"><h1>Campus Stage</h1><p role="status">{error || '공연 정보를 불러오는 중…'}</p>{error && <button onClick={refresh}>다시 시도</button>}</main>;
  return <div className="app-container"><AuthProvider><Screens data={data} mutate={mutate} /></AuthProvider></div>;
}

// Data router supports blocking both in-app links and browser back/forward.
const router = createBrowserRouter([{ path: '*', element: <Workspace /> }]);
export default function MockApp() { return <RouterProvider router={router} />; }
