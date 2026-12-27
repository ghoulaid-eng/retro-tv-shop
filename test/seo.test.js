'use strict';
const assert = require('node:assert/strict');
const { test } = require('node:test');
const seo = require('../seo');

test('homepage has branded canonical, title, meta and organization markup', () => {
    const page = seo.basePage();
    assert.equal(page.url, 'https://www.sipofghoulaid.com/');
    assert.match(page.title, /Sip of Ghoulaid/);
    assert.equal(page.schema['@graph'][0].alternateName, 'Ghoulaid');
    assert.match(seo.metadataHtml(page), /name="description"/);
    assert.match(seo.metadataHtml(page), /rel="canonical"/);
});
test('public shop and private account query routes are distinct', () => {
    assert.match(seo.basePage('shop').url, /channel=shop/);
    assert.equal(seo.basePage('account').noindex, true);
    assert.equal(seo.basePage('shop', true).noindex, true);
});
test('product canonical and genuine out-of-stock offer use catalog data', () => {
    const page = seo.productPage({handle:'rest-in-pieces',name:'Rest in Pieces',description:'Four mini candles.',images:['assets/products/rest-in-pieces/01.jpeg'],priceSource:'server',listingPrice:20,available:false,variantDetails:[{price:20}]});
    assert.equal(page.url, 'https://www.sipofghoulaid.com/product/rest-in-pieces');
    assert.equal(page.schema.offers.price,'20.00');
    assert.equal(page.schema.offers.availability,'https://schema.org/OutOfStock');
    assert.equal(page.image, 'https://www.sipofghoulaid.com/assets/products/rest-in-pieces/01.jpeg');
    assert.match(page.title,/Mini Undead Head Candles/);
});
test('unverified stock and different variant prices do not produce misleading offers', () => {
    assert.equal(seo.productPage({name:'A',handle:'a',listingPrice:20,available:true}).schema.offers,undefined);
    assert.equal(seo.productPage({name:'A',handle:'a',listingPrice:20,available:true,priceSource:'server',variantDetails:[{price:20},{price:30}]}).schema.offers,undefined);
});
test('SEO HTML escapes untrusted text and JSON-LD closing script tags', () => {
    const page=seo.productPage({name:'Bad "</script><script>alert(1)</script>', handle:'x',description:'& "evil" </script>'});
    const html=seo.metadataHtml(page);
    assert.match(html,/&quot;/);
    assert.equal((html.match(/<\/script>/g)||[]).length,1);
    assert.match(html,/\\u003c/);
    assert.doesNotMatch(html,/<script>alert/);
});
test('sitemap has only actual public links and no duplicate or private URLs', () => {
    const xml=seo.sitemap([{handle:'item'},{handle:'item'}]);
    assert.equal((xml.match(/\/product\/item/g)||[]).length,1);
    assert.match(xml,/\/\?channel=shop/);
    assert.doesNotMatch(xml,/channel=account|admin.html|checkout=/);
    assert.match(seo.robots,/Sitemap: https:\/\/www.sipofghoulaid.com\/sitemap.xml/);
});
test('template replacement and missing page prevent stale or duplicate metadata', () => {
    const output=seo.renderHtml('<head><!-- SEO:START --><title>Old</title><!-- SEO:END --></head>',seo.missingPage());
    assert.doesNotMatch(output,/<title>Old/);
    assert.match(output,/name="robots" content="noindex, follow"/);
    assert.equal(seo.policyPage('not-a-policy').noindex,true);
});
