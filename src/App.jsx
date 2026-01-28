import React from 'react';

import {
    createBrowserRouter,
    RouterProvider
} from 'react-router-dom';

import {
    RecurlyProvider,
    Elements,
} from '@recurly/react-recurly';

import ApplePayDemo from './components/ApplePayDemo';

{/* React Router Config */ }
const router = createBrowserRouter([
    {
        path: '/',
        index: true, element: <ApplePayDemo />
    }
]);

export default function App() {
    return (
        <RecurlyProvider publicKey={PUBLIC_KEY}>
            <Elements>
                <RouterProvider router={router} />
            </Elements>
        </RecurlyProvider>
    );
}