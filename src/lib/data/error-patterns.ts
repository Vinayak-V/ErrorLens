import { ErrorPattern } from '@/types';

/**
 * Curated knowledge base of 23 common web-dev error patterns.
 * Each pattern includes trigger phrases, regex patterns, causes, fixes,
 * example snippets, and severity for deterministic pattern matching.
 */
export const errorPatterns: ErrorPattern[] = [
  // ── 1. Cannot read properties of undefined ──────────────────────
  {
    id: 'cannot-read-properties-undefined',
    name: 'Cannot Read Properties of Undefined',
    triggerPhrases: [
      'cannot read properties of undefined',
      'cannot read property',
      'undefined is not an object',
      'reading \'',
      'TypeError: Cannot read',
    ],
    regexPatterns: [
      'Cannot read propert(?:y|ies) of (undefined|null)',
      "TypeError:.*undefined is not an object.*evaluating '(.*)'",
    ],
    frameworks: ['react', 'nextjs', 'nodejs', 'typescript', 'generic'],
    category: 'runtime',
    severity: 'high',
    likelyCauses: [
      'Accessing a property on a variable that is `undefined` or `null`.',
      'API response has a different shape than expected.',
      'State not initialized before first render.',
      'Optional chaining not used on potentially nullable values.',
    ],
    fixGuidance: [
      'Use optional chaining: `obj?.property` instead of `obj.property`.',
      'Add null/undefined checks before accessing nested properties.',
      'Initialize state with a sensible default value.',
      'Verify that your API responses match your expected TypeScript types.',
      'Use the nullish coalescing operator: `value ?? defaultValue`.',
    ],
    exampleSnippet: `// ❌ Crashes when user is undefined
const name = user.profile.name;

// ✅ Safe access with optional chaining
const name = user?.profile?.name ?? 'Unknown';`,
    fixSnippet: `// Add optional chaining and default values
const name = user?.profile?.name ?? 'Unknown';

// Or guard with an early return
if (!user?.profile) {
  return <div>Loading...</div>;
}`,
    explanation:
      'This error occurs when you try to access a property or method on a value that is `undefined` or `null`. In JavaScript, `undefined` does not have any properties, so attempting to read one throws a TypeError. This often happens with uninitialized state, missing API data, or incorrect object shapes.',
    confidenceBoost: 30,
  },

  // ── 2. map is not a function ────────────────────────────────────
  {
    id: 'map-not-a-function',
    name: '.map() is Not a Function',
    triggerPhrases: [
      'map is not a function',
      '.map is not a function',
      'is not a function',
      'forEach is not a function',
    ],
    regexPatterns: [
      '\\.map is not a function',
      "TypeError:.*\\.map.*is not a function",
    ],
    frameworks: ['react', 'nextjs', 'nodejs', 'typescript', 'generic'],
    category: 'runtime',
    severity: 'high',
    likelyCauses: [
      'The variable you\'re calling `.map()` on is not an array.',
      'API returned an object instead of an array.',
      'State initialized as `null` or `undefined` instead of `[]`.',
      'Data transformation changed the type from array to something else.',
    ],
    fixGuidance: [
      'Initialize your state as an empty array: `useState([])`.',
      'Add a type guard: `Array.isArray(data) ? data.map(...) : []`.',
      'Check your API response — it might wrap the array in an object like `{ data: [...] }`.',
      'Use optional chaining with nullish coalescing: `(data ?? []).map(...)`.',
    ],
    exampleSnippet: `// ❌ Crashes if items is not an array
const list = items.map(item => <li>{item.name}</li>);

// ✅ Safe with guard
const list = (items ?? []).map(item => <li>{item.name}</li>);`,
    fixSnippet: `// Ensure the value is always an array
const [items, setItems] = useState<Item[]>([]);

// Guard the .map() call
const list = Array.isArray(items)
  ? items.map(item => <li key={item.id}>{item.name}</li>)
  : null;`,
    explanation:
      '`.map()` is an Array method. This error means you\'re calling it on something that isn\'t an array — typically `undefined`, `null`, or an object. The most common cause is uninitialized state or an API response with an unexpected structure.',
    confidenceBoost: 28,
  },

  // ── 3. useEffect infinite loop ──────────────────────────────────
  {
    id: 'useeffect-infinite-loop',
    name: 'useEffect Infinite Loop',
    triggerPhrases: [
      'maximum update depth exceeded',
      'too many re-renders',
      'infinite loop',
      'useEffect keeps running',
      'component keeps re-rendering',
    ],
    regexPatterns: [
      'Maximum update depth exceeded',
      'Too many re-renders',
    ],
    frameworks: ['react', 'nextjs'],
    category: 'hooks',
    severity: 'critical',
    likelyCauses: [
      'Setting state directly inside useEffect without proper dependency array.',
      'Dependency array includes objects/arrays that are re-created every render.',
      'Calling a function that triggers a state update inside useEffect without memoization.',
      'Missing dependency array entirely (runs on every render).',
    ],
    fixGuidance: [
      'Add a proper dependency array to your useEffect.',
      'Use `useMemo` or `useCallback` to stabilize object/function references.',
      'Move state-setting logic to event handlers when possible.',
      'Use a ref to track whether the effect should run.',
      'Use functional state updates: `setState(prev => ...)`.',
    ],
    exampleSnippet: `// ❌ Infinite loop — object re-created every render
useEffect(() => {
  fetchData(options);
}, [options]); // options = { page: 1 } re-created each render

// ✅ Memoize the dependency
const stableOptions = useMemo(() => ({ page: 1 }), []);
useEffect(() => {
  fetchData(stableOptions);
}, [stableOptions]);`,
    fixSnippet: `// Fix: add dependency array with stable references
const fetchData = useCallback(async () => {
  const res = await fetch('/api/data');
  setData(await res.json());
}, []); // no deps = stable reference

useEffect(() => {
  fetchData();
}, [fetchData]);`,
    explanation:
      'React\'s useEffect runs after every render by default. If your effect updates state, it triggers a re-render, which triggers the effect again — creating an infinite loop. The fix is always to either add a proper dependency array, stabilize dependencies with useMemo/useCallback, or restructure the logic.',
    confidenceBoost: 35,
  },

  // ── 4. Hydration mismatch ───────────────────────────────────────
  {
    id: 'hydration-mismatch',
    name: 'Hydration Mismatch',
    triggerPhrases: [
      'hydration',
      'text content does not match',
      'server-rendered html',
      'hydration failed',
      'did not match',
      'server html',
    ],
    regexPatterns: [
      'Hydration failed',
      'Text content does not match',
      'server-rendered HTML',
      'did not match.*Server:.*Client:',
    ],
    frameworks: ['react', 'nextjs'],
    category: 'ssr',
    severity: 'high',
    likelyCauses: [
      'Using `Date.now()`, `Math.random()`, or other non-deterministic values during SSR.',
      'Accessing `window`, `document`, or `localStorage` during server rendering.',
      'Incorrect nesting of HTML elements (e.g., `<p>` inside `<p>`, `<div>` inside `<p>`).',
      'Browser extensions modifying the DOM.',
      'Conditional rendering based on client-only state.',
    ],
    fixGuidance: [
      'Use `useEffect` for client-only code — it only runs in the browser.',
      'Use `suppressHydrationWarning` on elements with intentionally dynamic content.',
      'Check for invalid HTML nesting (use the W3C validator).',
      'Use `dynamic(() => import(...), { ssr: false })` in Next.js for client-only components.',
      'Store the "mounted" state: `const [mounted, setMounted] = useState(false)`.',
    ],
    exampleSnippet: `// ❌ Hydration mismatch — different on server vs client
function Clock() {
  return <p>{new Date().toLocaleTimeString()}</p>;
}

// ✅ Render only on client
function Clock() {
  const [time, setTime] = useState('');
  useEffect(() => {
    setTime(new Date().toLocaleTimeString());
  }, []);
  return <p>{time || 'Loading...'}</p>;
}`,
    fixSnippet: `'use client';
import { useState, useEffect } from 'react';

function ClientOnlyComponent() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null; // or a skeleton
  return <div>{/* client-only content */}</div>;
}`,
    explanation:
      'Hydration is the process where React attaches event handlers to server-rendered HTML. If the server-rendered HTML differs from what React produces on the client, React throws a hydration mismatch error. This commonly happens with time-dependent values, browser APIs, or incorrect HTML nesting.',
    confidenceBoost: 32,
  },

  // ── 5. Module not found ─────────────────────────────────────────
  {
    id: 'module-not-found',
    name: 'Module Not Found',
    triggerPhrases: [
      'module not found',
      'cannot find module',
      'can\'t resolve',
      'no such file or directory',
    ],
    regexPatterns: [
      "Module not found:.*Can't resolve",
      'Cannot find module',
      'Error: Cannot find module',
    ],
    frameworks: ['react', 'nextjs', 'nodejs', 'typescript', 'generic'],
    category: 'import',
    severity: 'high',
    likelyCauses: [
      'Package not installed — missing from `node_modules`.',
      'Typo in the import path.',
      'Wrong relative path (e.g., `./components/Button` vs `../components/Button`).',
      'Missing file extension if required.',
      'Case sensitivity issue (Linux is case-sensitive, macOS/Windows are not).',
    ],
    fixGuidance: [
      'Run `npm install <package-name>` to install the missing dependency.',
      'Double-check the import path for typos.',
      'Verify the file exists at the specified path.',
      'Try deleting `node_modules` and `package-lock.json`, then run `npm install`.',
      'Check `tsconfig.json` for correct path aliases.',
    ],
    exampleSnippet: `// ❌ Module not found
import { Button } from '@/components/Buttn'; // typo

// ✅ Correct path
import { Button } from '@/components/Button';`,
    fixSnippet: `// 1. Check the import path matches the actual file
import { Button } from '@/components/Button';

// 2. If it's a package, install it
// npm install missing-package

// 3. If using path aliases, verify tsconfig.json:
// { "compilerOptions": { "paths": { "@/*": ["./src/*"] } } }`,
    explanation:
      'This error means the bundler or Node.js runtime cannot locate the file or package you\'re trying to import. Usually it\'s a typo, a missing npm install, or an incorrect path alias configuration.',
    confidenceBoost: 25,
  },

  // ── 6. Fetch failed / network error ─────────────────────────────
  {
    id: 'fetch-failed',
    name: 'Fetch Failed / Network Error',
    triggerPhrases: [
      'fetch failed',
      'network error',
      'failed to fetch',
      'err_connection_refused',
      'econnrefused',
      'networkerror',
      'load failed',
    ],
    regexPatterns: [
      'TypeError: Failed to fetch',
      'TypeError: NetworkError',
      'TypeError: Load failed',
      'ECONNREFUSED',
    ],
    frameworks: ['react', 'nextjs', 'nodejs', 'generic'],
    category: 'fetch',
    severity: 'high',
    likelyCauses: [
      'The API server is not running or unreachable.',
      'Wrong API URL (typo, wrong port, missing protocol).',
      'CORS is blocking the request.',
      'Network connectivity issue.',
      'SSL/TLS certificate problem.',
    ],
    fixGuidance: [
      'Verify the API server is running and accessible.',
      'Check the URL for typos — include the protocol (`http://` or `https://`).',
      'Check for CORS issues in the browser console.',
      'Add error handling with try/catch around your fetch calls.',
      'Use environment variables for API URLs.',
    ],
    exampleSnippet: `// ❌ No error handling
const data = await fetch('/api/users').then(r => r.json());

// ✅ Proper error handling
try {
  const res = await fetch('/api/users');
  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
  const data = await res.json();
} catch (err) {
  console.error('Fetch failed:', err);
}`,
    fixSnippet: `async function fetchData(url: string) {
  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(\`HTTP error: \${res.status} \${res.statusText}\`);
    }
    return await res.json();
  } catch (error) {
    if (error instanceof TypeError) {
      console.error('Network error — is the server running?', error);
    }
    throw error;
  }
}`,
    explanation:
      'A "Failed to fetch" error means the browser\'s Fetch API could not complete the request. This is different from an HTTP error (like 404 or 500). It typically means the request never reached the server — the server is down, the URL is wrong, or a network-level issue (CORS, DNS, SSL) prevented the connection.',
    confidenceBoost: 22,
  },

  // ── 7. CORS error ──────────────────────────────────────────────
  {
    id: 'cors-error',
    name: 'CORS Policy Blocked',
    triggerPhrases: [
      'cors',
      'access-control-allow-origin',
      'blocked by cors',
      'cross-origin',
      'no \'access-control-allow-origin\' header',
    ],
    regexPatterns: [
      'CORS',
      'blocked by CORS policy',
      "No 'Access-Control-Allow-Origin' header",
      'Cross-Origin Request Blocked',
    ],
    frameworks: ['react', 'nextjs', 'nodejs', 'generic'],
    category: 'fetch',
    severity: 'medium',
    likelyCauses: [
      'The server does not include CORS headers in its response.',
      'Making requests from `localhost:3000` to a different port or domain.',
      'Preflight (OPTIONS) request is not handled by the server.',
      'Credentials mode mismatch between client and server.',
    ],
    fixGuidance: [
      'Add CORS headers on the server: `Access-Control-Allow-Origin: *` (or specific origin).',
      'In Next.js, add CORS headers in your route handler or middleware.',
      'Use a proxy in development: configure `rewrites` in next.config.js.',
      'Handle OPTIONS preflight requests on the server.',
      'If using credentials, set `Access-Control-Allow-Credentials: true` and a specific origin.',
    ],
    exampleSnippet: `// ❌ CORS error when calling external API from browser
fetch('https://other-api.com/data');

// ✅ In Next.js, proxy through your own API route
// src/app/api/proxy/route.ts
export async function GET() {
  const res = await fetch('https://other-api.com/data');
  return Response.json(await res.json());
}`,
    fixSnippet: `// Next.js API route with CORS headers
export async function GET(request: Request) {
  const data = await fetch('https://external-api.com/data');
  return new Response(JSON.stringify(await data.json()), {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Content-Type': 'application/json',
    },
  });
}

export async function OPTIONS() {
  return new Response(null, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}`,
    explanation:
      'CORS (Cross-Origin Resource Sharing) is a browser security feature. When your frontend (e.g., `localhost:3000`) makes a request to a different origin (e.g., `api.example.com`), the browser requires the server to explicitly allow it via CORS headers. If the server doesn\'t include these headers, the browser blocks the response.',
    confidenceBoost: 28,
  },

  // ── 8. State update on unmounted component ──────────────────────
  {
    id: 'state-update-unmounted',
    name: 'State Update on Unmounted Component',
    triggerPhrases: [
      'update on an unmounted component',
      'can\'t perform a react state update',
      'unmounted component',
      'memory leak',
    ],
    regexPatterns: [
      "Can't perform a React state update on an unmounted component",
      'state update on an unmounted component',
    ],
    frameworks: ['react', 'nextjs'],
    category: 'state',
    severity: 'medium',
    likelyCauses: [
      'Async operation (fetch, setTimeout) completes after the component unmounted.',
      'Missing cleanup function in useEffect.',
      'Subscription or event listener not cleaned up.',
    ],
    fixGuidance: [
      'Use the useEffect cleanup function to cancel async operations.',
      'Use an AbortController with fetch to cancel requests on unmount.',
      'Use a ref to track whether the component is still mounted.',
      'Note: In React 18+, this warning has been removed, but the underlying issue still matters.',
    ],
    exampleSnippet: `// ❌ State update after unmount
useEffect(() => {
  fetch('/api/data')
    .then(res => res.json())
    .then(data => setData(data)); // may fire after unmount
}, []);

// ✅ Cancel on unmount
useEffect(() => {
  const controller = new AbortController();
  fetch('/api/data', { signal: controller.signal })
    .then(res => res.json())
    .then(data => setData(data))
    .catch(err => {
      if (err.name !== 'AbortError') throw err;
    });
  return () => controller.abort();
}, []);`,
    fixSnippet: `useEffect(() => {
  const controller = new AbortController();

  async function loadData() {
    try {
      const res = await fetch('/api/data', { signal: controller.signal });
      const data = await res.json();
      setData(data);
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      console.error(err);
    }
  }

  loadData();
  return () => controller.abort();
}, []);`,
    explanation:
      'When a component unmounts (e.g., user navigates away), any in-flight async operations like fetch requests or timers may still complete and try to call `setState`. Since the component no longer exists, React warns about a potential memory leak. The fix is to abort or ignore results in the useEffect cleanup function.',
    confidenceBoost: 25,
  },

  // ── 9. Invalid hook call ────────────────────────────────────────
  {
    id: 'invalid-hook-call',
    name: 'Invalid Hook Call',
    triggerPhrases: [
      'invalid hook call',
      'hooks can only be called inside',
      'rules of hooks',
    ],
    regexPatterns: [
      'Invalid hook call',
      'Hooks can only be called inside of the body of a function component',
    ],
    frameworks: ['react', 'nextjs'],
    category: 'hooks',
    severity: 'critical',
    likelyCauses: [
      'Calling a hook inside a conditional, loop, or nested function.',
      'Calling a hook from a regular (non-component) function.',
      'Multiple versions of React in `node_modules` (conflicting copies).',
      'Calling hooks from a class component.',
    ],
    fixGuidance: [
      'Only call hooks at the top level of a function component or custom hook.',
      'Never call hooks inside conditions, loops, or nested functions.',
      'Check for duplicate React versions: `npm ls react`.',
      'If using a monorepo, ensure all packages use the same React instance.',
    ],
    exampleSnippet: `// ❌ Hook inside condition
function Component({ show }) {
  if (show) {
    const [val, setVal] = useState(0); // INVALID
  }
}

// ✅ Hook at top level, condition inside
function Component({ show }) {
  const [val, setVal] = useState(0);
  if (!show) return null;
  return <div>{val}</div>;
}`,
    fixSnippet: `// Always call hooks at the top level
function MyComponent() {
  // ✅ All hooks called unconditionally at the top
  const [count, setCount] = useState(0);
  const [name, setName] = useState('');

  // Conditions go BELOW the hooks
  if (!name) return <Loading />;

  return <div>{count} - {name}</div>;
}`,
    explanation:
      'React hooks rely on a strict call order to track state between renders. If hooks are called conditionally or in different order between renders, React cannot match hook calls to their stored state. This is why the Rules of Hooks exist: always call hooks at the top level of your component, never inside conditions or loops.',
    confidenceBoost: 35,
  },

  // ── 10. Missing dependency array in useEffect ───────────────────
  {
    id: 'missing-dependency-array',
    name: 'Missing Dependency Array in useEffect',
    triggerPhrases: [
      'missing dependency',
      'react-hooks/exhaustive-deps',
      'has a missing dependency',
      'either include it or remove the dependency array',
    ],
    regexPatterns: [
      'react-hooks/exhaustive-deps',
      "has a missing dependency: '(.*)'",
      'Either include it or remove the dependency array',
    ],
    frameworks: ['react', 'nextjs'],
    category: 'hooks',
    severity: 'medium',
    likelyCauses: [
      'A value used inside useEffect is not listed in the dependency array.',
      'The ESLint rule `react-hooks/exhaustive-deps` is warning about staleness.',
      'Callback functions defined in the component body used as dependencies.',
    ],
    fixGuidance: [
      'Add the missing variable to the dependency array.',
      'Use `useCallback` to memoize functions used in dependencies.',
      'If you intentionally want to run the effect only once, suppress the warning with a comment.',
      'Move the dependency inside the effect if possible.',
    ],
    exampleSnippet: `// ⚠️ Warning: missing dependency 'userId'
useEffect(() => {
  fetchUser(userId);
}, []); // should include userId

// ✅ Include the dependency
useEffect(() => {
  fetchUser(userId);
}, [userId]);`,
    fixSnippet: `// Option 1: Include the dependency
useEffect(() => {
  fetchUser(userId);
}, [userId]);

// Option 2: Memoize the function
const fetchUser = useCallback(async (id: string) => {
  const res = await fetch(\`/api/users/\${id}\`);
  setUser(await res.json());
}, []);

useEffect(() => {
  fetchUser(userId);
}, [fetchUser, userId]);`,
    explanation:
      'The `exhaustive-deps` ESLint rule ensures all values used inside a useEffect are listed in its dependency array. Without this, the effect may use "stale" values from old renders, causing subtle bugs. The rule catches this early.',
    confidenceBoost: 22,
  },

  // ── 11. Undefined import ────────────────────────────────────────
  {
    id: 'undefined-import',
    name: 'Undefined/Missing Import',
    triggerPhrases: [
      'is not defined',
      'ReferenceError',
      'is not exported from',
      'does not provide an export named',
    ],
    regexPatterns: [
      'ReferenceError: (\\w+) is not defined',
      "does not provide an export named '(.*)'",
      "is not exported from",
    ],
    frameworks: ['react', 'nextjs', 'nodejs', 'typescript', 'generic'],
    category: 'import',
    severity: 'high',
    likelyCauses: [
      'Forgot to import the variable, function, or component.',
      'Importing a named export that doesn\'t exist (typo or wrong export name).',
      'Using `default` import for a named export or vice versa.',
      'Module doesn\'t export what you expect (check its documentation).',
    ],
    fixGuidance: [
      'Add the missing import statement at the top of your file.',
      'Check whether the export is named or default.',
      'Verify the exact export name in the source module.',
      'Check your IDE for auto-import suggestions.',
    ],
    exampleSnippet: `// ❌ ReferenceError: useState is not defined
function App() {
  const [count, setCount] = useState(0);
}

// ✅ Add the import
import { useState } from 'react';
function App() {
  const [count, setCount] = useState(0);
}`,
    fixSnippet: `// Make sure you import everything you use
import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';`,
    explanation:
      'A ReferenceError means you\'re using a name that hasn\'t been defined in the current scope. In modern JavaScript, this usually means you forgot to import a function, variable, or component. It can also happen when a module\'s export name changed (e.g., between versions).',
    confidenceBoost: 20,
  },

  // ── 12. TypeScript build error ──────────────────────────────────
  {
    id: 'typescript-build-error',
    name: 'TypeScript Build / Type Error',
    triggerPhrases: [
      'type error',
      'ts(',
      'is not assignable to type',
      'property does not exist on type',
      'argument of type',
      'ts2322',
      'ts2339',
      'ts2345',
    ],
    regexPatterns: [
      'TS\\d{4}:',
      "Type '(.*)' is not assignable to type '(.*)'",
      "Property '(.*)' does not exist on type '(.*)'",
      "Argument of type '(.*)' is not assignable",
    ],
    frameworks: ['typescript', 'react', 'nextjs'],
    category: 'type',
    severity: 'medium',
    likelyCauses: [
      'Passing a value of the wrong type to a function or component.',
      'Missing or incorrect type annotations.',
      'Trying to access a property that doesn\'t exist on the type.',
      'Incompatible type versions between packages.',
    ],
    fixGuidance: [
      'Read the TypeScript error message carefully — it tells you the expected vs. actual type.',
      'Use type narrowing (if/else, typeof, instanceof) before accessing type-specific properties.',
      'Add proper type annotations to your variables and function parameters.',
      'Use `as` type assertion only as a last resort.',
      'Update `@types/*` packages to match your dependency versions.',
    ],
    exampleSnippet: `// ❌ TS2345: Argument of type 'string' is not assignable to parameter of type 'number'
function double(n: number) { return n * 2; }
double("5"); // Error!

// ✅ Pass correct type
double(5);
// or convert
double(Number("5"));`,
    fixSnippet: `// Use proper types and type narrowing
function processValue(value: string | number) {
  if (typeof value === 'string') {
    return value.toUpperCase();
  }
  return value * 2;
}`,
    explanation:
      'TypeScript checks types at compile time. A type error means the compiler found a mismatch between the type you\'re using and the type it expects. While you can use `as` to override the compiler, it\'s better to fix the actual type mismatch to get full type safety benefits.',
    confidenceBoost: 20,
  },

  // ── 13. window is not defined ───────────────────────────────────
  {
    id: 'window-not-defined',
    name: 'window is not defined (SSR)',
    triggerPhrases: [
      'window is not defined',
      'document is not defined',
      'navigator is not defined',
      'localstorage is not defined',
      'self is not defined',
    ],
    regexPatterns: [
      'ReferenceError: window is not defined',
      'ReferenceError: document is not defined',
      'ReferenceError: localStorage is not defined',
    ],
    frameworks: ['nextjs', 'react'],
    category: 'ssr',
    severity: 'high',
    likelyCauses: [
      'Accessing browser-only APIs (`window`, `document`, `localStorage`) during server-side rendering.',
      'A third-party library that depends on `window` being imported at the module level.',
      'Not wrapping browser-only code in a `useEffect` or client-only check.',
    ],
    fixGuidance: [
      'Move browser API usage inside `useEffect` (runs only on the client).',
      'Add `\'use client\'` directive at the top of components using browser APIs.',
      'Use `typeof window !== \'undefined\'` guard for server-safe code.',
      'Use Next.js `dynamic()` with `{ ssr: false }` for client-only components.',
    ],
    exampleSnippet: `// ❌ Crashes during SSR
const width = window.innerWidth;

// ✅ Use in useEffect
const [width, setWidth] = useState(0);
useEffect(() => {
  setWidth(window.innerWidth);
}, []);`,
    fixSnippet: `'use client';
import { useState, useEffect } from 'react';

function WindowSize() {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    setWidth(window.innerWidth);
    const handleResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return <span>Width: {width}px</span>;
}`,
    explanation:
      'In Next.js (and other SSR frameworks), components first render on the server where browser APIs like `window`, `document`, and `localStorage` don\'t exist. Any code that accesses these must be wrapped in `useEffect` or conditionally executed only in the browser.',
    confidenceBoost: 30,
  },

  // ── 14. Null reference error ────────────────────────────────────
  {
    id: 'null-reference',
    name: 'Null Reference / TypeError null',
    triggerPhrases: [
      'cannot read properties of null',
      'null is not an object',
      'null reference',
      'typeerror: null',
    ],
    regexPatterns: [
      'Cannot read propert(?:y|ies) of null',
      'null is not an object',
    ],
    frameworks: ['react', 'nextjs', 'nodejs', 'typescript', 'generic'],
    category: 'runtime',
    severity: 'high',
    likelyCauses: [
      'DOM element not found (e.g., `document.getElementById` returns null).',
      'Accessing a React ref before it\'s attached.',
      'API returned `null` where you expected an object.',
      'Database query returned no result.',
    ],
    fixGuidance: [
      'Add null checks before accessing properties.',
      'Ensure DOM elements exist before accessing them.',
      'Check ref.current is not null before using it.',
      'Handle the null case explicitly in your code.',
    ],
    exampleSnippet: `// ❌ Crashes if ref is null
const width = myRef.current.offsetWidth;

// ✅ Null check
const width = myRef.current?.offsetWidth ?? 0;`,
    fixSnippet: `// Always guard against null
if (myRef.current) {
  const width = myRef.current.offsetWidth;
  // safe to use width
}`,
    explanation:
      'Similar to the undefined error, but with `null`. `null` is an intentional "no value" marker. This error commonly occurs with DOM queries returning null when an element doesn\'t exist, or React refs before they\'re attached.',
    confidenceBoost: 25,
  },

  // ── 15. JSON Parse error ────────────────────────────────────────
  {
    id: 'json-parse-error',
    name: 'JSON Parse Error',
    triggerPhrases: [
      'unexpected token',
      'json.parse',
      'syntaxerror: unexpected token',
      'is not valid json',
      'unexpected end of json input',
    ],
    regexPatterns: [
      'SyntaxError: Unexpected token.*in JSON',
      'Unexpected end of JSON input',
      'is not valid JSON',
    ],
    frameworks: ['react', 'nextjs', 'nodejs', 'generic'],
    category: 'runtime',
    severity: 'medium',
    likelyCauses: [
      'Server returned HTML (like an error page) instead of JSON.',
      'Empty response body being parsed as JSON.',
      'Malformed JSON string (trailing commas, single quotes, unquoted keys).',
      'API endpoint returned a non-JSON content type.',
    ],
    fixGuidance: [
      'Check the Content-Type header of the response.',
      'Log the raw response text before parsing: `console.log(await res.text())`.',
      'Check if the response status is OK before parsing.',
      'Handle empty responses gracefully.',
      'Validate JSON syntax with a linter or online tool.',
    ],
    exampleSnippet: `// ❌ Crashes if response isn't JSON
const data = await res.json();

// ✅ Check response before parsing
const text = await res.text();
try {
  const data = JSON.parse(text);
} catch (e) {
  console.error('Invalid JSON:', text.substring(0, 200));
}`,
    fixSnippet: `async function safeFetch(url: string) {
  const res = await fetch(url);
  const contentType = res.headers.get('content-type');

  if (!res.ok) {
    const text = await res.text();
    throw new Error(\`HTTP \${res.status}: \${text.substring(0, 200)}\`);
  }

  if (!contentType?.includes('application/json')) {
    throw new Error(\`Expected JSON, got \${contentType}\`);
  }

  return res.json();
}`,
    explanation:
      'JSON.parse throws a SyntaxError when the input string is not valid JSON. This commonly happens when an API returns an HTML error page, a 500 error, or an empty body instead of the expected JSON response. Always check the response status and content-type before parsing.',
    confidenceBoost: 22,
  },

  // ── 16. Network timeout ─────────────────────────────────────────
  {
    id: 'network-timeout',
    name: 'Network Timeout',
    triggerPhrases: [
      'timeout',
      'timed out',
      'etimedout',
      'request timeout',
      'gateway timeout',
      'connect timeout',
    ],
    regexPatterns: [
      'ETIMEDOUT',
      'timeout.*exceeded',
      '504 Gateway Timeout',
      'request.*timed? out',
    ],
    frameworks: ['react', 'nextjs', 'nodejs', 'generic'],
    category: 'fetch',
    severity: 'medium',
    likelyCauses: [
      'Server is taking too long to respond.',
      'Network connection is unstable or slow.',
      'DNS resolution failure.',
      'Server is overloaded or down.',
      'Timeout threshold set too low.',
    ],
    fixGuidance: [
      'Increase the timeout value if appropriate.',
      'Add retry logic with exponential backoff.',
      'Check the server\'s health and response times.',
      'Use AbortController with a timeout signal.',
      'Implement loading states and error recovery UI.',
    ],
    exampleSnippet: `// ❌ No timeout handling
const data = await fetch('/api/slow-endpoint');

// ✅ Fetch with timeout
const controller = new AbortController();
const timeoutId = setTimeout(() => controller.abort(), 10000);
try {
  const res = await fetch('/api/data', { signal: controller.signal });
  clearTimeout(timeoutId);
} catch (err) {
  if (err.name === 'AbortError') {
    console.error('Request timed out');
  }
}`,
    fixSnippet: `async function fetchWithTimeout(url: string, timeoutMs = 10000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);
    return await res.json();
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error(\`Request to \${url} timed out after \${timeoutMs}ms\`);
    }
    throw error;
  }
}`,
    explanation:
      'A timeout occurs when a request takes longer than the allowed duration. In browser environments, there\'s no default timeout for fetch(), so you need to implement one using AbortController. On the server side, most HTTP clients have configurable timeout settings.',
    confidenceBoost: 18,
  },

  // ── 17. API 404 ─────────────────────────────────────────────────
  {
    id: 'api-404',
    name: '404 from API Endpoint',
    triggerPhrases: [
      '404',
      'not found',
      'endpoint not found',
      'route not found',
      'page not found',
    ],
    regexPatterns: [
      '404 Not Found',
      'HTTP.*404',
      'Error: Not Found',
    ],
    frameworks: ['react', 'nextjs', 'nodejs', 'generic'],
    category: 'fetch',
    severity: 'medium',
    likelyCauses: [
      'The API route/URL doesn\'t exist or has a typo.',
      'API route file is in the wrong directory.',
      'In Next.js, the route handler file is not named correctly (should be `route.ts`).',
      'Server path is case-sensitive.',
      'API was moved or deprecated.',
    ],
    fixGuidance: [
      'Double-check the API URL for typos.',
      'Verify the route handler file exists at the correct path.',
      'In Next.js, ensure the file is named `route.ts` (not `route.tsx` or `index.ts`).',
      'Check the server logs for incoming requests.',
      'Test the endpoint directly with curl or Postman.',
    ],
    exampleSnippet: `// ❌ Wrong path
fetch('/api/user/profile'); // endpoint doesn't exist

// ✅ Correct path matching your file structure
// File: src/app/api/users/[id]/route.ts
fetch('/api/users/123');`,
    fixSnippet: `// Verify your Next.js API route file structure:
// src/app/api/users/route.ts      → GET /api/users
// src/app/api/users/[id]/route.ts → GET /api/users/:id

// Always check response status
const res = await fetch('/api/users');
if (res.status === 404) {
  console.error('API endpoint not found. Check your route path.');
}`,
    explanation:
      'A 404 error means the server could not find the requested resource. For API routes, this usually means the URL is wrong, the route handler doesn\'t exist, or the file is in the wrong directory. In Next.js, API routes must follow the App Router file conventions.',
    confidenceBoost: 20,
  },

  // ── 18. Unhandled promise rejection ─────────────────────────────
  {
    id: 'unhandled-promise-rejection',
    name: 'Unhandled Promise Rejection',
    triggerPhrases: [
      'unhandled promise rejection',
      'unhandledpromiserejection',
      'unhandled rejection',
      'promise rejection',
    ],
    regexPatterns: [
      'Unhandled(?:Promise)?Rejection',
      'UnhandledPromiseRejection',
    ],
    frameworks: ['react', 'nextjs', 'nodejs', 'generic'],
    category: 'async',
    severity: 'high',
    likelyCauses: [
      'A Promise rejected and there\'s no `.catch()` handler or try/catch.',
      'Async function throws but the caller doesn\'t await or catch it.',
      'An error in a Promise chain with no error handling.',
    ],
    fixGuidance: [
      'Always use try/catch with async/await.',
      'Add `.catch()` to every Promise chain.',
      'In Node.js, listen for `unhandledRejection` events globally.',
      'Check if all async functions are being awaited.',
    ],
    exampleSnippet: `// ❌ Unhandled rejection
async function load() {
  const res = await fetch('/api/fail'); // may throw
  return res.json();
}
load(); // rejection not caught!

// ✅ Handle the error
load().catch(err => console.error('Load failed:', err));`,
    fixSnippet: `// Always use try/catch with async/await
async function loadData() {
  try {
    const res = await fetch('/api/data');
    if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
    return await res.json();
  } catch (error) {
    console.error('Failed to load data:', error);
    return null; // or throw to let caller handle
  }
}

// If calling without await, add .catch()
loadData().catch(console.error);`,
    explanation:
      'An unhandled Promise rejection occurs when a Promise fails (rejects) and there\'s no error handler. In Node.js, this can crash your application. Always wrap async operations in try/catch or add .catch() handlers to Promise chains.',
    confidenceBoost: 22,
  },

  // ── 19. Async/await misuse ──────────────────────────────────────
  {
    id: 'async-await-misuse',
    name: 'Async/Await Misuse',
    triggerPhrases: [
      'await is only valid in async',
      'promise { <pending> }',
      '[object promise]',
      'promise pending',
      'not a function async',
    ],
    regexPatterns: [
      'await is only valid in async function',
      'Promise \\{ <pending> \\}',
      '\\[object Promise\\]',
    ],
    frameworks: ['react', 'nextjs', 'nodejs', 'typescript', 'generic'],
    category: 'async',
    severity: 'medium',
    likelyCauses: [
      'Using `await` outside of an `async` function.',
      'Forgot to `await` a Promise, getting the Promise object instead of its value.',
      'Passing an async function where a sync function is expected.',
      'Not understanding that async functions always return Promises.',
    ],
    fixGuidance: [
      'Mark the containing function as `async`.',
      'Always `await` async function calls when you need the result.',
      'Don\'t use `async` in array methods like `forEach` — use `Promise.all` with `.map()` instead.',
      'If you see `[object Promise]`, you forgot to await.',
    ],
    exampleSnippet: `// ❌ Missing await — renders "[object Promise]"
function UserName({ id }) {
  const user = fetchUser(id); // returns Promise
  return <div>{user.name}</div>; // shows [object Promise]
}

// ✅ Use state + useEffect for async data
function UserName({ id }) {
  const [user, setUser] = useState(null);
  useEffect(() => {
    fetchUser(id).then(setUser);
  }, [id]);
  return <div>{user?.name ?? 'Loading...'}</div>;
}`,
    fixSnippet: `// Don't: forEach with async (doesn't await properly)
items.forEach(async (item) => {
  await processItem(item); // runs in parallel, not sequential
});

// Do: Use for...of for sequential
for (const item of items) {
  await processItem(item);
}

// Or Promise.all for parallel
await Promise.all(items.map(item => processItem(item)));`,
    explanation:
      'async/await is syntactic sugar for Promises. Common mistakes include: forgetting `await` (resulting in a Promise object instead of a value), using `await` outside an `async` function, or using `async` with `forEach` (which doesn\'t respect the returned Promises).',
    confidenceBoost: 20,
  },

  // ── 20. Router misuse ──────────────────────────────────────────
  {
    id: 'router-misuse',
    name: 'Next.js / React Router Misuse',
    triggerPhrases: [
      'useRouter',
      'router.push',
      'next/router',
      'next/navigation',
      'usePathname',
      'useSearchParams',
      'invariant failed',
    ],
    regexPatterns: [
      'useRouter.*must be used within',
      'Invariant failed',
      'NextRouter was not mounted',
      "Cannot read.*'push'.*of null",
    ],
    frameworks: ['nextjs', 'react'],
    category: 'routing',
    severity: 'medium',
    likelyCauses: [
      'In Next.js 13+, importing from `next/router` instead of `next/navigation`.',
      'Using `useRouter` in a Server Component (it\'s client-only).',
      'Router not available in the current context (no Router provider).',
      'Using React Router hooks outside of a `<Router>` component.',
    ],
    fixGuidance: [
      'In Next.js App Router, import from `next/navigation`, not `next/router`.',
      'Add `\'use client\'` to components using router hooks.',
      'Ensure your component is within a Router provider.',
      'For Server Components, use `redirect()` from `next/navigation` instead.',
    ],
    exampleSnippet: `// ❌ Wrong import in Next.js App Router
import { useRouter } from 'next/router'; // Pages Router only!

// ✅ Correct for App Router
import { useRouter } from 'next/navigation';`,
    fixSnippet: `'use client';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';

function MyComponent() {
  const router = useRouter();
  const pathname = usePathname();

  const handleClick = () => {
    router.push('/dashboard');
  };

  return <button onClick={handleClick}>Go to Dashboard</button>;
}`,
    explanation:
      'Next.js has two routing systems: the Pages Router (older, `next/router`) and the App Router (newer, `next/navigation`). Using the wrong import will cause errors. Additionally, router hooks only work in Client Components — Server Components should use `redirect()` instead.',
    confidenceBoost: 25,
  },

  // ── 21. Event handler mismatch ──────────────────────────────────
  {
    id: 'event-handler-mismatch',
    name: 'Event Handler Type Mismatch',
    triggerPhrases: [
      'is not a function onClick',
      'expected a function',
      'this.handleClick',
      'cannot read property of undefined onclick',
      'bind',
    ],
    regexPatterns: [
      "(.*)onClick.*is not a function",
      'Expected.*function.*got',
    ],
    frameworks: ['react', 'nextjs', 'generic'],
    category: 'runtime',
    severity: 'medium',
    likelyCauses: [
      'Calling the function immediately instead of passing a reference: `onClick={handleClick()}` vs `onClick={handleClick}`.',
      'Wrong `this` binding in class components.',
      'Passing the wrong prop to an event handler.',
      'Passing a non-function value to an event handler prop.',
    ],
    fixGuidance: [
      'Pass a function reference, not a function call: `onClick={handleClick}` (no parentheses).',
      'If you need to pass arguments, use an arrow function: `onClick={() => handleClick(id)}`.',
      'In class components, bind methods in the constructor or use arrow function class fields.',
    ],
    exampleSnippet: `// ❌ Calls immediately, passes return value
<button onClick={handleClick()}>Click</button>

// ✅ Passes function reference
<button onClick={handleClick}>Click</button>

// ✅ With arguments, wrap in arrow function
<button onClick={() => handleClick(id)}>Click</button>`,
    fixSnippet: `// Correct event handler patterns
<button onClick={handleClick}>No args</button>
<button onClick={() => handleClick(id)}>With args</button>
<button onClick={(e) => { e.preventDefault(); handleSubmit(); }}>Form</button>`,
    explanation:
      'In React, event handler props expect a function reference. A common mistake is adding parentheses which calls the function immediately during render, passing the return value instead of the function itself. Use `onClick={fn}` not `onClick={fn()}`.',
    confidenceBoost: 20,
  },

  // ── 22. Missing key prop ────────────────────────────────────────
  {
    id: 'key-prop-missing',
    name: 'Missing Key Prop in List',
    triggerPhrases: [
      'unique "key" prop',
      'key prop',
      'each child in a list should have a unique',
      'missing key',
    ],
    regexPatterns: [
      'Each child in a list should have a unique "key" prop',
      'Warning:.*key prop',
    ],
    frameworks: ['react', 'nextjs'],
    category: 'runtime',
    severity: 'low',
    likelyCauses: [
      'Rendering a list with `.map()` without providing a `key` prop.',
      'Using array index as key (unstable if list order changes).',
      'Key values are not unique among siblings.',
    ],
    fixGuidance: [
      'Add a unique `key` prop to each element in a `.map()` call.',
      'Use a stable, unique identifier (like `id`) — not the array index.',
      'Keys must be unique among siblings, but don\'t need to be globally unique.',
    ],
    exampleSnippet: `// ❌ Missing key
items.map(item => <li>{item.name}</li>);

// ⚠️ Index as key (not ideal)
items.map((item, i) => <li key={i}>{item.name}</li>);

// ✅ Stable unique key
items.map(item => <li key={item.id}>{item.name}</li>);`,
    fixSnippet: `// Always use a unique, stable identifier as key
{items.map(item => (
  <li key={item.id}>
    {item.name}
  </li>
))}`,
    explanation:
      'React uses the `key` prop to track which items in a list changed, were added, or removed. Without keys, React may re-render items incorrectly or inefficiently. Keys should be stable (don\'t change between renders), unique among siblings, and not use the array index (which is unstable when the list order changes).',
    confidenceBoost: 15,
  },

  // ── 23. Too many re-renders ─────────────────────────────────────
  {
    id: 'too-many-rerenders',
    name: 'Too Many Re-renders',
    triggerPhrases: [
      'too many re-renders',
      'infinite loop',
      'maximum update depth',
      'react limits the number of renders',
    ],
    regexPatterns: [
      'Too many re-renders',
      'React limits the number of renders',
      'Maximum update depth exceeded',
    ],
    frameworks: ['react', 'nextjs'],
    category: 'hooks',
    severity: 'critical',
    likelyCauses: [
      'Calling `setState` directly in the component body (not in an event handler or effect).',
      'Calling a function in `onClick` instead of passing a reference.',
      'State update inside render causes re-render, which causes state update again.',
      'Infinite loop from useEffect with bad dependencies.',
    ],
    fixGuidance: [
      'Never call `setState` directly during render — move it to `useEffect` or event handlers.',
      'Double-check `onClick`: use `onClick={fn}` not `onClick={fn()}`.',
      'Check useEffect dependency arrays for objects/functions that are recreated every render.',
      'Use `useMemo` and `useCallback` to stabilize dependencies.',
    ],
    exampleSnippet: `// ❌ setState during render → infinite loop
function Counter() {
  const [count, setCount] = useState(0);
  setCount(count + 1); // BANG! Infinite re-renders
  return <div>{count}</div>;
}

// ✅ Update state in event handler
function Counter() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <p>{count}</p>
      <button onClick={() => setCount(c => c + 1)}>+</button>
    </div>
  );
}`,
    fixSnippet: `// Rule: Never setState unconditionally during render
// ✅ In event handler
const handleClick = () => setCount(c => c + 1);

// ✅ In useEffect (with proper deps)
useEffect(() => {
  if (shouldUpdate) {
    setCount(newValue);
  }
}, [shouldUpdate, newValue]);`,
    explanation:
      'React calls your component function to render UI. If that function calls `setState`, React schedules a re-render. If the next render also calls `setState`, you get an infinite loop. React detects this and throws "Too many re-renders." The fix is to only update state in response to events or effects, never unconditionally during render.',
    confidenceBoost: 30,
  },
];
