import { useCallback, useRef } from 'react';
import { useBeforeUnload, useBlocker } from 'react-router-dom';

export default function useUnsavedChanges(dirty) {
  const saved = useRef(false);
  const blocker = useBlocker(useCallback(({ currentLocation, nextLocation }) =>
    dirty && !saved.current && (currentLocation.pathname !== nextLocation.pathname
      || currentLocation.search !== nextLocation.search || currentLocation.hash !== nextLocation.hash), [dirty]));
  useBeforeUnload(useCallback(event => {
    if (dirty && !saved.current) { event.preventDefault(); event.returnValue = ''; }
  }, [dirty]));
  function allowSavedNavigation() {
    saved.current = true;
    if (blocker.state === 'blocked') blocker.reset();
  }
  return { blocker, allowSavedNavigation };
}
