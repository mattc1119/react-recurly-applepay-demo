# Apple Pay Demo (React + Recurly)

This is a small demo for integrating **Apple Pay** with `@recurly/react-recurly`. It showcases a working Apple Pay button, logs session events, and handles tokenization using Recurly.js.

Before proceeding, make sure your Recurly site is configured to accept Apple Pay:

* The site must be in **Development mode**.
* Apple Pay must be enabled on a supported gateway:

  * **Braintree**: [Setup documentation] (https://docs.recurly.com/recurly-subscriptions/docs/apple-pay-on-the-web#braintree-setup)
  * **Other gateways**: You’ll need to upload payment processing certificates and keys to your site’s Apple Pay configuration. [See documentation](https://docs.recurly.com/recurly-subscriptions/docs/apple-pay-on-the-web#configuration-in-apple-and-recurly)


### References

* [Generating Apple Pay CSRs](https://support.recurly.com/hc/en-us/articles/14973688336276-Generating-Apple-Pay-CSRs)
* [Apple Pay with Braintree Setup](https://support.recurly.com/hc/en-us/articles/15002240444052-Apple-Pay-with-Braintree-Sandbox-Setup-Guide)


---

## Setup

1. **Clone repo & install dependencies**

```bash
git clone <repo-url>
cd apple-pay-demo
npm install
```

Requirements: Node.js (v18+ recommended) and Vite for development.

---

2. **Generate OpenSSL certificates for local HTTPS**

Apple Pay requires a secure context (HTTPS) even in development. Generate self-signed certificates:

```bash
mkdir certs
cd certs
openssl genrsa -out localhost.key 2048
openssl req -new -key localhost.key -out localhost.csr
openssl x509 -req -days 365 -in localhost.csr -signkey localhost.key -out localhost.crt
```

* Key file: `certs/localhost.key`
* Certificate: `certs/localhost.crt`

---

3. **Add your Recurly Public API Key**

Include it in the `<RecurlyProvider>` in `App.jsx`:

```js
<RecurlyProvider publicKey={'xxx-xxxxxxxxxxxx'}>
    <Elements>
        <RouterProvider router={router} />
    </Elements>
</RecurlyProvider>
```

Also include it as `PUBLIC_API_KEY` in `.env`, along with your private API key (`PRIVATE_API_KEY`).

---

4. **Configure Vite for HTTPS**

Update `vite.config.js`:

```js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  server: {
    https: {
      key: fs.readFileSync(path.resolve(__dirname, 'certs/localhost.key')),
      cert: fs.readFileSync(path.resolve(__dirname, 'certs/localhost.crt')),
    },
    port: 5173
  }
});
```

This allows the dev server to run over HTTPS, which Apple Pay requires.

---

## Running the Demo

```bash
npm run dev
```

Open your browser at [https://localhost:5173](https://localhost:5173).

You should see:

* Apple Pay button ( Pay)
* Total amount displayed
* Live session logs

Click the Apple Pay button to start a session. The demo logs events and displays the Recurly token on success.

---

![Apple Pay Demo, page load](assets/apple-pay-demo-i.png)


![Apple Pay Demo, session started](assets/apple-pay-demo-ii.png)


---

## Notes

* **Event logging**: Duplicate logs are compressed with a count to reduce noise.
* **Cleanup**: The demo does not null the Apple Pay session on unmount to avoid Recurly `billingContact` errors. Safe for single-page demos.


---

## References

* [Recurly.js Apple Pay Documentation](https://docs.recurly.com/docs/apple-pay)
* [Apple Pay JS Reference](https://developer.apple.com/documentation/apple_pay_on_the_web)
* [Vite HTTPS Dev Server](https://vitejs.dev/config/#server-https)