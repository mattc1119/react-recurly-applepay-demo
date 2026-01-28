// ApplePayDemo.jsx
import React, { useEffect, useRef, useState } from 'react';
import { useRecurly } from '@recurly/react-recurly';
import uuid from 'react-uuid';

function ApplePayButton({ total, currency, accountDetails, onTokenReady, log }) {
    const recurly = useRecurly();
    const applePayRef = useRef(null);
    const [isReady, setIsReady] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);

    const hasInitializedRef = useRef(false);

    useEffect(() => {
        if (!recurly || applePayRef.current) return;
        if (!window.ApplePaySession?.canMakePayments()) {
            console.warn('Apple Pay not available in this browser/device');
            return;
        }
        if (!total || !accountDetails?.country) {
            console.warn('Apple Pay not ready — missing total or account country');
            return;
        }

        console.log('Creating Apple Pay session', { total, currency, accountDetails });


        const applePay = recurly.ApplePay({
            country: accountDetails.country,
            currency,
            label: 'Demo Merchant',
            total,
            form: {
                first_name: accountDetails.firstName,
                last_name: accountDetails.lastName,
                address1: accountDetails.street1,
                city: accountDetails.city,
                region: accountDetails.region,
                postal_code: accountDetails.postalCode,
                country: accountDetails.country,
            },
            callbacks: {
                onPaymentAuthorized: ({ payment }) => {
                    console.log('Apple Pay authorized', payment);
                    setIsProcessing(true);
                    /* 
                            console.log('RAW Apple Pay payment:', payment);
                    console.log('billingContact:', payment?.billingContact);
                    console.log('shippingContact:', payment?.shippingContact);
                    */
                    onTokenReady(payment.recurlyToken.id);

                },
                onPaymentCancelled: () => {
                    log('Payment cancelled');
                    setIsProcessing(false);

                },
            },
            braintree: {
                clientAuthorization: 'sandbox_yk5s8k4s_frnwqj32cdjq89f2'
            }
        });

        applePay.on('ready', () => {
            log('Apple Pay ready');
            setIsReady(true);
        });



        applePay.on('cancel', () => console.log('Apple Pay session cancelled'));
        applePay.on('error', (err) => console.error('Apple Pay error', err));

        applePayRef.current = applePay;


    }, [recurly, onTokenReady]);

    if (!isReady) return null;


    return (
        <button
            type="button"
            disabled={isProcessing}
            onClick={() => {
                log('Beginning Apple Pay session');
                applePayRef.current?.begin();
            }}
            style={{
                ...styles.applePayButton,
                opacity: isProcessing ? 0.6 : 1,
                cursor: isProcessing ? 'not-allowed' : 'pointer',
            }}
        >
            {isProcessing ? 'Processing…' : ' Pay'}
        </button>
    );
}

export default function ApplePayDemo() {
    const [logs, setLogs] = useState([]);
    const [token, setToken] = useState(null);

    const log = (message) => {
        console.log(message);

        setLogs((prev) => {
            const last = prev[prev.length - 1];

            if (last?.message === message) {
                return [
                    ...prev.slice(0, -1),
                    {
                        ...last,
                        count: last.count + 1,
                    },
                ];
            }

            return [
                ...prev,
                {
                    message,
                    time: new Date().toLocaleTimeString(),
                    count: 1,
                },
            ];
        });
    };

    const accountDetails = {
        firstName: 'John',
        lastName: 'Doe',
        street1: '1 Infinite Loop',
        city: 'Cupertino',
        region: 'CA',
        postalCode: '95014',
        country: 'US',
    };

    const total = 999;
    const currency = 'USD';

    const handleApplePayToken = async (tokenId) => {
        log(`Received token: ${tokenId}`);
        setToken(tokenId);

        const body = {
            accountCode: uuid(),
            accountInfo: accountDetails,
            token_id: tokenId,
            plan_code: 'demo_plan',
            plan_quantity: 1,
        };

        try {
            const res = await fetch('/api/purchase', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            }).then((r) => r.json());

            log(res.success ? 'Purchase successful' : 'Purchase failed');
        } catch {
            log('Purchase error');
        }
    };

    return (
        <div style={styles.page}>
            <div style={styles.card}>
                <h1>Apple Pay Demo</h1>

                <div style={styles.totalRow}>
                    <span>Total</span>
                    <strong>
                        ${(total / 100).toFixed(2)} {currency}
                    </strong>
                </div>

                <ApplePayButton
                    total={total}
                    currency={currency}
                    accountDetails={accountDetails}
                    onTokenReady={handleApplePayToken}
                    log={log}
                />

                <div style={styles.statusPanel}>
                    <h3>Status</h3>

                    {token && (
                        <div style={styles.tokenBox}>
                            <strong>Token</strong>
                            <code>{token}</code>
                        </div>
                    )}

                    <ul style={styles.logList}>
                        {logs.map((l, i) => (
                            <li key={i}>
                                <span style={styles.time}>{l.time}</span>
                                {l.message}
                                {l.count > 1 && (
                                    <span style={styles.count}> ×{l.count}</span>
                                )}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}

const styles = {
    page: {
        minHeight: '100vh',
        background: '#f5f7fa',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont',
    },
    card: {
        background: '#fff',
        borderRadius: '14px',
        padding: '2rem',
        width: '100%',
        maxWidth: '460px',
        boxShadow: '0 12px 35px rgba(0,0,0,0.1)',
    },
    totalRow: {
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: '1.5rem',
        fontSize: '1.1rem',
    },
    applePayButton: {
        width: '100%',
        height: '48px',
        background: '#000',
        color: '#fff',
        fontSize: '1.15rem',
        fontWeight: 500,
        borderRadius: '8px',
        border: 'none',
        marginBottom: '1.5rem',
    },
    statusPanel: {
        background: '#f9fafb',
        borderRadius: '10px',
        padding: '1rem',
        fontSize: '0.9rem',
    },
    logList: {
        listStyle: 'none',
        padding: 0,
        margin: 0,
        maxHeight: '160px',
        overflowY: 'auto',
    },
    time: {
        color: '#6b7280',
        marginRight: '0.5rem',
        fontSize: '0.8rem',
    },
    count: {
        marginLeft: '0.25rem',
        color: '#6b7280',
        fontSize: '0.8rem',
    },
    tokenBox: {
        background: '#fff',
        padding: '0.5rem',
        borderRadius: '6px',
        marginBottom: '0.75rem',
        wordBreak: 'break-all',
        fontSize: '0.8rem',
    },
};
