import { it, describe } from 'node:test'
import { strictEqual, throws, doesNotThrow } from 'node:assert/strict'
import { getRobotsTxt } from './utils.js'

describe('getRobotsTxt', () => {
  it('outputs an empty file if no params', () => {
    strictEqual(getRobotsTxt({}), '')
  })
  it('throws if siteMapURL is not an absolute URL', () => {
    throws(() => getRobotsTxt({ sitemapURL: 'invalid' }))
    throws(() => getRobotsTxt({ sitemapURL: 'example.com/sitemap.xml' }))
  })
  it('allows valid sitemapURL', () => {
    doesNotThrow(() => getRobotsTxt({ sitemapURL: 'http://example.com/sitemap.xml' }))
    strictEqual(getRobotsTxt({ sitemapURL: 'http://example.com/sitemap.xml' }), 'Sitemap: http://example.com/sitemap.xml')
    doesNotThrow(() => getRobotsTxt({ sitemapURL: 'https://example.com/sitemap.xml' }))
    strictEqual(getRobotsTxt({ sitemapURL: 'https://example.com/sitemap.xml' }), 'Sitemap: https://example.com/sitemap.xml')
  })
  it('throws if a path rule has no paths', () => {
    throws(() => getRobotsTxt({ rules: new Map([['*', []]]) }))
  })
  it('writes path rules', () => {
    let result = getRobotsTxt({
      rules: new Map([
        ['*', [{ disallow: '/404.html' }]]
      ])
    })
    strictEqual(result, 'User-agent: *\nDisallow: /404.html')
    result = getRobotsTxt({
      sitemapURL: 'http://example.com/sitemap.xml',
      rules: new Map([
        ['*', [{ disallow: '/404.html' }]],
        [['agent1', 'agent2', 'agent3'], [{ disallow: '/1' }, { disallow: '/2' }, { allow: '/3' }]]
      ])
    })
    strictEqual(result, 'Sitemap: http://example.com/sitemap.xml\n\nUser-agent: *\nDisallow: /404.html\n\nUser-agent: agent1\nUser-agent: agent2\nUser-agent: agent3\nDisallow: /1\nDisallow: /2\nAllow: /3')
  })
})
