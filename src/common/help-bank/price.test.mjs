import test from 'node:test';
import assert from 'node:assert/strict';
import { parsePounds, priceLabel } from './price.ts';

test('items show an amount, or Free for 0', () => {
  assert.equal(priceLabel({ type: 'ITEM', itemPricePence: 0, roomPrice: null }), 'Free');
  assert.equal(priceLabel({ type: 'ITEM', itemPricePence: 1250, roomPrice: null }), '£12.50');
  assert.equal(priceLabel({ type: 'ITEM', itemPricePence: 4000, roomPrice: null }), '£40');
  assert.equal(priceLabel({ type: 'ITEM', itemPricePence: null, roomPrice: null }), null);
});

test('services and rooms show the price in words', () => {
  assert.equal(
    priceLabel({ type: 'SERVICE', itemPricePence: null, roomPrice: '£15–£25 an hour' }),
    '£15–£25 an hour',
  );
  assert.equal(priceLabel({ type: 'ROOM', itemPricePence: null, roomPrice: ' ' }), null);
});

test('typed prices are read as pence', () => {
  assert.equal(parsePounds('0'), 0);
  assert.equal(parsePounds('12'), 1200);
  assert.equal(parsePounds('12.5'), 1250);
  assert.equal(parsePounds('£ 12.05'), 1205);
  assert.equal(parsePounds(''), null);
  assert.equal(parsePounds('twelve'), null);
  assert.equal(parsePounds('12.555'), null);
});
