import assert from 'node:assert/strict';
import { afterEach, describe, it, vi } from 'vitest';
import { getProvider, listProviders } from '@/providers/registry';
import { featured } from '@/services/catalog';
import { search } from '@/services/search';

afterEach(() => vi.unstubAllGlobals());

describe('provider registry', () => {
  it('orders movieBoxWeb first and rejects unknown ids', () => {
    assert.strictEqual(listProviders().length, 2);
    assert.strictEqual(getProvider('movieBoxWeb').id, 'movieBoxWeb');
    assert.throws(() => getProvider('nope'), /Unknown provider/);
  });
});

describe('provider catalogs', () => {
  it('combines browse feeds and resolves relative and protocol-relative artwork', async () => {
    vi.stubGlobal('fetch', async (input: string | URL) => {
      const url = new URL(input);
      if (url.hostname === 'officialmoviebox.com' && url.pathname === '/') {
        return new Response('<a href="/moviesDetail/space"><img alt="Space" src="/space.jpg"></a>');
      }
      if (url.hostname === 'anikototv.to' && url.search === '?page=1') {
        return new Response(`
          <div class="items"><div class="item"><div class="info">
            <a class="name" href="/watch/anime">Anime</a>
          </div><img src="//anikototv.to/anime.jpg"></div></div>
        `);
      }
      throw new Error(`Unexpected request: ${url}`);
    });

    const { rails } = await featured();
    assert.deepEqual(
      rails.map(({ heading, items }) => [heading, items[0]?.displayTitle, items[0]?.posterUrl]),
      [
        ['MovieBox Web', 'Space', 'https://officialmoviebox.com/space.jpg'],
        ['Anikoto', 'Anime', 'https://anikototv.to/anime.jpg'],
      ],
    );
  });

  it('returns search results from an available provider when another provider fails', async () => {
    vi.stubGlobal('fetch', async (input: string | URL) => {
      const url = new URL(input);
      assert.equal(url.searchParams.get('keyword'), 'fictional anime');
      if (url.hostname === 'officialmoviebox.com') return new Response(null, { status: 503 });
      assert.equal(url.hostname, 'anikototv.to');
      return new Response(`
        <div class="items"><div class="item"><div class="info">
          <a class="name" href="/watch/fictional-anime">Fictional Anime</a>
        </div><img data-src="/anime.jpg"></div></div>
      `);
    });

    const results = await search('fictional anime');
    assert.equal(results.length, 1);
    assert.equal(results[0]?.providerId, 'anikoto');
    assert.equal(results[0]?.posterUrl, 'https://anikototv.to/anime.jpg');
  });
});
