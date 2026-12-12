import test from 'node:test';
import assert from 'node:assert/strict';
import { venueLinks } from './venue.js';

test('map links encode the campus venue without adding URL parameters from user input', () => {
  const venue = '학관 1층 & 2층 #공연장';
  const links = venueLinks(venue);
  for (const [key, parameter] of [['search', 'query'], ['directions', 'destination']]) {
    const url = new URL(links[key]);
    assert.equal(url.origin, 'https://www.google.com');
    assert.equal(url.searchParams.get(parameter), `한동대학교 ${venue}`);
    assert.equal(url.searchParams.get('api'), '1');
    assert.equal(url.hash, '');
  }
  assert.equal(new URL(links.embed).searchParams.get('q'), `한동대학교 ${venue}`);
  assert.equal(venueLinks().query, '한동대학교');
  assert.equal(venueLinks(' 한동대학교 효암채플 ').query, '한동대학교 효암채플');
});
