import React from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

/** Renders the way the app does: inside a fresh TanStack Query cache, so pages that load data can render. */
export function renderToStaticMarkup(element) {
  return render(React.createElement(QueryClientProvider, { client: new QueryClient() }, element));
}
