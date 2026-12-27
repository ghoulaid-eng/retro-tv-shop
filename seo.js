/* Shared SEO helpers: loaded by both Express and the storefront. */
(function (root, factory) {
    const seo = factory();
    if (typeof module === 'object' && module.exports) module.exports = seo;
    else root.ShopSEO = seo;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';
    const origin = 'https://www.sipofghoulaid.com';
    const brand = 'Sip of Ghoulaid';
    const description = 'Explore Sip of Ghoulaid, a creepy-cute handmade shop for horror-inspired soy wax melts, candles, custom 3D prints, book accessories and unique gifts.';
    const social = ['https://www.instagram.com/sipofghoulaid/', 'https://www.tiktok.com/@sipofghoulaid', 'https://www.facebook.com/sipofghoulaid'];
    const channels = {
        shop: ['Handmade Shop', 'Shop horror-inspired wax melts, candles, 3D-printed accessories and creepy-cute gifts from Sip of Ghoulaid.'],
        about: ['About Sip of Ghoulaid', 'Meet the maker behind Sip of Ghoulaid, a handmade small business specializing in creepy-cute custom creations.'],
        'custom-order': ['Custom Orders', 'Request custom wax melts and unique handmade creations from Sip of Ghoulaid.'],
        summon: ['Contact Us', 'Get in touch with Sip of Ghoulaid for shop questions, custom orders and customer support.'],
        waitlist: ['Mystery Box Waitlist', 'Join the Sip of Ghoulaid mystery box waitlist for shop updates.'],
        reviews: ['Customer Reviews', 'Read and share customer experiences with Sip of Ghoulaid.']
    };
    const policyTitles = { privacy: 'Privacy Policy', terms: 'Terms and Conditions', shipping: 'Shipping and Delivery Policy', returns: 'Returns and Refunds Policy', 'custom-orders': 'Custom Order and Deposit Policy', contact: 'Contact and Support', legal: 'Legal Notice' };
    const productTitles = {
        'rest-in-pieces': 'Rest in Pieces – Mini Undead Head Candles',
        'micro-melt-mystery-bag': 'Micro Melt Mystery Bag – Scented Wax Melts',
        'the-tell-tale-melts': 'The Tell-Tale Melts – Edgar Allan Poe Soy Wax Melts',
        'melting-alien-holder': 'Melting Alien Holder – 3D-Printed Wax Melt Storage',
        'flame-on-bookmark': 'Flame on Bookmark – Flaming Book Accessory',
        'summon-a-boo': 'Summon a Boo – Ghost and Planchette Soy Wax Melts',
        'uv-reactive-ufo': 'UV Reactive UFO – Alien Soy Wax Melts',
        'pour-your-heart-out-micro-melts': 'Pour Your Heart Out – Micro Soy Wax Melts'
    };
    const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const clean = value => String(value ?? '').replace(/\s+/g, ' ').trim();
    const shorten = (value, max = 155) => {
        const normalized = clean(value);
        if (normalized.length <= max) return normalized;
        const cut = normalized.slice(0, max - 1);
        const space = cut.lastIndexOf(' ');
        return (space > max / 2 ? cut.slice(0, space) : cut) + '…';
    };
    function imageUrl(value) {
        if (!value) return '';
        try { const u = new URL(value, origin + '/'); return /^https?:$/.test(u.protocol) ? u.href : ''; }
        catch { return ''; }
    }
    function productPath(product) {
        return '/product/' + encodeURIComponent(product.handle || product.id);
    }
    function basePage(channel = '', privateView = false) {
        if (Object.hasOwn(channels, channel) && !privateView) {
            const [title, desc] = channels[channel];
            return {title: title + ' | ' + brand, description: desc, url: origin + '/?channel=' + encodeURIComponent(channel), type:'website'};
        }
        const page = {title: brand + ' | Official Handmade Shop', description, url:origin + '/', type:'website', noindex:privateView || Boolean(channel && channel !== 'home')};
        if (!page.noindex) page.schema = {'@context':'https://schema.org','@graph':[
            {'@type':'WebSite','@id':origin+'/#website',name:brand,alternateName:'Ghoulaid',url:origin+'/',publisher:{'@id':origin+'/#organization'}},
            {'@type':'Organization','@id':origin+'/#organization',name:brand,alternateName:'Ghoulaid',url:origin+'/',sameAs:social}
        ]};
        return page;
    }
    function policyPage(key) {
        const title = Object.hasOwn(policyTitles,key) ? policyTitles[key] : '';
        if (!title) return missingPage();
        return {title:title+' | '+brand, description:title+' for customers of '+brand+'.', url:origin+'/policies/'+encodeURIComponent(key),type:'website'};
    }
    function missingPage() {
        return {title:'Page Not Found | '+brand,description:'This page is unavailable.',type:'website',noindex:true};
    }
    function productPage(product) {
        if (!product) return missingPage();
        const name = clean(product.name);
        const category = clean((product.subcategories || product.categories || [])[0]);
        const title = Object.hasOwn(productTitles, product.handle) ? productTitles[product.handle] : name + (category && !name.toLowerCase().includes(category.toLowerCase()) ? ' – '+category : '');
        const body = clean(product.description).replace(/^\*Original Price[^*]*\*\s*/i,'');
        const desc = shorten(name + (category ? ' | '+category : '') + ' by '+brand+'. '+body);
        const url = origin + productPath(product);
        const images = (product.images || []).map(imageUrl).filter(Boolean);
        const schema = {'@context':'https://schema.org','@type':'Product',name,description:body || desc,url,brand:{'@type':'Brand',name:brand}};
        if (images.length) schema.image = images;
        if (product.priceSource === 'server' && typeof product.available === 'boolean') {
            const price = Number(product.onSale && product.salePrice > 0 ? product.salePrice : product.listingPrice);
            const prices = (product.variantDetails || []).map(v=>Number(v.price)).filter(Number.isFinite);
            if (Number.isFinite(price) && price >= 0 && (!prices.length || prices.every(p=>p===price))) {
                schema.offers = {'@type':'Offer',url,price:price.toFixed(2),priceCurrency:'USD',availability:'https://schema.org/'+(product.available?'InStock':'OutOfStock')};
            }
        }
        return {title:title+' | '+brand,description:desc,url,type:'product',image:images[0],schema};
    }
    function metadataHtml(page) {
        const tags = [
            '<title>'+escape(page.title)+'</title>',
            '<meta name="description" content="'+escape(page.description)+'">',
            page.url && '<link rel="canonical" href="'+escape(page.url)+'">',
            page.noindex && '<meta name="robots" content="noindex, follow">',
            '<meta property="og:site_name" content="'+escape(brand)+'">',
            '<meta property="og:title" content="'+escape(page.title)+'">',
            '<meta property="og:description" content="'+escape(page.description)+'">',
            '<meta property="og:type" content="'+escape(page.type)+'">',
            page.url && '<meta property="og:url" content="'+escape(page.url)+'">',
            page.image && '<meta property="og:image" content="'+escape(page.image)+'">',
            '<meta name="twitter:card" content="'+(page.image?'summary_large_image':'summary')+'">',
            '<meta name="twitter:title" content="'+escape(page.title)+'">',
            '<meta name="twitter:description" content="'+escape(page.description)+'">',
            page.image && '<meta name="twitter:image" content="'+escape(page.image)+'">',
            page.schema && '<script type="application/ld+json" id="shop-seo-schema">'+JSON.stringify(page.schema).replace(/</g,'\\u003c')+'</script>'
        ].filter(Boolean);
        return tags.join('\n    ');
    }
    function renderHtml(template, page) {
        return template.replace(/<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/, ()=>'<!-- SEO:START -->\n    '+metadataHtml(page)+'\n    <!-- SEO:END -->');
    }
    function apply(page, doc = document) {
        // Rebuild only the SEO-owned tags, leaving unrelated site tags intact.
        doc.title = page.title;
        const selectors = ['meta[name="description"]','link[rel="canonical"]','meta[name="robots"]','meta[property^="og:"]','meta[name^="twitter:"]','#shop-seo-schema'];
        doc.head.querySelectorAll(selectors.join(',')).forEach(e=>e.remove());
        const template = doc.createElement('template');
        template.innerHTML = metadataHtml(page);
        Array.from(template.content.children).filter(e=>e.tagName!=='TITLE').forEach(e=>doc.head.appendChild(e));
    }
    function sitemap(products) {
        const urls = [origin+'/', ...Object.keys(channels).map(c=>basePage(c).url), ...Object.keys(policyTitles).map(k=>policyPage(k).url), ...products.filter(p=>p.handle||p.id).map(p=>origin+productPath(p))];
        return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...new Set(urls)].map(u=>'  <url><loc>'+escape(u)+'</loc></url>').join('\n')+'\n</urlset>\n';
    }
    const robots = 'User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n';
    return {origin,basePage,productPage,policyPage,missingPage,renderHtml,metadataHtml,apply,sitemap,robots,productPath};
});
