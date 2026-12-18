import crypto from 'node:crypto';
import assert from 'node:assert/strict';

const secret = 'test_webhook_secret_123';
const body = JSON.stringify({ event: 'payment.captured', payload: { payment: { entity: { id: 'pay_123', order_id: 'order_123' } } } });
const validSig = crypto.createHmac('sha256', secret).update(body).digest('hex');

// 1. Valid signature timing-safe check
const expectedBuf = Buffer.from(validSig, 'utf8');
const receivedBuf = Buffer.from(validSig, 'utf8');
assert.equal(crypto.timingSafeEqual(expectedBuf, receivedBuf), true, 'Valid signature must pass');

// 2. Wrong signature check
const wrongBuf = Buffer.from('0'.repeat(validSig.length), 'utf8');
assert.equal(crypto.timingSafeEqual(expectedBuf, wrongBuf), false, 'Wrong signature must fail');

console.log('Webhook signature verification checks passed.');
