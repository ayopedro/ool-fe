import test from 'node:test';
import assert from 'node:assert/strict';
import { contactHref, whatsappDigits } from './contact.ts';

test('WhatsApp numbers keep their country code', () => {
  assert.equal(whatsappDigits('+44 7700 900123'), '447700900123');
  assert.equal(whatsappDigits('0044 (7700) 900-123'), '447700900123');
  assert.equal(whatsappDigits('07700 900123'), null);
  assert.equal(whatsappDigits('+44 77'), null);
});

test('WhatsApp links fill in a message with a link to the offer', () => {
  const href = contactHref(
    { method: 'WHATSAPP', whatsapp: '447700900123', email: null },
    { id: 'o1', title: 'Baby cot', sharedBy: 'Mary' },
    'https://rccgsouthampton.org',
  );
  assert.ok(href.startsWith('https://wa.me/447700900123?text='));
  assert.equal(
    decodeURIComponent(href.split('text=')[1]),
    'Hi Mary, I’m interested in “Baby cot” on the Oasis of Life Help Bank: https://rccgsouthampton.org/portal/help-bank?offer=o1',
  );
});

test('email is the fallback', () => {
  const href = contactHref(
    { method: 'EMAIL', whatsapp: null, email: 'mary@example.org' },
    { id: 'o1', title: 'Baby cot', sharedBy: null },
    'https://rccgsouthampton.org',
  );
  assert.ok(
    href.startsWith('mailto:mary@example.org?subject=Help%20Bank%3A%20Baby%20cot&body=Hi%2C'),
  );
});
